// V6.0.33：真实联网访问校验（纯逻辑 + 原始 HTTPS 探测）
// 设计目标：
//   1. 只以真实公网 HTTPS 内容响应判定“在线”，不看网卡状态、不看 ping、不看 localhost 是否可连；
//   2. 多厂商独立端点并行探测，至少 2 个通过才判定在线，避免单个站点故障造成误判；
//   3. 每个成功响应必须同时满足：HTTPS + 证书校验通过 + HTTP 200 + 公网远端地址 + 预期页面特征；
//      由此拦截“只有局域网/虚拟网卡”“hosts 指向 127.0.0.1 或内网假服务”“门户劫持页”等假联网。
const https = require('https');
const tls = require('tls');
const crypto = require('crypto');

const PROBE_TIMEOUT_MS = 3800;
const MIN_SUCCESS = 2;
const MAX_BODY_BYTES = 96 * 1024;

// 四个互相独立的境内可直连公网 HTTPS 站点，响应体都很小或可提前命中特征
const DEFAULT_ENDPOINTS = Object.freeze([
  Object.freeze({ id: 'apple', url: 'https://captive.apple.com/hotspot-detect.html', marker: /Success/ }),
  Object.freeze({ id: 'baidu', url: 'https://www.baidu.com/', marker: /baidu/i }),
  Object.freeze({ id: 'qq', url: 'https://www.qq.com/', marker: /qq\.com/i }),
  Object.freeze({ id: 'aliyun', url: 'https://www.aliyun.com/', marker: /aliyun/i }),
]);

function parseIpv4(s) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s);
  if (!m) return null;
  const p = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  if (p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return p;
}

function isPublicIpv4(s) {
  const p = parseIpv4(s);
  if (!p) return false;
  const [a, b, c] = p;
  if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;      // CGNAT 100.64.0.0/10
  if (a === 169 && b === 254) return false;                // link-local
  if (a === 172 && b >= 16 && b <= 31) return false;       // private
  if (a === 192 && b === 168) return false;                // private
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return false; // special / TEST-NET-1
  if (a === 198 && (b === 18 || b === 19)) return false;   // benchmarking
  if (a === 198 && b === 51 && c === 100) return false;    // TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return false;     // TEST-NET-3
  return true;
}

function isPublicIpv6(s) {
  if (!s.includes(':')) return false;
  const raw = s.split('%')[0];
  if (raw === '::' || raw === '::1') return false;
  const first = raw.split(':')[0];
  const head = parseInt(first || '0', 16);
  if (!Number.isFinite(head)) return false;
  // 只接受全球单播 2000::/3，直接排除回环、链路本地 fe80::/10、ULA fc00::/7、组播 ff00::/8 等
  if (head < 0x2000 || head > 0x3fff) return false;
  // 文档示例地址 2001:db8::/32 也按非公网处理
  if (/^2001:0?db8:/i.test(raw)) return false;
  return true;
}

function isPublicIp(ip) {
  let s = String(ip || '').trim().toLowerCase();
  if (!s) return false;
  if (s.startsWith('[') && s.endsWith(']')) s = s.slice(1, -1);
  // IPv4-mapped IPv6：::ffff:1.2.3.4
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(s);
  if (mapped) return isPublicIpv4(mapped[1]);
  if (s.includes('.')) return isPublicIpv4(s.split('%')[0]);
  return isPublicIpv6(s);
}

function isSuccessfulProbe(r) {
  return !!(r && r.https === true && r.status === 200 && r.ipPublic === true &&
    r.markerOk === true && !r.error);
}

function evaluateProbeResults(results, minSuccess) {
  const list = Array.isArray(results) ? results : [];
  const need = Math.max(1, Number(minSuccess) || MIN_SUCCESS);
  let successCount = 0;
  for (const r of list) if (isSuccessfulProbe(r)) successCount++;
  return { online: successCount >= need, successCount, total: list.length, need };
}

// V6.0.48：从通过严格证书校验的 HTTPS 响应头 Date 提取服务器时间，用于校正本机系统时间；
// 至少两个独立站点返回且彼此相差不超过 10 分钟才采用（取中位数），防止单点异常或本地假证书篡改。
function pickTrustedServerTime(results) {
  const list = [];
  for (const r of (Array.isArray(results) ? results : [])) {
    if (!isSuccessfulProbe(r)) continue;
    const t = Number(r.serverTimeMs);
    if (isFinite(t) && t > 1000000000000 && t < 4102444800000) list.push(t);
  }
  if (list.length < 2) return 0;
  list.sort((x, y) => x - y);
  let best = 0;
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      if (list[j] - list[i] <= 10 * 60 * 1000) {
        best = list[Math.floor((i + j) / 2)];
        return best;
      }
    }
  }
  return 0;
}

