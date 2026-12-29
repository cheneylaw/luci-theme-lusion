# Lusion — 毛玻璃风格 LuCI 主题

> 融合 [MaoFan（猫点饭）](https://github.com/huladabang/luci-theme-maofan) 的柔和卡片 / 移动端体验 与 [Carbon](https://github.com/mrjoechen/luci-theme-carbon) 的极简悬浮侧栏 / 深浅色体系，为 OpenWrt / ImmortalWrt（23.05+ ucode LuCI）打造的现代主题。

- 当前版本：**v0.2.24**（按功能里程碑更新版本号，日常小改动不再单独递增版本）
- 作者：[@cheneylaw](https://github.com/cheneylaw)
- 协议：[Apache-2.0](LICENSE)

---

## ✨ 特性一览

| 模块 | 说明 |
| --- | --- |
| **首页仪表盘** | Hero 横幅（固件副标题显示 Linux 内核版本）+ 4 张 KPI（实时下载 / 上传，速率按量级自动适配 `Kbps / Mbps / Gbps` / 连接数 / 在线终端）+ 网络路径 + 实时流量面积图 + 路由器状态（CPU/NPU、内存、存储、温度）+ 客户端列表 + 上网信息（含拨号时长）+ **PON 光模块** + 物理接口 |
| **卡片折叠** | 流量、资源、客户端、上网信息、PON、物理接口卡片右上角有 `− / +` 圆形按钮，点击收起 / 展开（状态记忆在浏览器 localStorage）；顶部速率卡与 KPI 固定展开 |
| **PON 光模块自适应** | 仅当设备是带 PON 口的光猫时显示 PON 卡片（状态胶囊 `O5·已注册`、接入模式、收光/发光功率、光衰、温度、电压、信号条）；内置兼容 ZTE `zte-ponctl` 与 Airoha `ponctl` / xpon sysfs（含烽火 AN7581 刷 QWRT / PonWrt）；普通设备完全不渲染、不占位 |
| **WiFi 模块自适应** | 固件存在 WiFi 时首页自动新增 WiFi 卡片（2.4G / 5G 频段、SSID、信道与频宽、在线终端数），点击频段行直达对应无线设置；PON 卡片同时改为 8 栏两行三列布局；无 WiFi 设备保持原 PON 全宽单行布局 |
| **PC 侧栏** | 悬浮毛玻璃圆角侧栏（248px），平铺列出固件菜单树里的全部分组，默认全部展开，点击分组标题折叠 / 展开二级菜单（状态持久化）；顶层叶子菜单（无可见子项）隐藏折叠箭头并直接跳转到对应页面；带面包屑顶栏与胶囊语言切换 |
| **移动端** | 顶部「菜单」胶囊按钮 → 滑出毛玻璃分组面板（可展开二级菜单）；底部 dock 栏**按固件实际菜单元数据动态生成**（主页 + 固件分组，固件没有「服务」「VPN」分组时自动不显示）；无可见子项的顶层菜单在侧栏 / 菜单面板 / dock 中点击直接跳转，不再出现空折叠或空弹层；首页 Hero 顶部显示「设备运行时间」 |
| **在线更新** | 侧栏 / 移动端顶栏显示主题版本号，后台自动检查 GitHub 最新 Release；有新版本时显示 `↑` 提示，点击弹出液态玻璃更新弹窗（移动端底部抽屉），展示版本对比、更新内容（超过 5 行可滚动）、实时进度与后台更新状态，支持校验 SHA256 后自动安装 |
| **主题色调** | 顶栏调色盘按钮切换 6 套主题色调：星蓝（默认 `#5b7cfa → #8b5cf6`）/ 碧海 / 森绿 / 琥珀 / 绯樱 / 石墨；主色、按钮渐变、模块图标、路径节点与背景光晕同步换色，`localStorage` 持久化；`auto / light / dark` 三态切换；数据语义色：橙=下载、青=上传、绿=正常 |
| **登录页** | 全屏渐变壁纸 + 居中毛玻璃卡片，支持切换壁纸、密码显隐、深浅切换 |
| **原生控件适配** | 基于 LuCI 官方结构（bootstrap 兼容层），常规设置页、表单、表格、弹窗均为 Lusion 风格 |

---

## 📸 界面预览

| PC 深色 | PC 浅色 |
| --- | --- |
| ![dark](docs/images/dashboard-dark.jpg) | ![light](docs/images/dashboard-light.jpg) |

| 移动端（分组 dock） | 登录页 |
| --- | --- |
| ![mobile](docs/images/mobile.jpg) | ![login](docs/images/login.jpg) |

| 二级设置页 |
| --- |
| ![settings](docs/images/settings.jpg) |

> 图片为基于当前主题真实样式与示例数据渲染的界面预览（非真机实拍）；WAN/LAN 地址、DNS、IPv6、客户端名称等均为示例数据，流量与资源数值仅用于展示。

---

## 🚀 安装

### 方式一：一行脚本安装（推荐）

在路由器 SSH 中执行：

```sh
wget -qO- https://raw.githubusercontent.com/cheneylaw/luci-theme-lusion/main/install.sh | sh
```

如果固件没有 `wget` 或需要强制走 HTTPS，可先下载再执行：

```sh
curl -fsSL https://raw.githubusercontent.com/cheneylaw/luci-theme-lusion/main/install.sh -o /tmp/install.sh
sh /tmp/install.sh
```

脚本会：解析最新 Release → 下载 `luci-theme-lusion_<ver>-1_all.ipk` → 用 `opkg` 安装（如果固件用 `apk` 或无 `opkg`，自动改为解包 `lusion-files-v<ver>.tar.gz` 到 `/`）→ 注册主题并切为默认 → 清理 LuCI 缓存（不再重启 `rpcd`，更新后不会强制退出登录）。

常用参数：

| 参数 | 作用 |
| --- | --- |
| `--version v0.1.0` | 安装指定版本（默认 latest） |
| `--files` | 跳过 `opkg`，直接以文件方式覆盖安装（适用于 apk 固件的 ImmortalWrt 24.10+/25.x，或想重装相同版本时） |
| `--no-enable` | 只安装 / 升级，不切换当前主题（之后可在 系统 → 系统 → 语言和界面 中选择 Lusion） |
| `--uninstall` | 卸载 Lusion 并把主题切回 bootstrap / argon |

示例：

```sh
# 指定版本
wget -qO- https://raw.githubusercontent.com/cheneylaw/luci-theme-lusion/main/install.sh | sh -s -- --version v0.1.0

# 文件方式覆盖安装 / 重装
wget -qO- https://raw.githubusercontent.com/cheneylaw/luci-theme-lusion/main/install.sh | sh -s -- --files

# 卸载
wget -qO- https://raw.githubusercontent.com/cheneylaw/luci-theme-lusion/main/install.sh | sh -s -- --uninstall
```

安装完成后：**强制刷新浏览器（Ctrl+F5）**，进入 `系统 → Lusion 主页` 或直接访问 `/cgi-bin/luci/admin/lusion/overview`；如仍显示旧样式，再重新登录一次 LuCI。

### 方式二：手动安装（opkg / apk）

在 [Releases](https://github.com/cheneylaw/luci-theme-lusion/releases) 页面下载对应安装包传到路由器 `/tmp`：

```sh
# opkg 固件（OpenWrt 24.10 及更早）
opkg install /tmp/luci-theme-lusion_0.2.24-1_all.ipk

# apk 固件（OpenWrt 25.12+ / ZWRT 25.12 等，未签名本地包需 --allow-untrusted）
apk add --allow-untrusted /tmp/luci-theme-lusion-0.2.24-r1.apk

# 或直接解压文件包
tar -xzf lusion-files-v0.2.24.tar.gz -C /
/etc/uci-defaults/85_luci-theme-lusion
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache
```

### 方式三：集成到自建固件源码

```sh
cd package/luci-themes   # 或 feeds/luci/themes 对应目录
git clone https://github.com/cheneylaw/luci-theme-lusion.git
```

然后 `make menuconfig` → `LuCI → Themes → luci-theme-lusion` 选中即可（`Makefile` 已按 OpenWrt 包规范编写，含 `postinst/postrm/conffiles`）。

---

## ⚙️ 配置

配置文件：`/etc/config/lusion`

```uci
config main 'main'
	option brand_title ''            # 侧栏 / 登录页品牌名，留空则显示 设备主机名
	option theme_default 'auto'      # 默认主题模式: auto | light | dark
	option wallpaper_url ''          # 登录页壁纸地址（留空则自动使用内置渐变或本地目录）
	option pon 'auto'                # PON 卡片: auto（自动探测）| 1（强制显示）| 0（关闭）
```

修改后执行 `uci commit lusion` 并刷新页面。

- **自定义登录页壁纸**：将图片命名为 `bg.jpg`（或 `bg.jpeg / bg.png / bg.webp`，最多可放 `bg-1.jpg` … `bg-6.jpg` 多张随机轮换）放到 `/www/luci-static/lusion/background/`，或设置 `wallpaper_url` 指向外链图片。升级时该目录会被保留（`/lib/upgrade/keep.d/luci-theme-lusion`）。
- **自定义品牌名**：`uci set lusion.main.brand_title='MyRouter' && uci commit lusion`。

---

## 🔌 PON 光模块数据来源

首页的 PON 卡片由 `/usr/libexec/lusion-pon` 输出 JSON 驱动，按以下优先级取数：

1. **`/etc/lusion/pon-hook.sh`**（可执行）：固件专用采集脚本，直接输出一行 JSON —— 推荐给华为 / 猫棒等有自家 PON 查询工具（如 `pon_cli`、`onu` 等）的固件；
2. `/tmp/lusion/pon.json`：由守护进程 / 定时任务刷新的易失数据；
3. `/etc/lusion/pon.json`：手动写入的静态数据；
4. **内置探针**：ZTE `zte-ponctl`（中兴 ZX279133 等）、Airoha xPON（PonWrt / QWRT / 烽火 AN7581 等：优先 `ponctl --device ponN status --json`，同时兼容纯文本输出和旧版 SFF-8472 原始字段；无 `ponctl` 时回退 `/sys/class/xpon/xponN` 的 `mode` / `registration` / `telemetry/summary`）以及 Realtek RTL9617C（“螃蟹”方案：读取 `/sys/bus/platform/devices/*.pon` 下的 `serdes` / `mac` / `led_state` / `transceiver` / `optical` / `bosa` 属性，输出模式、O 状态、收发光功率、温度、电压、激光状态与模块型号）；
5. **自动探测**：检测 `/sys/class/net/pon*|gpon*|epon*|xpon*`、`/sys/class/pon*`、`/sys/class/xpon*` 或 `/sys/bus/platform/devices/*.pon`，仅判断「是否存在 PON 设备」（此时卡片只显示已探测到 PON 模块，数值显示 `—`）；
6. `uci get lusion.main.pon`：`auto` / `1`（强制显示）/ `0`（关闭）。

JSON 字段（除 `present` 外均可选）：

```json
{"present":true,"state":"O5","mode":"XGS-PON","rx":-18.6,"tx":2.4,"temp":46,"voltage":3.3,"vendor":"ZTE","model":"F7607P"}
```

- `rx` / `tx` 单位 dBm，光衰由前端计算为 `tx − rx`；
- `temp` 单位 °C，`voltage` 单位 V；
- 普通路由器（无 PON 口且未配置 hook/JSON）时脚本返回 `{"present":false,...}`，首页**不会渲染 PON 卡片**。

`/etc/lusion/pon-hook.sh` 示例（以某固件 `pon_cli` 输出 `Rx:-18.6 dBm Tx:2.4 dBm Temp:46` 为例）：

```sh
#!/bin/sh
# 读取 PON 光模块状态并以 Lusion JSON 输出
OUT=$(pon_cli optstat 2>/dev/null)
[ -z "$OUT" ] && { echo '{"present":false}'; exit 0; }
RX=$(echo "$OUT" | sed -n 's/.*Rx:\([-0-9.]*\).*/\1/p')
TX=$(echo "$OUT" | sed -n 's/.*Tx:\([-0-9.]*\).*/\1/p')
TMP=$(echo "$OUT" | sed -n 's/.*Temp:\([-0-9.]*\).*/\1/p')
STATE=$(pon_cli state 2>/dev/null || echo O5)
printf '{"present":true,"state":"%s","mode":"XGS-PON","rx":%s,"tx":%s,"temp":%s,"source":"hook"}\n' \
	"$STATE" "${RX:-0}" "${TX:-0}" "${TMP:-0}"
```

```sh
chmod +x /etc/lusion/pon-hook.sh
```

仓库内置了适用于搭载 **zte-ponctl** 的中兴方案光猫（如 SG350H / F7607P / G7615AV5，ZX279133 平台）、搭载 **Airoha xPON** 的烽火 / 诺基亚 / 公版方案光猫（如烽火 HG5382A / HG5585F、AN7581 平台刷 QWRT / PonWrt），以及 **Realtek RTL9617C**（“螃蟹”方案）的支持。未配置 `/etc/lusion/pon-hook.sh` 或 `pon.json` 时，主题会自动调用对应探针读取光模块状态与 DDM 参数（只提取状态/模式/收光/发光/温度/电压/型号，**不会输出 SN、LOID 等敏感字段**）。也可以手动启用示例 hook 覆盖自动探测（`/etc/lusion/pon-hook.sh` 的优先级仍高于内置探针）：

```sh
cp /usr/share/lusion/pon-hook-zte.example.sh /etc/lusion/pon-hook.sh
chmod +x /etc/lusion/pon-hook.sh
```

它会把 `zte-ponctl` 输出解析为 `state / mode / rx / tx / temp / voltage / model`，实测 SG350H 可显示：`O5 · XGS-PON · 收光 -18.9 dBm · 发光 4.4 dBm · 光衰 23.4 dB · 温度 30 °C · 电压 3.36 V`；G7615AV5 实测可显示 `O5 · XGS-PON · 收光 -14.1 dBm · 发光 1.6 dBm · 光衰 15.6 dB · 温度 42 °C · 电压 3.3 V`。

---

## 🎨 主题定制（颜色变量）

`htdocs/luci-static/lusion/lusion.css` 顶部定义了设计 token（`--bg`、`--panel`、`--accent`、`--accent-2`、`--down`、`--up`、`--ok` 等），分别提供深色（默认）与 `[data-theme="light"]` 浅色取值，改一处即可换肤。

---

## 🗂 仓库结构

```
luci-theme-lusion/
├── Makefile                                   # OpenWrt 包定义（SDK 编译用）
├── install.sh                                 # 一键安装 / 升级 / 卸载脚本
├── scripts/build-ipk.py                       # 无 SDK 环境构建 .ipk / files.tar.gz
├── htdocs/luci-static/
│   ├── lusion/                                # 静态资源（base.css、lusion.css、lusion.js、logo.svg）
│   └── resources/
│       ├── menu-lusion.js                     # 侧栏 / 移动菜单 / dock / 面包屑 / 语言切换
│       └── view/lusion/overview.js            # 首页仪表盘 LuCI 视图
├── ucode/template/themes/lusion/
│   ├── header.ut / footer.ut                  # 页面骨架
│   └── sysauth.ut                             # 登录页
├── root/
│   ├── etc/config/lusion                      # UCI 配置
│   ├── etc/uci-defaults/85_luci-theme-lusion  # 首次安装：注册并启用主题
│   ├── usr/libexec/lusion-pon                 # PON 探测脚本（自动选择 ZTE / Airoha / RTL9617C）
│   ├── usr/libexec/lusion-pon-zte             # 中兴 zte-ponctl PON 探针
│   ├── usr/libexec/lusion-pon-airoha          # Airoha xPON PON 探针
│   ├── usr/libexec/lusion-pon-rtl9617c        # Realtek RTL9617C PON 探针
│   ├── usr/libexec/lusion-wifi                # WiFi 状态探测脚本
│   ├── usr/libexec/lusion-update              # 主题在线更新脚本（检查 / 下载 / 校验 / 安装）
│   ├── usr/libexec/lusion-update-json         # GitHub Release JSON 解析（ucode）
│   ├── usr/share/luci/menu.d/luci-theme-lusion.json      # 隐藏入口 admin/lusion/overview
│   ├── usr/share/rpcd/acl.d/luci-theme-lusion.json       # 首页所需 ubus / file 权限
│   ├── usr/share/lusion/version               # 当前版本号
│   └── lib/upgrade/keep.d/luci-theme-lusion   # 升级保留配置与壁纸
└── docs/images/                               # 真机界面截图（已脱敏）
```

---

## 🛠 从源码构建

```sh
APK_BIN=/path/to/apk ./scripts/build-ipk.py   # 生成 dist/*.ipk、dist/*.apk、dist/lusion-files-v<ver>.tar.gz、SHA256SUMS（需要 python3；apk 需 apk-tools 3.x 的 host 版 apk，PATH 已有 apk 时可省略 APK_BIN）
```

发布新版本流程：

1. 修改 `root/usr/share/lusion/version` 与 `Makefile` 中的 `PKG_VERSION`（按里程碑设定版本号，例如 `0.1.7`）；
2. 打 tag 并推送，GitHub Actions（如有）或本地 `./scripts/build-ipk.py` 生成产物后上传到 Release（需上传带版本号的 `.ipk` / `.apk` / `lusion-files-*.tar.gz`，以及对应的 `*_latest_*` 文件名和 `SHA256SUMS`）。

---

## 📝 更新记录

> 说明：v0.1.4 – v0.1.15 为早期每次小改动递增的迭代记录，v0.1.3 曾作为收敛版本；当前版本为 **v0.2.24**，后续版本号统一使用 `x.y.z` 格式，不再追加 `-rN` 后缀，以免 ZWRT / OpenWrt 固件编译时包版本解析异常。以下历史改动均包含在当前版本中。

### 开发迭代记录（已合入 v0.1.3）

#### 主题切换强制刷新
- 首页顶栏切换主题时，保存 UCI 配置后以同地址 POST 强制重新请求页面，绕过浏览器缓存使新主题立即生效，且不污染地址栏

#### USB 物理端口状态
- 物理接口模块新增 USB 1 / USB 2 端口卡片，读取 usbport LED 映射与 USB 控制器状态显示「已连接 / 未连接」，接入设备时展示接口规格、连接速率、设备名称、厂商、VID:PID 与序列号
- 新增 `/usr/libexec/lusion-usb` 只读探测脚本并随首页 3 秒轮询刷新

#### 卡片折叠修复
- 修复「上网信息」「系统资源」卡片点击收起后内容仍不隐藏的问题（居中布局样式覆盖了折叠隐藏规则）
- 主题 CSS/JS 静态资源改为附加文件修改时间作为缓存标识，后续小改动即使版本号不变，手机浏览器也会自动拉取新样式与脚本，不再因缓存停留在旧版

#### 首页仪表盘设计稿对齐
- 首页仪表盘按原始设计稿对齐：模块标题统一为渐变图标磁贴
- 实时流量：新增 15 分钟 / 今日 / 7 天时间范围切换与本地历史采样，图例展示单位，曲线增加数据点与 5 档刻度
- 系统资源：半环仪表盘 + 已用 / 缓存 / 空间三枚渐变磁贴
- 客户端：按「设备 / IP 地址 / 连接方式 / 速率」表格展示，接入固件客户端实时流量与有线端口数据
- 上网信息：新增网关延迟实时探测（ICMP），精简为 WAN IPv4 / 网关延迟 / DNS / IPv6 四行
- PON 光模块：改为横向六格指标条（含接入模式、收发光功率、光衰、温度、电压）与底部色条
- 物理接口：按设计稿显示端口图标、协商速率（10G / 1G / 未连接）与底部速率条

#### 液态玻璃调优
- 液态玻璃效果调优：降低侧边栏、移动端菜单面板、dock 与弹层的白底不透明度与灰蒙高光，叠加冷色折射渐变，降低遮罩层压暗程度，整体更通透、不再发灰

#### 物理接口信息卡
- 首页「物理接口」卡片支持鼠标悬停 / 键盘聚焦 / 点击查看接口信息浮层：显示连接状态、协商速率与双工、逻辑接口、IP 地址、MAC、MTU，以及每 3 秒刷新的实时下载/上传速率和累计流量
- 移动端支持点按接口查看信息浮层，再次点按或点击空白关闭

#### 终端类型图标
- 首页「客户端」列表新增在线终端类型图标（PC 端与移动端均显示）：接入固件 OUI 厂商图标库，并叠加热点名识别（手机/电脑/摄像头/音箱/电视/打印机/游戏主机/NAS/智能设备）与随机 MAC 判定，未识别时回退通用电脑/手机图标
- 图标加载前保留首字母头像占位，加载失败自动回退，不破坏原有轮询刷新

#### dock 二级菜单 + 液态玻璃
- 移动端底部 dock：点击模块按钮后不再直接跳转，而是在 dock 上方对应位置弹出该模块的二级菜单列表，点选子菜单进入对应页面
- 侧边栏、移动端菜单面板、dock 与 dock 弹层升级为液态玻璃（Liquid Glass）风格：高透底色、多层高光/折射渐变、亮边描边与内发光

#### 移动端刷新按钮
- 移动端顶栏「刷新」按钮改为与「菜单」按钮一致的胶囊圆角 + 外圈高亮风格；自动刷新开启时显示绿色（文字/边框/光圈），暂停后恢复浅色中性样式

#### 流量图单位位置
- 实时流量图表：速率单位（Mbps / Kbps）从 Y 轴顶部标签移到「实时流量」标题后面，Y 轴只保留纯数字刻度

#### 顶栏主题切换按钮
- 顶部栏新增「当前主题」按钮：显示正在使用的主题名，点击弹出固件已安装的主题清单，选择后立即切换并刷新页面
- 自动过滤静态目录缺失的无效主题项；移动端按钮自适应宽度并省略过长名称

#### IPv6 显示修复
- 首页「上网信息」的 IPv6 地址与 IPv6 前缀改为优先取 `wan6` 伴生接口（PPPoE / DHCP WAN 的 IPv6 通常挂在 `wan6` 上），并支持长地址自动换行显示

#### 主按钮悬停修复
- 修复主按钮（保存并应用、与 NTP 服务器同步等）悬停时背景变浅导致白色文字看不清的问题：悬停保持渐变底色、只提亮并加深阴影
- 禁用状态的按钮悬停不再变化

#### 移动端毛玻璃与表格滚动
- 移动端「菜单」面板 / 侧栏 / 底部 dock 改为真正的毛玻璃：降低底色不透明度、叠加斜向高光渐变、加强 `backdrop-filter` 模糊与饱和，背景内容透出更明显
- 移动端底部 dock 点击分组后直接进入该分组第一个二级页面（如「服务」→ 动态域名、「网络」→ 接口），不再弹出总菜单
- 移动端 CBI 表格（动态域名规则、NATMap 等）自动包一层横向滚动容器，列不再被裁切，单元格不挤成竖排

#### 侧栏图标与 PON 信号条
- 侧栏二级菜单补齐图标（概览、进程、实时信息、WireGuard、路由、交换机、诊断、IPTV、Mesh、PON 等按分组路径匹配，未知项仍保留圆点）
- PON 光模块卡片信号条改为递增柱状 5 格，并按收光功率区间修正档位（-18.9 dBm 显示满格 5 格）
- 顶栏「刷新」等指示器按钮由 34px 圆形改为圆角矩形胶囊按钮，文字不再溢出

### 未发布
- 修复：移动端（≤900px）Prism「服务概览」等无表头键值表（`ls-kv-table`）内的状态标签从胶囊变成整行长条的问题——为 `ls-kv-table` 的移动端规则同步补充 `:not(.ls-card-table-head)` 优先级，恢复与 v0.2.23 一致的 `td` 块级卡片布局；不改动全局 `.label` 样式，PC 端保持原表格展示，其他页面不受影响

### v0.2.24
- 修复：LuCI「系统 → 软件包」页面桌面端表头被压成竖排、表格列错位的问题——表格卡片化脚本自动添加的表头行标记类由 `ls-card-head` 重命名为 `ls-card-table-head`，不再与首页卡片标题样式冲突；移动端卡片化规则同步排除表头行
- 修复：移动端（≤900px）软件包页面磁盘空间进度条提示文字过长导致横向溢出与截断的问题，改为在进度条上方自动换行完整展示
- 修复：主题包升级后强制清理 `/var/run/rpcd/sessions/*` 并执行 `/etc/init.d/rpcd restart`，导致当前登录被退出、部分 PONWRT 固件上 `rpcd` 重启后无法恢复并误报“密码错误”的问题——`Makefile` 的 `postinst/postrm`、`scripts/build-ipk.py` 生成的安装脚本与 `install.sh` 均改为只清理 LuCI 缓存（`/tmp/luci-indexcache*`、`/tmp/luci-modulecache`），不再删除登录会话或重启 `rpcd` / `uhttpd`；主题配置、壁纸和用户数据不受影响
- 版本号：`0.2.24`（APK 包文件名按 OpenWrt 包规范为 `0.2.24-r1`）

### v0.2.23
- 新增：首页 Hero 副标题显示 Linux 内核版本（复用现有 `system board` 的 `kernel` 字段，不新增接口请求）；PC 端在完整固件信息后追加 `· [终端图标] Linux 7.3.10`，窄屏时固件信息省略但内核版本保持可见
- 优化：移动端（≤520px）Hero 副标题精简为单行 `ZWRT · [终端图标] Linux 7.3.10`，不再显示原固件版本信息，避免单行省略截断且不增加卡片高度；日间 / 夜间模式与各主题色调下图标均跟随主色
- 优化：首页「PON 光模块」卡片的注册状态胶囊移到卡片右侧工具区，与「上网信息」PPPoE 胶囊、WiFi 状态胶囊和「客户端」在线统计统一右对齐，移动端折叠卡片时不再一左一右错位
- 修复：保留配置升级固件后主题版本停留在旧版的问题——sysupgrade 保留名单仅保留 `/etc/config/lusion` 与 `/etc/lusion/`，不再保留会随固件 / 主题包更新的主题静态文件、模板、脚本与 rpcd 后端，避免旧文件覆盖新版本
- 修复：保留配置升级固件后自定义 Lusion 壁纸丢失的问题——额外保留 `/www/luci-static/lusion/background/` 壁纸目录，其余主题文件继续随包更新
- 版本号：`0.2.23`（APK 包文件名按 OpenWrt 包规范为 `0.2.23-r1`）

### v0.2.22
- 新增：移动端（≤520px）首页 Hero 顶部新增「设备运行时间」独立一行——第一行保留网络状态与访问地址，第二行左侧显示时钟图标与「设备运行时间」，右侧显示时长（复用 `system.info.uptime` 与现有格式化逻辑，随首页轮询刷新，不新增接口请求）；桌面端与平板端布局及「运行」标签保持不变
- 修复：顶层叶子菜单（无可见子项，例如 ZWRT / FanchmWrt 的 `admin/fwx_dashboard`）在 Lusion 侧栏 / 移动菜单面板中被当作折叠分组、点击无反应的问题——现在隐藏折叠箭头、不渲染空子菜单，点击直接跳转到对应页面
- 修复：移动端底部 dock 点击无可见子项的顶层菜单时弹出空面板的问题——现在取消弹层并直接跳转到对应叶子页面；带子菜单的分组仍保持原有折叠 / 弹出行为
- 文档：更新 README 界面预览中的移动端截图与功能说明
- 贡献：感谢 [@yousalovehanser](https://github.com/yousalovehanser) 提交 PR #14
- 版本号：`0.2.22`（APK 包文件名按 OpenWrt 包规范为 `0.2.22-r1`）

### v0.2.21
- 新增：顶栏主题色调切换——原「当前主题」切换器改为色调选择器，按钮保留原调色盘图标与下拉箭头、移除「Lusion」文字；点击弹出双列毛玻璃色调面板（星蓝 / 碧海 / 森绿 / 琥珀 / 绯樱 / 石墨），选中即生效并记忆在浏览器 `localStorage`，深 / 浅色模式共用同一色调，登录页同步应用
- 优化：色调联动主色、按钮/选中态渐变、模块标题图标、选中页签、路径节点与连线、KPI 进度条、背景光晕、内联 Logo 与品牌渐变；流量与状态语义色（橙 / 青 / 绿）保持不变
- 优化：针对日间 / 夜间模式补充可读性校验——强调文字使用各色调加深（浅色）/ 提亮（深色）后的 `accent-ink`，在卡片与浅色底纹上的对比度均 ≥ 4.5:1；带白字的主按钮、选中项和更新徽标改用加深后的渐变（白字对比度 ≥ 4.9:1，悬停态仍 ≥ 4.7:1），并降低悬停提亮幅度避免文字发灰；修复 WiFi 5G 标签、客户端头像 a4 与深色网络 chip 仍固定为旧蓝紫色的问题
- 优化：首页顶部 KPI、网络路径及接口速率按实时速率自动选择 `Gbps / Mbps / Kbps` 单位（≥ 1 Gbps、≥ 1 Mbps、其余为 Kbps；末尾 `.0` 省略，低速不再显示 `bps`），并加入 900/1000 迟滞防抖（升档即时、降档连续 2 次采样低于 0.9 倍阈值，极端跌落立即降档）；实时流量图图例仍保留完整单位
- 文档：更新 README 界面预览图为当前主题色调切换按钮与 `Mbps` 单位样式
- 版本号：`0.2.21`（APK 包文件名按 OpenWrt 包规范为 `0.2.21-r1`）

### v0.2.20
- 新增：首页「上网信息」增加「拨号时长」行，展示当前主 WAN 拨号连接的已运行时长（数据取接口 `uptime`，按天 / 小时 / 分钟显示，随首页 3 秒轮询在分钟变化时刷新，不新增请求）
- 优化：PC 端（≥1241px）首页右侧「上网信息」卡片因新增行变高时，左侧「客户端」列表区域自动伸展填满卡片，两张卡片底部保持齐平，客户端较多时继续在列表内部滚动，表头保持吸顶；右侧卡片折叠时左侧列表恢复 300px 高度
- 修复：zte-sqm（网络 → ZTE SQM / Prism）移动端页面内容宽度被内部网格撑宽、页面整体缩小显示的问题——约束容器宽度与横向溢出，移动端卡片网格改为单列、页签按两列自适应
- 修复：状态概览「IPv6 上游」等信息中长 IPv6 地址被 `.nowrap` 强制单行导致向右溢出的问题，允许地址自动换行并限制状态框宽度
- 修复：Prism「运行诊断」等页面的无表头两列键值表格在移动端未转为卡片，首列标签被挤成逐字竖排的问题——自动识别为紧凑键值卡片，标签独占一行、徽章与路径自然排列
- 版本号：`0.2.20`（APK 包文件名按 OpenWrt 包规范为 `0.2.20-r1`）

### v0.2.19
- 性能：新增 aarch64 原生客户端流量统计 helper（`lusion-client-traffic-aarch64`，C 源码位于 `scripts/lusion-client-traffic.c`），在大量 conntrack 环境下（约 2.4 万条 / 5.6 MB）将首页每 3 秒的客户端流量统计耗时从约 16.5 秒降至 0.1 秒内；其他架构及未提供原生二进制的设备继续使用原 awk 实现，输出字段与速率计算保持一致，旧的文本状态文件会自动迁移
- 优化：首页 NPU 频率读取增加 10 秒缓存，减少重复调用 `/usr/libexec/lusion-npu`
- 新增：首页「上网信息」多 WAN 默认线路识别——读取 `/proc/net/route` 与 mwan3 状态（新增 `/usr/libexec/lusion-mwan3-exit` helper 及对应 rpcd 权限），按真实默认路由和在线策略标记「默认路由」；未启用或读取不到 mwan3 时自动回退接口元数据，默认路由或 mwan3 状态变化会触发首页重绘
- 优化：多 WAN「其他线路」由虚线框行改为独立线路卡片，每条线路单独显示默认路由标签、IP 地址与实时速率
- 修复：mwan3 的 `dwan_v4_policy` 为空时，`lusion-mwan3-exit` 不再继续解析后续 `dwan_v6_policy` 导致误标默认线路（合并 PR #13 后补充）
- 贡献：感谢 [@yousalovehanser](https://github.com/yousalovehanser) 提交 PR #13
- 版本号：`0.2.19`（APK 包文件名按 OpenWrt 包规范为 `0.2.19-r1`）

### v0.2.18
- 修复：Prism 服务页「服务概览」等未转换为卡片的标准表格在移动端被按单行内容撑宽，导致整页横向溢出、浏览器缩小显示的问题——普通表格限制在视口内并允许单元格换行，必要时保留容器内横向滚动；卡片表格布局不受影响
- 修复：桌面端和平板端客户端列表吸顶表头滚动时上方和两侧露出缝隙、下方设备行透出的问题——表头贴合滚动容器顶部并横向覆盖卡片内边距，滚动内容完全遮挡
- 优化：接口列表（网络 → 接口）适配移动端卡片布局——无表头的 GridSection 三列表格自动识别为卡片，接口状态、连接信息与操作按钮纵向排列，重启 / 停止 / 编辑 / 删除按钮自动换行，不再横向溢出或被裁切
- 修复：接口添加 / 编辑等弹窗和表单里的下拉菜单（如「添加新接口」的设备选择）显示不全——弹窗容器取消 `overflow: hidden`，不再裁掉 LuCI 触屏展开的下拉列表；同时下拉列表按选项内容宽度收缩（最大 320px 并保留视口边距），不再整屏铺满
- 修复：表格与横向滚动容器中的 `cbi-dropdown` 展开时自动松开容器裁切，避免 DHCP、防火墙、路由等带下拉菜单的表格页面出现同类问题
- 说明：v0.2.17 曾以同名安装包刷新发布，本版本将上述修复统一以 `0.2.18` 正式发布，确保在线检查更新可以正常识别
- 版本号：`0.2.18`（APK 包文件名按 OpenWrt 包规范为 `0.2.18-r1`）

### v0.2.17
- 修复：桌面端客户端列表吸顶表头滚动时上方和两侧露出缝隙、下方设备行透出的问题——表头贴合滚动容器顶部并横向覆盖卡片内边距，滚动内容完全遮挡
- 优化：接口列表（网络 → 接口）适配移动端卡片布局——无表头的 GridSection 三列表格自动识别为卡片，接口状态、连接信息与操作按钮纵向排列，重启 / 停止 / 编辑 / 删除按钮自动换行，不再横向溢出或被裁切
- 修复：接口添加 / 编辑等弹窗和表单里的下拉菜单（如「添加新接口」的设备选择）显示不全——弹窗容器取消 `overflow: hidden`，不再裁掉 LuCI 触屏展开的下拉列表；同时下拉列表按选项内容宽度收缩（最大 320px 并保留视口边距），不再整屏铺满
- 修复：表格与横向滚动容器中的 `cbi-dropdown` 展开时自动松开容器裁切，避免 DHCP、防火墙、路由等带下拉菜单的表格页面出现同类问题（弹窗、表格两类容器统一适配）
- 版本号：`0.2.17`（APK 包文件名按 OpenWrt 包规范为 `0.2.17-r1`）

### v0.2.16
- 优化：首页顶部网络卡片移除 WAN 公网 IP 展示，只保留网络状态与「访问地址」；访问地址按当前访问方式显示（域名访问显示域名，局域网 IP 访问显示局域网 IP），不再固定标为 LAN
- 修复：移动端 360px 用域名访问时首页网络卡片被挤到换行——元信息改为单行不换行，访问地址右对齐、超长时尾部省略并保留完整悬停提示；「运行时间」继续在窄屏隐藏，桌面端仍保留状态、访问地址与运行时间
- 修复：客户端列表吸顶表头改为实色背景并移除模糊效果，列表滚动时下方客户端行不再透出造成表头缝隙与文字重叠（浅色 / 深色模式同步适配）
- 修复：刷新固件后客户端详情「客户端限速」显示「不限」——主题自带 rpcd 后端 `luci.lusion` 新增 `client_limits_get` / `client_limits_set`，直接读取与下发 ZTE 智能 SQM（`sqm-npu` 的 `host_limit`），不再依赖会被固件覆盖的 `luci.client-limits`；无 SQM 的设备自动回退到 `luci.client-limits`
- 版本号：`0.2.16`（APK 包文件名按 OpenWrt 包规范为 `0.2.16-r1`）

### v0.2.15
- 新增：QWRT / QCA NSS/ECM 设备首页「路由器状态」卡片支持显示「NSS 硬件加速」格子，通过 `/sys/kernel/debug/ecm/ecm_db/connection_count` 展示 NSS 加速连接数（0 条也保留显示）；补齐英文文案 `NSS hardware acceleration` / `NSS offloaded connections`
- 优化：同时存在 NSS/ECM 与 flowtable 时自动隐藏 NPU 频率格子，使 NSS + NPU 硬件加速 + 卸载保持三列一行，不再出现第 4 个格子换行；无 flowtable / ECM / NPU 频率数据时隐藏空区域，不再渲染空的 NPU 频率占位
- 优化：NSS 负载解析兼容 QWRT `cpu_load_ubi` 的 `Min Avg Max` 多列格式并优先读取 Avg 列，单列格式仍兼容；NSS 与 ECM 文件读取失败后 30 秒再重试，非对应平台不再每次轮询重复发起无效的 rpcd 文件读取
- 修复：升级/卸载主题时清理 rpcd 与 LuCI 会话并重启 rpcd，新增的 NSS / ECM 文件读取权限立即生效（Makefile 与 install.sh 同步，打包脚本生成的 APK/IPK 安装包也包含该逻辑）
- 修复：主题 CSS/JS 的资源版本参数加入文件大小，重复打包或固定 mtime 时浏览器也能刷新到新版本资源
- 优化：移动端 CPU 标题允许收缩省略、占用率数值不收缩、NSS 负载胶囊缩小，窄屏下不再裁切或错位
- 版本号：`0.2.15`（APK 包文件名按 OpenWrt 包规范为 `0.2.15-r1`）

### v0.2.14
- 修复：主题更新完成后残留的旧版本状态在升级后仍可能显示——服务端在读取状态时清理目标版本与当前已安装版本不一致的 `done` 记录；前端新增版本比较，仅完成记录版本高于页面版本时才显示更新完成提示和顶栏版本号，同时忽略陈旧的错误记录
- 修复：移动端状态概览「端口状态」的 `lan1`～`lan4` 卡片被强制成单列窄卡竖排——移动端将含 `.ifacebox` 的网格恢复为自适应多列（`repeat(auto-fit, minmax(116px, 1fr))`），350H 上呈 2×2 排列，桌面端保持原布局
- 修复：移动端「网络诊断」页面把页面撑宽——网络诊断的布局表格不再按普通表格强排三列，改为响应式网格：宽屏三列、移动端单列，输入框与下拉/按钮分行堆叠，下拉菜单可正常展开，页面与底部 dock 不再横向溢出
- 版本号：`0.2.14`（APK 包文件名按 OpenWrt 包规范为 `0.2.14-r1`）

### v0.2.13
- 优化：在线客户端列表的实时速率、客户端详情的实时速率统一显示为 KB/s；客户端限速展示、设置弹窗与校验同步改为 KB/s（1000 进制，范围 0～1250000 KB/s，最小非零约 5.6 KB/s），中英文文案同步更新
- 优化：客户端限速配套后端统一通过 ZTE 智能 SQM（`sqm-npu` 的 `host_limit`）下发，`client_limits` 仅保留连接数限制，并保留限速回读与失败回滚；在线主机页（`40_dhcp.js`）的速率 / 限速显示同步改为 KB/s（以上为固件 `luci-mod-status` 侧配套修改，不随主题包覆盖安装）
- 修复：首页折叠后的「网络路径」「物理接口」卡片宽度与其他模块不一致——将折叠卡片的 `align-self: start` 限定为 `.ls-grid` 子卡片，`ls-dash` 直接子卡片折叠后保持 100% 宽度，PC 端和移动端同步生效
- 版本号：`0.2.13`（APK 包文件名按 OpenWrt 包规范为 `0.2.13-r1`）

### v0.2.12
- 修复：首页折叠后的「网络路径」「物理接口」卡片宽度与其他模块不一致——将折叠卡片的 `align-self: start` 限定为 `.ls-grid` 子卡片，`ls-dash` 直接子卡片折叠后保持 100% 宽度，PC 端和移动端同步生效
- 版本号：`0.2.12`（APK 包文件名按 OpenWrt 包规范为 `0.2.12-r1`）

### v0.2.11
- 新增：首页「路由器状态」卡片的「卸载」格子支持点击切换——右上角显示小型 `⇄` 切换标志，单击整个格子即可在「硬件卸载（flowtable 硬件卸载条数）」与「FLOW（软件转发条数，flowtable `sw`）」之间切换，再次点击切回；切换状态在页面轮询刷新时保持，刷新页面后恢复默认显示硬件卸载
- 优化：切换后的 FLOW 数值读取流表摘要中的 `sw` 字段（旧固件缺失 `sw` 时回退为 `connections - hw`），与系统状态页的口径一致，不再把总连接数当作 FLOW
- 优化：切换格子的悬停 / 键盘焦点反馈、深浅色模式与移动端布局同步适配；英文界面下标题、提示与副标题同步翻译
- 修复：螃蟹（Realtek）平台物理接口卡片出现 `PON-OAM0`、`PON-OMCI`、`PON0` 多个 PON 接口时，仅保留真实 `pon0` 接口，隐藏 OAM / OMCI 辅助节点
- 版本号：`0.2.11`（APK 包文件名按 OpenWrt 包规范为 `0.2.11-r1`）

### v0.2.10
- 新增：QWRT 固件适配（OpenWrt 24.10.x / apk）——升级保留主题完整运行文件；卸载时优先回退到固件自带的 `design` 主题；无 iproute2 `bridge` 时用 `brctl showstp / showmacs` 解析客户端端口；支持 ath11k / ath10k 与 `/sys/class/ieee80211` 的 Wi-Fi 温度；CPU 频率支持 `cpuinfo_cur_freq` 回退
- 新增：高通 NSS 协处理器负载展示——在 CPU 占用率卡片顶部显示 NSS 负载胶囊，读取 `/sys/kernel/debug/qca-nss-drv/stats/cpu_load_ubi`，非 NSS 设备仅探测一次后不再重复请求
- 版本号：`0.2.10`（APK 包文件名按 OpenWrt 包规范为 `0.2.10-r1`）

### v0.2.9
- 修复：首页 NPU 频率在 ZTE 固件上无法显示具体数值的问题——LuCI `fs.exec()` 返回的 `{code, stdout}` 现在会正确解析；采集脚本按固件能力依次回退到 `oc_status` 的 `ppu_khz`、`npu_freq_mhz`、`pll_1376m_clk / 2`
- 新增：达发 Airoha AN7581 / AN7583 平台兼容——从 CCF 注册的 `npu` 时钟读取 NPU 频率；无 ZTE flowtable 硬件卸载接口时，首页只展示单格 NPU 频率，不再依赖流表数据
- 版本号：`0.2.9`（APK 包文件名按 OpenWrt 包规范为 `0.2.9-r1`）

### v0.2.7
- 优化：首页「路由器状态」卡片重新排布——CPU 信息改为独立的「CPU 占用率」卡片（大号占用率 + 6 段进度条 + 型号 / 核心数 / 频率与各核心占用），更直观易读
- 新增：原 NPU 弹窗内的三项指标常显到 CPU 卡片下方，三格分别展示「NPU 硬件加速（开 / 关）」「卸载（硬件卸载流条数）」「FLOW（流表连接总数）」，无需点击即可查看并随 3 秒轮询实时刷新；仅支持 flowtable 硬件卸载的设备显示
- 优化：降低内存、存储、温度三行高度（行高由 46px 收紧到 35px 左右），为 NPU 三格腾出空间，卡片整体更紧凑均衡
- 简化：移除旧的 NPU 胶囊按钮与 NPU 弹窗入口，交互与信息展示全部集中在卡片内；深色模式与英文模式同步适配
- 版本号：`0.2.7`（APK 包文件名按 OpenWrt 包规范为 `0.2.7-r1`）

### v0.2.6
- 新增：客户端详情页「网络设置」区域——两列短卡片支持「静态 IP 绑定」（绑定 / 解绑）与「客户端限速」（下载 / 上传速度，0 = 不限速）
  - 静态 IP 绑定会自动校验收发地址是否在 LAN 网段内，拒绝网络地址、广播地址、路由器 LAN 地址、LAN 网关、其他静态租约、活跃 DHCP 租约与在线 ARP 冲突；保存时保留原有 DHCP 主机名，设备下次续租或重连后生效
  - 客户端限速直接下发到 ZTE NPU（`luci.client-limits`），支持 0～1000 MiB/s（最小非零约 0.01 MiB/s），会保留已有的连接数限制；同一转发 MAC 下的下级设备共享限速额度，弹窗内会提示实际限速 MAC
- 新增：首页「路由器状态」CPU 行在型号前显示 CPU 架构标签（如 `ARMv8`，按 `system board` 与 `/proc/cpuinfo` 推断，x86 显示 `x86_64`）
- 优化：NPU 胶囊不再显示卸载条数，改为「开 / 关」状态；胶囊变为可点击按钮，窄卡片下自动换行，避免 4 核机型或小屏被裁切
- 新增：点击 NPU 胶囊打开「NPU 硬件加速」弹窗，展示 NPU 硬件加速状态、卸载条数（flowtable `hw`）、FLOW 连接总数（flowtable `connections`）与 CPU 占用率 / 每核心占用，随首页 3 秒轮询实时刷新
- 权限：ACL 增加 `luci.client-limits` 的 `settings` / `list` 读取与 `set` 写入权限
- 版本号：`0.2.6`（APK 包文件名按 OpenWrt 包规范为 `0.2.6-r1`）

### v0.2.5
- 优化：首页「网络路径 → 其他线路」排版——WAN2 的 IP 地址紧跟接口名并加粗，`默认路由` 标签移到「其他线路」标题右侧，与主节点「互联网 · PPPOE 默认路由」的排布保持一致（PR #9）
- 版本号：`0.2.5`（APK 包文件名按 OpenWrt 包规范为 `0.2.5-r1`）

### v0.2.4
- 新增：首页「上网信息」的 NAT 类型刷新按钮（位于结果左侧），点击可强制重新检测；检测结果持久缓存，刷新页面不会重复探测，重新拨号或重启设备后自动失效
- 新增：补齐 MyWRT 兼容接口——`luci.lusion` 连接列表 / 流向图查询、静态 IP、设备备注与图标 / 接入方式、网络唤醒 `luci.wolultra`；`lusion-clients` 增加无线信号、SNR、连接时长与协商速率信息，客户端详情显示无线信息
- 优化：首页首屏快路径、移动端菜单与 dock 懒构建、英文/中文切换与客户端详情本地化补全；客户端卡片不可见时不请求客户端流量快照，重新可见时立即刷新（相关轮询 TTL 保持原有实时性设置）
- 修复：无线 helper 无输出时回退至 `iwinfo assoclist`，避免部分固件上 Wi-Fi 客户端从列表消失；新增无线详情中文化字符串的英文翻译
- 版本号：`0.2.4`（APK 包文件名按 OpenWrt 包规范为 `0.2.4-r1`）

### v0.2.3
- 新增：英文模式完整本地化——侧栏、顶栏、面包屑、移动端菜单与 dock、首页仪表盘全部卡片、客户端详情弹窗、toast / tooltip 均随 LuCI 语言切换为英文；切换英文后首页右侧模块不再残留中文
- 优化：英文模式紧凑布局（CPU 信息行、NPU 胶囊、资源指标、网络路径与上网信息），桌面 1280px 与移动端 390px 均无横向溢出
- 优化：桌面端首页「客户端」卡片限制高度约 6 行并支持卡片内滚动（表头吸顶），与右侧「上网信息」卡片高度基本对齐，减少右侧下方空白；移动端保持原有高度
- 修复：LuCI 翻译目录变更时自动为语言包请求追加版本参数，更新语言文件后浏览器不再沿用旧翻译缓存（PR #6）
- 优化：NAT 类型探测固定本地 UDP 源端口区间并严格校验 STUN 映射变化，新增备用 STUN 服务器，多 WAN / 严格 NAT 环境识别更稳定（PR #7）
- 版本号：`0.2.3`（APK 包文件名按 OpenWrt 包规范为 `0.2.3-r1`）

### v0.2.2
- 新增：ARM 多核心设备首页「路由器状态」显示每核心 CPU 占用（2 核同排并列，4 核两列两行）
- 优化：CPU 信息行统一为「CPU 型号 · 核心数 · 频率 → 总占用百分比」（仅显示百分比，省略「总占用」文字，悬浮提示保留含义），单条 x86 / 单核心改为两行（信息头 + 6 段占用条）
- 新增：ZTE / ARM 设备显示 NPU 硬件卸载状态胶囊（读取 `/proc/net/nf_flowtable_summary` 的 `hw` 条数），与 CPU 信息同行并在最右侧显示；0 条置灰，无数据自动隐藏，不伪造 NPU 利用率百分比
- 优化：移动端保持单行 CPU 信息头与两列核心条，总占用仅显示百分比，为 NPU 胶囊留出足够空间，避免换行或溢出

### v0.2.1
- 修复：移动端 WiFi 卡片中 2.4G / 5G SSID 与说明文字出现下划线的问题
- 修复：移动端 CBI 复选框（开关项）排版错位——复选框与标题同行左对齐，说明文字另起一行左对齐并正常换行
- 修复：首页物理接口 / PON 弹窗中的实时下载、实时上传速率未按 3 秒轮询刷新、停留在旧值的问题；现在每次轮询都会刷新已打开的弹窗

### v0.2.0
- 新增：Realtek RTL9617C（“螃蟹”方案）PON 光模块内置支持，自动读取 `/sys/bus/platform/devices/*.pon` 的 `serdes` / `mac` / `led_state` / `transceiver` / `optical` / `bosa` 属性，首页 PON 卡片可直接显示接入模式、注册状态、收光/发光功率、光衰、模块温度、模块电压、激光状态与模块型号，无需再手动配置 `/etc/lusion/pon-hook.sh`
- 兼容：已配置的 `/etc/lusion/pon-hook.sh` 与 `/etc/lusion/pon.json` 优先级不变，仍可覆盖内置探针
- 修复：文件方式卸载时清理所有 `/usr/libexec/lusion-*` 探针脚本

### v0.1.9
- 版本号改为标准三段式 `0.1.9`，不再追加 `-rN` 后缀，修复 ZWRT / OpenWrt 固件编译时主题包版本解析异常
- 功能与 v0.1.8-r4 一致：包含首页上行链路 / 网络路径默认路由标识、手机端排版及卡片表格优化

### v0.1.8-r4
- 新增：首页物理接口卡为承载上行线路的端口显示「上行链路」徽标，悬浮信息增加上行链路说明
- 新增：网络路径显示「上行链路」徽标与实际物理端口名（如 LAN1 / PON），网关节点和其他上行线路增加「默认路由」标记
- 优化：手机端 Lusion 排版——页签改为全宽自动换行分段导航，CBI 表单项标签与输入控件堆叠，输入控件统一为 16px / 40px 触控尺寸，底部操作栏吸底，长说明默认折叠两行并可展开/收起
- 优化：移动端数据表与键值表卡片化显示，避免横向滚动；兼容多子节点单元格、无 `thead` 表头表格，并保持表格内操作按钮紧凑

### v0.1.8-r3
- 修复：移动端标准 LuCI 表单（CBI）排版错位问题——表单项标题不再固定占 180px 并右对齐，改为标题在上、左对齐，输入框 / 下拉框 / 文本域 / 动态列表 / 自定义下拉铺满整行；覆盖系统、管理权、Design 主题设置、挂载点、备份与更新、CPU 性能调节、Prism、接口、IPTV 专网、DHCP/DNS、SQM、防火墙等页面
- 修复：Mesh 组网页面主按钮文字被 Lusion 通用链接颜色覆盖，蓝底按钮上的文字恢复为清晰的白色，普通 / 危险按钮也恢复插件原有配色
- 修复：移动端 Dock 切换分组时上一个图标的底色不会恢复的问题，现在始终只高亮当前打开的分组

### v0.1.8-r2
- 修复：安装猫饭仪表盘组件（`luci-app-maofan`）等应用后，打开光猫根地址或 `/admin/dashboard` 时默认首页被其 `admin/dashboard` 菜单抢占、右侧加载成猫饭仪表的问题；当前使用 Lusion 主题时，根路径 / `/admin` / `admin/dashboard` 会由服务端直接重定向到 Lusion 自己的首页 `/admin/lusion/overview`，不影响切换到其他主题

### v0.1.8-r1
- 修复：PON 光模块关闭发射激光后状态仍显示「O1 · 未注册」的问题；ZTE `zte-ponctl` 读取 `tx_laser` / `stage` 状态，Airoha `ponctl` 兼容常见激光开关字段，关闭时状态胶囊显示「激光已关闭」，光口悬浮信息同步显示该状态
- 修复：设置页「保存并应用」旁的「保存」按钮因基础样式浅色背景叠加白色文字而看不清的问题；改为蓝紫色浅底描边按钮，同时统一页面操作按钮高度（保存 / 保存并应用 / 重置一致）
- 优化：系统概览「在线主机」列表中的「设置限速」按钮尺寸过大、位置偏上的问题；按钮缩小为紧凑尺寸并在行内水平与垂直居中对齐

### v0.1.8
- 新增：首页客户端支持点击设备行打开液态玻璃设备详情弹窗（移动端为底部抽屉），展示 IP / MAC / 连接方式 / 实时速率 / 累计流量；支持修改设备备注名（仅保存在 Lusion 本地，不修改路由器 DHCP 主机名）
- 新增：设备详情「在线记录」卡片，显示设备上线时间与下线时间；在线时显示「当前在线」，离线后显示下线时间，状态记录在 `/etc/lusion/client-presence`
- 优化：PonWrt / QWRT 等无厂商流量接口或接口命名不标准的平台客户端状态——自动发现网桥与无线接口（兼容 `ra*` / `phy*-ap*` 等），后台轻量邻居探测刷新 ARP 避免离线设备假在线；新增 conntrack 流量兜底采集，实时速率不再恒为 0
- 调整：离线设备自动排在客户端列表最下方，在线设备优先展示；在线但未取到具体端口时连接方式回退显示「有线」
- 性能：首页轮询分层缓存，租约 / 温度 / PON / ARP 每 10 秒、有线 / USB / WiFi 每 15 秒、主机名与历史每 30–60 秒、客户端拓扑每 5 秒刷新，3 秒实时采样只保留流量 / 资源 / 连接数等必要项；移除未使用的 summary 请求；厂商流量接口可用时跳过 conntrack 兜底；标签页不可见时暂停轮询，返回页面立即刷新
- 修复：主题静态资源缓存版本纳入 `overview.js` 修改时间，避免更新后出现新版 JS 与旧版 CSS 错配导致弹窗无样式

### v0.1.7-r3
- 优化：移动端顶栏刷新按钮改为 34×34 纯图标圆形按钮，释放横向空间，版本号完整显示不再被右侧按钮遮挡；PC 顶栏刷新按钮同步改为同款图标圆形按钮
- 修复：PonWrt（Airoha）等平台首页网络路径拓扑显示在线设备为 0 的问题；拓扑计数改用与客户端列表一致的 ARP 在线数据，并接入 `lusion-clients` 的 bridge FDB 端口映射；缺失端口映射且只有一个活动 LAN 口时自动归入该端口
- 调整：收紧移动端顶栏按钮间距，360px 窄屏也能单行完整显示版本号与全部按钮

### v0.1.7-r2
- 修复：首页客户端列表不显示手动设置静态 IP 设备的问题；新增 `luci-arp` 读取 `/proc/net/arp`，与 DHCP 租约合并，同一 MAC 优先使用当前 ARP 地址，并按真实邻居状态统计在线数
- 修复：烽火等 Airoha 平台光猫（如 AN7581 刷 QWRT / PonWrt）首页 PON 光模块信息为空的问题；新增 `lusion-pon-airoha`，优先读取 `ponctl` 的 JSON / 纯文本输出（兼容旧版 SFF-8472 原始字段），无 `ponctl` 时回退 `/sys/class/xpon` 的 `mode` / `registration` / `telemetry/summary`
- `lusion-pon` 自动探测补充 `/sys/class/xpon*`、`/sys/class/net/xpon*` 和 `/sys/bus/platform/devices/*.pon` 节点

### v0.1.7-r1
- 修复：WiFi 已禁用时首页 WiFi 卡片仍错误显示「已开启」「未配置 SSID」的问题；现在会结合 `network.wireless status` 与 UCI 无线配置，准确显示「已禁用」及实际配置的 SSID，并给出「已禁用 · 信道 ...」提示
- 更新检查兼容 `-rN` 修订号版本（如 `0.1.7` → `0.1.7-r1`），可直接在线更新到修订版本
- 在线更新检查缓存缩短为 60 秒，发布新版本后能更快检测到更新

### v0.1.7
- 新增：PC 侧栏左上角版本号旁 / 移动端顶栏新增主题更新检查，后台自动对比 GitHub 仓库最新 Release 版本
- 新增：发现新版本时显示 `↑ vX.Y.Z`（移动端为版本胶囊上的 `↑`），点击打开液态玻璃更新弹窗（移动端底部抽屉），展示当前版本 / 最新版本 / 更新内容
- 新增：更新内容超过 5 行时固定高度并显示滚动条，可滚动查看完整更新日志
- 新增：支持立即更新与后台更新，展示下载 / 校验 / 安装三阶段进度条、实时速度与剩余时间；后台更新不阻塞页面操作，顶部胶囊显示进度环，底部显示悬浮进度条（可随时「查看」）
- 新增：更新包下载后校验 Release 的 `SHA256SUMS`，通过后调用本机 `apk` / `opkg` 静默安装并刷新缓存，完成后提示刷新页面生效；无 WAN 设备检查失败时给出明确提示
- 新增：`/usr/libexec/lusion-update` 与 `/usr/libexec/lusion-update-json` 辅助脚本，更新任务在路由器后台运行，关闭弹窗或刷新页面不会中断

### v0.1.6
- 新增：首页「网络路径」拓扑卡片（WAN → 路由 → 终端/设备节点，展示连接类型与在线终端数）
- 新增：首页「NAT 类型」探测（STUN，按 WAN 地址缓存）与基于 `lusion-temp` 的 SoC 温度采集
- 优化：卡片折叠后不再占位，宽屏下页面解除 1560px 最大宽度限制
- 修复：部分机型温度读取失败；兼容无线站点返回不同字段结构

### v0.1.5
- 修复：Lumen 页面（动态域名、证书、反向代理、端口转发等）移动端表格不再撑宽页面，自动转为卡片式布局
- 修复：主页切换其他主题后跳转到系统概览，不再残留 Lusion 首页结构导致图标/样式错乱
- 新增：构建脚本支持生成 OpenWrt 25.12+ 使用的 APKv3 安装包（`.apk`），README 补充 opkg / apk / tar 安装说明
- 调整：首页「上网信息」内容改为顶部对齐，新增 WAN 网关行，两个 DNS 拆分为 DNS 1 / DNS 2 两行显示
- 调整：实时流量图移除曲线上的采样圆点，仅保留平滑曲线
- 新增：首页 WiFi 模块自适应（有 WiFi 驱动时显示 2.4G / 5G 卡片，点击跳转对应无线设置），PON 卡片同步改为两行三列布局

### v0.1.3
- 新增：PC 侧栏左上角品牌名称旁显示主题版本号（如 `v0.1.3`），移动端菜单面板标题同步显示
- 修复：主题静态资源（CSS/JS 与 LuCI 视图脚本）按主题版本号刷新缓存，更新后浏览器不再沿用旧版首页脚本
- 包含 v0.1.2 的全部取数修复（流量走 `network.device status`、内存/负载/租约/IPv6/物理接口解析等）

### v0.1.2
- 首页流量统计改走 `network.device status` 的 `statistics.rx_bytes / tx_bytes`（与 Carbon 同一数据源），不再依赖 `/proc/net/dev`（rpcd 因 `/proc/net/dev` 是符号链接会拒绝读取，导致速率与曲线恒为 0）
- 物理接口列表改由 `network.device status` + 系统设备表生成，自动跳过 VLAN 子接口（如 `pon.41`），PON 口排最前
- 内存计算修正：已用 = 总量 − 空闲 − 缓存（此前已用含缓存导致三项相加超过总量）
- IPv6 地址展示不再取 `fe80::` 链路本地地址
- 速率首次采样前显示 `--` 而不是 `0 bps`
- 界面细节：修复侧栏子菜单残留的项目符号圆点、PON 卡片移动端 5 列改 3 列自适应、PON 信号条改为 5 格进度条并显示模块型号

### v0.1.1
- 修复：PC 侧栏 / 移动端菜单与 dock 不显示（LuCI 菜单脚本入口方法名写错）
- 修复：首页 WAN 状态误报「网络未连接」、WAN 信息与速率全为 0 / `--`（`network.interface dump` 返回值解析错误）
- 修复：客户端列表 IP / MAC 显示 `-- · --`（租约字段 `ipaddr` / `macaddr`）
- 修复：系统负载数值放大 65536 倍（`system.info` 的 load 为定点数）
- 新增：`/usr/share/lusion/pon-hook-zte.example.sh`（ZTE `zte-ponctl` 光猫 PON 采集脚本，SG350H 实测可用）

### v0.1.0
- 首个版本：首页仪表盘、可折叠卡片、PON 光模块卡片、悬浮侧栏、移动端菜单 + 分组 dock、深浅主题、壁纸登录页、一键安装脚本

## 📝 当前版本说明（v0.2.24）

- 主题包升级不再删除登录会话或重启 `rpcd` / `uhttpd`，只清理 LuCI 缓存，保留当前登录状态并避免部分 PONWRT 固件升级后误报密码错误；
- 修复「系统 → 软件包」桌面端表头错位 / 竖排及移动端磁盘空间提示文字溢出；
- 首页 Hero 副标题显示 Linux 内核版本（PC 端跟在完整固件信息之后，移动端单行显示 `ZWRT · Linux x.y.z`），不新增接口请求；
- 首页「PON 光模块」状态胶囊统一放到卡片右侧工具区，与「上网信息」PPPoE 胶囊、WiFi 状态胶囊和客户端在线统计右对齐；
- 保留配置升级固件时仅保留 `/etc/config/lusion`、`/etc/lusion/` 与自定义壁纸目录 `/www/luci-static/lusion/background/`，主题文件随新版本更新，不再因旧文件残留而停留在旧版本；
- 移动端（≤520px）首页 Hero 顶部新增「设备运行时间」一行，复用设备 uptime 数据随首页轮询刷新；
- 顶层叶子菜单在侧栏、移动菜单面板与底部 dock 中隐藏空折叠 / 空弹层，点击直接跳转到对应页面；
- 顶栏调色盘按钮可切换 6 套主题色调（星蓝 / 碧海 / 森绿 / 琥珀 / 绯樱 / 石墨），选择保存在浏览器 `localStorage`（键 `lusion-tone`），不修改路由器 UCI 配置；日间 / 夜间模式各自复用当前色调，登录页也会读取同一色调；
- 各色调的强调文字均已按日间 / 夜间模式校验对比度（≥ 4.5:1），主按钮 / 选中项的白字使用加深渐变（≥ 4.9:1，悬停态 ≥ 4.7:1），流量与状态语义色（橙 / 青 / 绿）不受色调影响；
- 首页顶部 KPI、网络路径及各端口速率按实时速率自动选择 `Gbps / Mbps / Kbps`（带迟滞防抖），实时流量图图例仍显示完整单位；
- 首页「上网信息」保留「拨号时长」（主 WAN 接口 uptime），PC 端「客户端」卡片会自动与其保持等高；
- aarch64 设备自动启用原生客户端流量统计 helper，其余架构继续使用 awk 实现，二者输出格式与统计口径一致；
- 在线更新会自动访问 GitHub Releases API（`api.github.com`）检查最新版本，并从 Release 下载对应的 `.apk` / `.ipk` 资产；需要路由器能够访问 GitHub，无外网或无法解析域名时会提示检查网络；
- 更新内容区域最大高度约 5 行，超过后可滚动查看；
- 首页流量图 15 分钟窗口为实时采样曲线，今日 / 7 天范围使用浏览器本地按分钟累计的历史采样；NAT 类型仅在 WAN 在线时通过 STUN 异步探测，无 WAN 时显示 `--`；
- 已在 OpenWrt 23.05+ / ImmortalWrt 24.10 的 ucode LuCI 架构下编写，尚未覆盖 18.06 / 19.07（Lua LuCI）；
- 需要 `luci-base`（提供 ucode 模板引擎与 LuCI JS 运行时）；
- 首次切换主题后请**强制刷新**浏览器缓存并重新登录，否则可能看到旧样式或旧菜单。

---

## 📄 许可与致谢

- 本项目基于 [Apache License 2.0](LICENSE) 发布；
- `htdocs/luci-static/lusion/base.css` 取自 OpenWrt LuCI 官方 `luci-theme-bootstrap`（Apache-2.0），仅用于原生控件结构兼容；
- 设计灵感来自 [luci-theme-maofan](https://github.com/huladabang/luci-theme-maofan) 与 [luci-theme-carbon](https://github.com/mrjoechen/luci-theme-carbon)。
