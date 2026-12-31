/* Fast per-client traffic fallback for Lusion (v2, hash-keyed binary state).
 * Reads /proc/net/nf_conntrack (or /proc/net/ip_conntrack), keeps flow byte
 * counters in a state file to derive per-IP rates and totals, and emits the
 * same JSON shape as the former awk helper.
 *
 * Build example (OpenWrt musl aarch64 toolchain):
 *   aarch64-openwrt-linux-musl-gcc -O3 -mcpu=cortex-a53 -s -static \
 *     -o root/usr/libexec/lusion-client-traffic-aarch64 \
 *     scripts/lusion-client-traffic.c
 */
#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <time.h>
#include <unistd.h>
#include <errno.h>

#define FLOW_HSIZE 131072u
#define FLOW_MASK (FLOW_HSIZE - 1u)
#define IP_HSIZE 4096u
#define MAX_IP 96

typedef struct { uint64_t h1, bytes; } Flow;
typedef struct IPRec {
    char ip[MAX_IP];
    uint64_t tup, tdn, dup, ddn;
    struct IPRec *next;
} IPRec;
typedef struct IPName { char ip[MAX_IP]; struct IPName *next; } IPName;

static Flow flow_prev[FLOW_HSIZE];
static Flow flow_cur[FLOW_HSIZE];
static uint32_t cur_slots[FLOW_HSIZE];
static uint32_t cur_n = 0;
static IPRec *ip_ht[IP_HSIZE];
static IPName *known_ht[IP_HSIZE];
static IPRec *ip_list[4096];
static unsigned ip_count = 0, known_count = 0;

static inline uint64_t hash_update(uint64_t h, const char *s) {
    while (*s) { h ^= (unsigned char)*s++; h *= 1099511628211ULL; }
    return h;
}

static inline uint32_t str_hash(const char *s) {
    uint32_t h = 2166136261u;
    while (*s) { h ^= (unsigned char)*s++; h *= 16777619u; }
    return h;
}

static int is_ipv4(const char *s) {
    int parts = 0, digits = 0, val = 0;
    for (const char *p = s; *p; p++) {
        if (*p >= '0' && *p <= '9') {
            val = val * 10 + (*p - '0'); digits++;
            if (val > 255 || digits > 3) return 0;
        } else if (*p == '.') {
            if (!digits || parts >= 3) return 0;
            parts++; digits = 0; val = 0;
        } else return 0;
    }
    return digits && parts == 3;
}

static void add_known(const char *ip) {
    if (!is_ipv4(ip)) return;
    uint32_t b = str_hash(ip) % IP_HSIZE;
    for (IPName *n = known_ht[b]; n; n = n->next)
        if (!strcmp(n->ip, ip)) return;
    IPName *n = malloc(sizeof(*n));
    if (!n) return;
    strncpy(n->ip, ip, MAX_IP - 1); n->ip[MAX_IP - 1] = 0;
    n->next = known_ht[b]; known_ht[b] = n; known_count++;
}

static int in_known(const char *ip) {
    uint32_t b = str_hash(ip) % IP_HSIZE;
    for (IPName *n = known_ht[b]; n; n = n->next)
        if (!strcmp(n->ip, ip)) return 1;
    return 0;
}

static inline int is_client_ip(const char *ip) {
    if (known_count > 0) return in_known(ip);
    if (!strncmp(ip, "192.168.", 8)) return 1;
    if (!strncmp(ip, "10.", 3)) return 1;
    if (!strncmp(ip, "172.", 4)) {
        int o2 = 0; const char *p = ip + 4;
        while (*p >= '0' && *p <= '9') { o2 = o2 * 10 + (*p - '0'); p++; }
        if (*p == '.' && o2 >= 16 && o2 <= 31) return 1;
    }
    return 0;
}

static IPRec *get_ip(const char *ip) {
    uint32_t b = str_hash(ip) % IP_HSIZE;
    for (IPRec *r = ip_ht[b]; r; r = r->next)
        if (!strcmp(r->ip, ip)) return r;
    IPRec *r = calloc(1, sizeof(*r));
    if (!r) return NULL;
    strncpy(r->ip, ip, MAX_IP - 1); r->ip[MAX_IP - 1] = 0;
    r->next = ip_ht[b]; ip_ht[b] = r;
    if (ip_count < sizeof(ip_list) / sizeof(ip_list[0])) ip_list[ip_count++] = r;
    return r;
}

static inline void key_begin(uint64_t *h1) {
    *h1 = 1469598103934665603ULL;
}
static inline void key_part(uint64_t *h1, const char *s, int sep) {
    *h1 = hash_update(*h1, s);
    if (sep) { *h1 ^= '|'; *h1 *= 1099511628211ULL; }
}
static inline void key_finish(uint64_t *h1) {
    if (*h1 == 0) *h1 = 1;
}