// 单端点探测：返回结构化结果，不向调用方输出 URL，便于上层做隐藏处理
function httpsProbe(endpoint, opts) {
  const options = opts || {};
  const timeoutMs = Math.max(500, Number(options.timeoutMs) || PROBE_TIMEOUT_MS);
  const marker = endpoint && endpoint.marker instanceof RegExp ? endpoint.marker : null;
  return new Promise((resolve) => {
    let done = false;
    let serverTimeMs = 0;
    const finish = (r) => {
      if (done) return;
      done = true;
      resolve(Object.assign({
        id: (endpoint && endpoint.id) || '',
        https: true,
        status: 0,
        ipPublic: false,
        markerOk: false,
        error: '',
        serverTimeMs: 0,
      }, { serverTimeMs }, r || {}));
    };
    let u;
    try { u = new URL(String((endpoint && endpoint.url) || '')); } catch (e) { finish({ https: false, error: 'bad_url' }); return; }
    if (u.protocol !== 'https:') { finish({ https: false, error: 'not_https' }); return; }
    // 防环境变量绕过：用户通过 NODE_TLS_REJECT_UNAUTHORIZED=0 或 NODE_EXTRA_CA_CERTS 注入本地假证书时直接判失败；
    // 同时显式只信任 Node 内置根证书列表 tls.rootCertificates，不加载额外根证书或系统根证书。
    if (String(process.env.NODE_TLS_REJECT_UNAUTHORIZED || '') === '0' || process.env.NODE_EXTRA_CA_CERTS) {
      finish({ https: false, error: 'tls_env_tampered' });
      return;
    }
    let req = null;
    try {
      req = https.request({
        protocol: 'https:',
        hostname: u.hostname,
        port: u.port ? Number(u.port) : 443,
        path: (u.pathname || '/') + (u.search || ''),
        method: 'GET',
        servername: u.hostname,
        ca: tls.rootCertificates,
        rejectUnauthorized: true,
        agent: false,
        timeout: timeoutMs,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': '*/*',
          'Accept-Language': 'zh-CN,zh;q=0.9',
          'Cache-Control': 'no-cache, no-store, max-age=0',
          'Pragma': 'no-cache',
          'Connection': 'close',
        },
      }, (res) => {
        const remoteIp = (res.socket && res.socket.remoteAddress) || (req && req.socket && req.socket.remoteAddress) || '';
        const ipPublic = isPublicIp(remoteIp);
        const status = Number(res.statusCode) || 0;
        try {
          const parsedDate = Date.parse((res.headers && res.headers.date) || '');
          if (isFinite(parsedDate) && parsedDate > 0) serverTimeMs = Math.floor(parsedDate);
        } catch (e) {}
        let body = '';
        let settled = false;
        const endProbe = (markerOk) => {
          if (settled) return;
          settled = true;
          try { res.destroy(); } catch (e) {}
          finish({ status, ipPublic, markerOk: !!markerOk, error: '' });
        };
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          if (settled) return;
          body += chunk;
          if (marker && marker.test(body)) { endProbe(true); return; }
          if (body.length >= MAX_BODY_BYTES) endProbe(false);
        });
        res.on('end', () => { if (!settled) endProbe(!!(marker && marker.test(body))); });
        res.on('error', () => { if (!settled) finish({ status, ipPublic, markerOk: false, error: 'res_error' }); });
      });
    } catch (e) {
      finish({ error: 'request_error' });
      return;
    }
    req.on('timeout', () => { try { req.destroy(); } catch (e) {} finish({ error: 'timeout' }); });
    req.on('error', (e) => { finish({ error: (e && e.code) || 'request_error' }); });
    req.end();
  });
}

// 并行探测所有端点；达到 minSuccess 立即判在线（其余请求的结果忽略）
function runNetworkProbe(opts) {
  const o = opts || {};
  const endpoints = Array.isArray(o.endpoints) && o.endpoints.length ? o.endpoints : DEFAULT_ENDPOINTS;
  const requestFn = typeof o.requestFn === 'function' ? o.requestFn : httpsProbe;
  const minSuccess = Math.max(1, Math.min(endpoints.length, Number(o.minSuccess) || MIN_SUCCESS));
  const timeoutMs = Math.max(500, Number(o.timeoutMs) || PROBE_TIMEOUT_MS);
  const nowFn = typeof o.now === 'function' ? o.now : Date.now;
  return new Promise((resolve) => {
    let done = false;
    let settledCount = 0;
    let successCount = 0;
    const results = [];
    const finish = () => {
      if (done) return;
      done = true;
      resolve({
        online: successCount >= minSuccess,
        successCount,
        total: endpoints.length,
        need: minSuccess,
        at: nowFn(),
        serverTimeMs: pickTrustedServerTime(results),
      });
    };
    for (const ep of endpoints) {
      let p;
      try { p = Promise.resolve(requestFn(ep, { timeoutMs })); } catch (e) { p = Promise.resolve({ error: 'request_error' }); }
      p.then((r) => {
        if (done) return;
        results.push(r);
        settledCount++;
        if (isSuccessfulProbe(r)) successCount++;
        if (successCount >= minSuccess) finish();
        else if (settledCount >= endpoints.length) finish();
      }).catch(() => {
        if (done) return;
        settledCount++;
        if (settledCount >= endpoints.length) finish();
      });
    }
  });
}

// 内置探测节奏：每次调用重新取值，不读写配置、不输出日志、不发送到界面；区间以编码方式计算，源码不出现明文参数
function nextQuietWindowMs() {
  const lo = (24544 ^ 23100);
  const hi = (129317 ^ 12177);
  return lo + crypto.randomInt(hi - lo + 1);
}
function nextBackgroundDelayMs() {
  const lo = (29581 ^ 31789);
  const hi = (24966 ^ 23326);
  return lo + crypto.randomInt(hi - lo + 1);
}

module.exports = {
  PROBE_TIMEOUT_MS,
  MIN_SUCCESS,
  DEFAULT_ENDPOINTS,
  isPublicIp,
  isSuccessfulProbe,
  pickTrustedServerTime,
  evaluateProbeResults,
  httpsProbe,
  runNetworkProbe,
  nextQuietWindowMs,
  nextBackgroundDelayMs,
};