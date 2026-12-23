'use strict';
import * as fs from 'fs';
import { cursor } from 'uci';
import {
	norm_mac, valid_ipv4, read_text, run_cmd
} from '/usr/share/lusion/ucode/util.uc';

const DHCP_PATH = '/etc/config/dhcp';

function trim_spaces(val) {
	return type(val) == 'string' ? trim(val) : '';
}

function valid_hostname(val) {
	if (type(val) != 'string')
		return false;
	if (!length(val))
		return true;
	return !!match(val, /^[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/);
}

function mac_list(val) {
	let out = [];
	if (type(val) == 'array') {
		for (let item in val) {
			if (type(item) == 'string') {
				for (let part in split(trim(item), /\s+/))
					if (length(part))
						push(out, lc(part));
			}
		}
	} else if (type(val) == 'string') {
		for (let part in split(trim(val), /\s+/))
			if (length(part))
				push(out, lc(part));
	}
	return out;
}

function find_host(cfg, mac) {
	let found = null;
	cfg.foreach('dhcp', 'host', function(s) {
		if (found)
			return;
		let macs = mac_list(s.mac);
		for (let m in macs) {
			if (m == mac) {
				found = {
					sid: s['.name'],
					macs: macs,
					multi_mac: length(macs) > 1,
					ip: trim_spaces(s.ip),
					name: trim_spaces(s.name)
				};
				break;
			}
		}
	});
	return found;
}

function check_conflict(cfg, ip, mac) {
	let conflict = null;
	cfg.foreach('dhcp', 'host', function(s) {
		if (conflict)
			return;
		if (type(s.ip) != 'string' || trim(s.ip) != ip)
			return;
		let macs = mac_list(s.mac), self = false;
		for (let m in macs)
			if (m == mac) { self = true; break; }
		if (!self) {
			let who = trim_spaces(s.name) || macs[0] || '其他设备';
			conflict = sprintf('IP %s 已被静态租约「%s」占用', ip, who);
		}
	});
	return conflict;
}

function lan_info(cfg) {
	let addr = cfg.get('network', 'lan', 'ipaddr');
	if (type(addr) == 'array' && length(addr))
		addr = addr[0];
	if (type(addr) == 'string') {
		addr = split(trim(addr), '/')[0];
		if (valid_ipv4(addr))
			return addr;
	}
	return null;
}

function binding_of(cfg, mac) {
	let host = find_host(cfg, mac);
	if (!host)
		return {
			bound: false, source: 'none', multi_mac: false,
			ip: '', name: '', gateway_mode: 'inherit',
			dns_mode: 'inherit', dns: ''
		};
	return {
		bound: true, source: 'dhcp', multi_mac: host.multi_mac,
		ip: host.ip, name: host.name, gateway_mode: 'inherit',
		dns_mode: 'inherit', dns: ''
	};
}

function result(cfg, mac, extra) {
	let binding = binding_of(cfg, mac);
	let out = {
		ok: true,
		mode: 'dhcp',
		dg_enabled: false,
		lan_ip: lan_info(cfg),
		presets: [ { id: 'inherit', label: '默认网关', address: '' } ],
		gateways: [ { id: 'inherit', label: '默认网关', address: '' } ],
		dns_presets: [ { id: 'inherit', label: '默认 DNS', address: '' } ],
		binding: binding
	};
	if (type(extra) == 'object') {
		for (let k in keys(extra))
			out[k] = extra[k];
	}
	return out;
}

function reload_dnsmasq() {
	run_cmd('/etc/init.d/dnsmasq reload');
}

function get(req) {
	let mac = norm_mac(req && req.mac);
	if (!mac)
		return { ok: false, error: '缺少有效的 MAC 地址' };
	let cfg = cursor();
	return result(cfg, mac);
}

function save(req) {
	let mac = norm_mac(req && req.mac);
	if (!mac)
		return { ok: false, error: '缺少有效的 MAC 地址' };

	let cfg = cursor();
	let action = (req.action == 'delete') ? 'delete' : 'save';

	if (action == 'delete') {
		let host = find_host(cfg, mac);
		if (!host)
			return result(cfg, mac, { message: '设备当前没有静态 IP 绑定' });

		let backup = read_text(DHCP_PATH);
		if (host.multi_mac) {
			let remain = [];
			for (let m in host.macs)
				if (m != mac)
					push(remain, m);
			if (length(remain))
				cfg.set('dhcp', host.sid, 'mac', remain);
			else
				cfg.delete('dhcp', host.sid);
		} else {
			cfg.delete('dhcp', host.sid);
		}
		if (!cfg.commit('dhcp')) {
			try { fs.writefile(DHCP_PATH, backup); } catch (e) {}
			return { ok: false, error: '写入 DHCP 配置失败' };
		}
		reload_dnsmasq();
		return result(cfg, mac, { message: '已取消静态 IP 绑定，设备将恢复动态获取' });
	}

	let ip = trim_spaces(req.ip);
	if (!valid_ipv4(ip))
		return { ok: false, error: '请输入有效的 IPv4 地址（例如 192.168.2.100）' };
	let name = trim_spaces(req.name);
	if (!valid_hostname(name))
		return { ok: false, error: '主机名仅支持英文字母、数字和短横线（-），可留空' };

	let conflict = check_conflict(cfg, ip, mac);
	if (conflict)
		return { ok: false, error: conflict };

	let host = find_host(cfg, mac);
	if (host && host.multi_mac) {
		if (host.ip != ip || (exists(req, 'name') && req.name != null && host.name != name))
			return { ok: false, error: '该 MAC 属于多 MAC 静态租约，请前往「DHCP/DNS」页面单独调整' };
		return result(cfg, mac, { message: '静态 IP 未变化' });
	}

	let backup = read_text(DHCP_PATH);
	let changed = false;
	if (host) {
		if (host.ip != ip) {
			cfg.set('dhcp', host.sid, 'ip', ip);
			changed = true;
		}
		if (exists(req, 'name') && req.name != null && host.name != name) {
			if (length(name))
				cfg.set('dhcp', host.sid, 'name', name);
			else
				cfg.delete('dhcp', host.sid, 'name');
			changed = true;
		}
	} else {
		let sid = cfg.add('dhcp', 'host');
		if (!sid)
			return { ok: false, error: '无法创建 DHCP 静态租约' };
		cfg.set('dhcp', sid, 'mac', mac);
		cfg.set('dhcp', sid, 'ip', ip);
		if (length(name))
			cfg.set('dhcp', sid, 'name', name);
		changed = true;
	}
	if (!changed)
		return result(cfg, mac, { message: '静态 IP 未变化' });
	if (!cfg.commit('dhcp')) {
		try { fs.writefile(DHCP_PATH, backup); } catch (e) {}
		return { ok: false, error: '写入 DHCP 配置失败' };
	}
	reload_dnsmasq();
	return result(cfg, mac, { message: '静态 IP 已保存' });
}

export { get, save };