static inline uint32_t flow_slot(uint64_t h1) {
    return (uint32_t)((h1 ^ (h1 >> 32)) & FLOW_MASK);
}
static inline Flow *flow_prev_find(uint64_t h1) {
    uint32_t i = flow_slot(h1);
    for (unsigned n = 0; n < FLOW_HSIZE; n++) {
        Flow *f = &flow_prev[i];
        if (!f->h1) return NULL;
        if (f->h1 == h1) return f;
        i = (i + 1) & FLOW_MASK;
    }
    return NULL;
}
static inline Flow *flow_prev_set(uint64_t h1, uint64_t bytes) {
    uint32_t i = flow_slot(h1);
    for (unsigned n = 0; n < FLOW_HSIZE; n++) {
        Flow *f = &flow_prev[i];
        if (!f->h1) { f->h1 = h1; f->bytes = bytes; return f; }
        if (f->h1 == h1) { f->bytes = bytes; return f; }
        i = (i + 1) & FLOW_MASK;
    }
    return NULL;
}
static inline Flow *flow_cur_set(uint64_t h1, uint64_t bytes) {
    uint32_t i = flow_slot(h1);
    for (unsigned n = 0; n < FLOW_HSIZE; n++) {
        Flow *f = &flow_cur[i];
        if (!f->h1) {
            f->h1 = h1; f->bytes = bytes;
            cur_slots[cur_n++] = i;
            return f;
        }
        if (f->h1 == h1) { f->bytes = bytes; return f; }
        i = (i + 1) & FLOW_MASK;
    }
    return NULL;
}

static void read_known(void) {
    FILE *f = fopen("/tmp/dhcp.leases", "r");
    if (f) {
        char line[1024];
        while (fgets(line, sizeof(line), f)) {
            char a[64], b[64], ip[64], d[64];
            if (sscanf(line, "%63s %63s %63s %63s", a, b, ip, d) == 4) add_known(ip);
        }
        fclose(f);
    }
    f = fopen("/proc/net/arp", "r");
    if (f) {
        char line[1024]; int first = 1;
        while (fgets(line, sizeof(line), f)) {
            if (first) { first = 0; continue; }
            char ip[64];
            if (sscanf(line, "%63s", ip) == 1) add_known(ip);
        }
        fclose(f);
    }
}

typedef struct {
    char magic[8];
    uint64_t ts;
    uint32_t ntot;
    uint32_t nflow;
} StateHdr;

static void load_state(const char *path, int64_t *pts) {
    FILE *f = fopen(path, "rb");
    if (!f) return;
    StateHdr hdr;
    if (fread(&hdr, sizeof(hdr), 1, f) == 1 && !memcmp(hdr.magic, "LCTv3\0\0\0", 8)) {
        *pts = (int64_t)hdr.ts;
        for (uint32_t i = 0; i < hdr.ntot; i++) {
            uint16_t len = 0; char ip[MAX_IP];
            uint64_t up, dn;
            if (fread(&len, sizeof(len), 1, f) != 1 || len >= MAX_IP) break;
            if (fread(ip, 1, len, f) != len) break;
            ip[len] = 0;
            if (fread(&up, sizeof(up), 1, f) != 1) break;
            if (fread(&dn, sizeof(dn), 1, f) != 1) break;
            IPRec *r = get_ip(ip);
            if (r) { r->tup = up; r->tdn = dn; }
        }
        if (hdr.nflow > 0 && hdr.nflow < 2000000) {
            Flow *arr = malloc((size_t)hdr.nflow * sizeof(Flow));
            if (arr) {
                size_t got = fread(arr, sizeof(Flow), hdr.nflow, f);
                for (size_t i = 0; i < got; i++)
                    flow_prev_set(arr[i].h1, arr[i].bytes);
                free(arr);
            }
        }
        fclose(f);
        return;
    }
    /* migrate legacy text state */
    rewind(f);
    char line[2048];
    while (fgets(line, sizeof(line), f)) {
        char kind[32], key[1024];
        long long a, b;
        if (sscanf(line, "%31s", kind) != 1) continue;
        if (!strcmp(kind, "ts") && sscanf(line, "%*s %lld", &a) == 1) {
            *pts = a;
        } else if (!strcmp(kind, "total") && sscanf(line, "%*s %1023s %lld %lld", key, &a, &b) == 3) {
            IPRec *r = get_ip(key);
            if (r) { r->tup = (uint64_t)a; r->tdn = (uint64_t)b; }
        } else if (!strcmp(kind, "flow") && sscanf(line, "%*s %1023s %lld", key, &a) == 2) {
            uint64_t h1 = 1469598103934665603ULL;
            const char *p = key;
            while (*p) { h1 ^= (unsigned char)*p; h1 *= 1099511628211ULL; p++; }
            key_finish(&h1);
            flow_prev_set(h1, (uint64_t)a);
        }
    }
    fclose(f);
}

typedef struct {
    const char *src, *dst, *sport, *dport, *type, *code, *id;
    uint64_t bytes;
    int has_src;
} Tuple;

static void parse_line(char *line, int64_t pts) {
    /* IPv6 flows can never map to an IPv4 LAN client; skip early. */
    if (!strncmp(line, "ipv6 ", 5)) return;
    char *p = line;
    const char *proto1 = NULL, *proto2 = NULL;
    int tokidx = 0;
    Tuple t[2];
    memset(t, 0, sizeof(t));
    int dir = 0;
    while (*p) {
        while ((unsigned char)*p && (unsigned char)*p <= ' ') p++;
        if (!*p) break;
        char *start = p;
        while ((unsigned char)*p > ' ') p++;
        char *next = *p ? p + 1 : p;
        *p = 0;
        int stop_after = 0;
        if (tokidx == 0) {
            proto1 = start;
        } else if (tokidx == 2) {
            proto2 = start;
        } else if (tokidx > 2) {
            char c = start[0];
            if (c == 's') {
                if (start[1] == 'r' && start[2] == 'c' && start[3] == '=') {
                    if (t[dir].has_src) dir = 1;
                    t[dir].src = start + 4;
                    t[dir].has_src = 1;
                } else if (start[1] == 'p' && start[2] == 'o' && start[3] == 'r' && start[4] == 't' && start[5] == '=') {
                    t[dir].sport = start + 6;
                }
            } else if (c == 'd') {
                if (start[1] == 's' && start[2] == 't' && start[3] == '=') {
                    t[dir].dst = start + 4;
                } else if (start[1] == 'p' && start[2] == 'o' && start[3] == 'r' && start[4] == 't' && start[5] == '=') {
                    t[dir].dport = start + 6;
                }
            } else if (c == 'b' && start[1] == 'y' && start[2] == 't' && start[3] == 'e' && start[4] == 's' && start[5] == '=') {
                uint64_t v = 0; const char *q = start + 6;
                while (*q >= '0' && *q <= '9') { v = v * 10 + (uint64_t)(*q - '0'); q++; }
                t[dir].bytes = v;
                if (dir == 1) stop_after = 1;
            } else if (c == 't' && start[1] == 'y' && start[2] == 'p' && start[3] == 'e' && start[4] == '=') {
                t[dir].type = start + 5;
            } else if (c == 'c' && start[1] == 'o' && start[2] == 'd' && start[3] == 'e' && start[4] == '=') {
                t[dir].code = start + 5;
            } else if (c == 'i' && start[1] == 'd' && start[2] == '=') {
                t[dir].id = start + 3;
            }
        }
        tokidx++;
        if (stop_after) break;
        p = next;
    }
    if (!proto1 || !proto2) return;
    int valid[2] = {0, 0}, cs[2] = {0, 0}, cd[2] = {0, 0};
    int any_client = 0;
    for (int d = 0; d <= 1; d++) {
        valid[d] = t[d].src && t[d].dst && t[d].src[0] && t[d].dst[0];
        if (!valid[d]) continue;
        cs[d] = is_client_ip(t[d].src);
        cd[d] = is_client_ip(t[d].dst);
        if (cs[d] || cd[d]) any_client = 1;
    }
    if (!any_client) return;
    for (int d = 0; d <= 1; d++) {
        if (!valid[d]) continue;
        const char *up_ip = cs[d] ? t[d].src : NULL;
        const char *dn_ip = cd[d] ? t[d].dst : NULL;
        if (!up_ip && !dn_ip) {
            /* Hardware offload/NAT can replace the reply tuple's LAN endpoint
             * with the WAN address. Attribute that reply direction to the LAN
             * client found in the opposite tuple. */
            int o = 1 - d;
            if (valid[o]) {
                if (cs[o] && !cd[o])
                    dn_ip = t[o].src;
                else if (cd[o] && !cs[o])
                    up_ip = t[o].dst;
            }
        }
        if (!up_ip && !dn_ip) continue;
        uint64_t h1;
        key_begin(&h1);
        char dstr[2] = { (char)('0' + d), 0 };
        key_part(&h1, proto1, 1);
        key_part(&h1, proto2, 1);
        key_part(&h1, dstr, 1);
        key_part(&h1, t[d].src, 1);
        key_part(&h1, t[d].dst, 1);
        key_part(&h1, t[d].sport ? t[d].sport : "", 1);
        key_part(&h1, t[d].dport ? t[d].dport : "", 1);
        key_part(&h1, t[d].type ? t[d].type : "", 1);
        key_part(&h1, t[d].code ? t[d].code : "", 1);
        key_part(&h1, t[d].id ? t[d].id : "", 0);
        key_finish(&h1);
        uint64_t b = t[d].bytes;
        uint64_t delta = 0;
        Flow *pf = flow_prev_find(h1);
        if (pf) {
            if (b >= pf->bytes) delta = b - pf->bytes;
            else delta = b;
        } else if (pts > 0) {
            delta = b;
        }
        flow_cur_set(h1, b);
        if (delta > 0) {
            if (up_ip) {
                IPRec *rs = get_ip(up_ip);
                if (rs) rs->dup += delta;
            }
            if (dn_ip) {
                IPRec *rd = get_ip(dn_ip);
                if (rd) rd->ddn += delta;
            }
        }
    }
}
int main(void) {
    const char *ct = getenv("LUSION_CT_FILE");
    if (!ct || !*ct) ct = "/proc/net/nf_conntrack";
    FILE *ctf = fopen(ct, "r");
    if (!ctf) {
        ct = "/proc/net/ip_conntrack";
        ctf = fopen(ct, "r");
    }
    if (!ctf) {
        fputs("{\"available\":false,\"ips\":{}}\n", stdout);
        return 0;
    }
    const char *state = getenv("LUSION_CLIENT_TRAFFIC_STATE");
    if (!state || !*state) state = "/tmp/lusion-client-traffic.state";

    read_known();
    int64_t pts = 0;
    load_state(state, &pts);
    int64_t now = (int64_t)time(NULL);
    const char *fake_now = getenv("LUSION_CLIENT_TRAFFIC_NOW");
    if (fake_now && *fake_now) now = (int64_t)atoll(fake_now);

    char line[2048];
    while (fgets(line, sizeof(line), ctf)) parse_line(line, pts);
    fclose(ctf);

    int first = (pts <= 0);
    int64_t dt = now - pts;
    if (dt < 1) dt = 1;

    /* update totals and build binary state atomically */
    uint32_t ntot = 0;
    char tmpstate[1024];
    snprintf(tmpstate, sizeof(tmpstate), "%s.tmp.%ld", state, (long)getpid());
    FILE *sf = fopen(tmpstate, "wb");
    if (sf) {
        StateHdr hdr;
        memset(&hdr, 0, sizeof(hdr));
        memcpy(hdr.magic, "LCTv3\0\0\0", 8);
        hdr.ts = (uint64_t)now;
        /* reserve header, write totals and flows, then seek back to patch counts */
        fwrite(&hdr, sizeof(hdr), 1, sf);
        for (unsigned i = 0; i < ip_count; i++) {
            IPRec *r = ip_list[i];
            if (!first) { r->tup += r->dup; r->tdn += r->ddn; }
            if (r->tup > 0 || r->tdn > 0) {
                uint16_t len = (uint16_t)strlen(r->ip);
                fwrite(&len, sizeof(len), 1, sf);
                fwrite(r->ip, 1, len, sf);
                fwrite(&r->tup, sizeof(r->tup), 1, sf);
                fwrite(&r->tdn, sizeof(r->tdn), 1, sf);
                ntot++;
            }
        }
        uint32_t nflow = cur_n;
        Flow *out = malloc((size_t)(nflow ? nflow : 1) * sizeof(Flow));
        if (out) {
            for (uint32_t k = 0; k < nflow; k++) out[k] = flow_cur[cur_slots[k]];
            if (nflow) fwrite(out, sizeof(Flow), nflow, sf);
            free(out);
        }
        hdr.ntot = ntot; hdr.nflow = nflow;
        fseek(sf, 0, SEEK_SET);
        fwrite(&hdr, sizeof(hdr), 1, sf);
        fclose(sf);
        rename(tmpstate, state);
    }

    printf("{\"available\":true,\"source\":\"conntrack\",\"ts\":%lld,\"ips\":{", (long long)now);
    int c = 0;
    for (unsigned i = 0; i < ip_count; i++) {
        IPRec *r = ip_list[i];
        double rup = first ? 0 : (double)r->dup / (double)dt;
        double rdn = first ? 0 : (double)r->ddn / (double)dt;
        uint64_t tu = r->tup, td = r->tdn;
        if (rup < 1 && rdn < 1 && tu < 1 && td < 1) continue;
        printf("%s\"%s\":{\"download_bytes_per_sec\":%.0f,\"upload_bytes_per_sec\":%.0f,\"total_download\":%.0f,\"total_upload\":%.0f}",
               c++ ? "," : "", r->ip, rdn, rup, (double)td, (double)tu);
    }
    printf("}}\n");
    return 0;
}