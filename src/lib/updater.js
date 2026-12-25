'use strict';
/**
 * 自动更新核心（V6.0.61）
 * - 同时查询 Gitee 与 GitHub 的最新发行版，取版本号更大的那个（两边发布节奏可能不同）
 * - 先直连，失败的源在用户填了代理时自动改用代理重试
 * - 优先下载单个 Setup*.exe 资产；只有分卷 .bin 的源改为打开下载页
 * 纯 Node 实现（http/https/tls），不依赖 Electron，方便单测。
 */
const http = require('http');
const https = require('https');
const tls = require('tls');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const REPO = 'tianyunjieshuo/war3tools';

const SOURCES = [
  {
    id: 'gitee',
    label: 'Gitee',
    api: 'https://gitee.com/api/v5/repos/' + REPO + '/releases/latest',
    listApi: 'https://gitee.com/api/v5/repos/' + REPO + '/releases?page=1&per_page=10&direction=desc',
    page: 'https://gitee.com/' + REPO + '/releases',
    needProxy: false,
  },
  {
    id: 'github',
    label: 'GitHub',
    api: 'https://api.github.com/repos/' + REPO + '/releases/latest',
    listApi: 'https://api.github.com/repos/' + REPO + '/releases?per_page=10',
    page: 'https://github.com/' + REPO + '/releases/latest',
    needProxy: true,
  },
];

function compareVersion(a, b) {
  const pa = String(a || '').replace(/^[vV]/, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '').replace(/^[vV]/, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}

/** 代理字符串归一化：支持 127.0.0.1:7897 / http://127.0.0.1:7897 / socks 不支持 */
function normalizeProxy(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  let v = s;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) v = 'http://' + v;
  let u;
  try { u = new URL(v); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const port = parseInt(u.port, 10) || (u.protocol === 'https:' ? 443 : 80);
  if (!u.hostname) return null;
  return { host: u.hostname, port, protocol: u.protocol };
}

function proxyLabel(p) {
  return p ? p.host + ':' + p.port : '';
}

/** 发起一次请求，返回 { statusCode, headers, stream }；https 走代理时用 CONNECT 隧道 */
function openStream(urlStr, proxy, extraHeaders, timeoutMs) {
  return new Promise((resolve, reject) => {
    let target;
    try { target = new URL(urlStr); } catch (e) { return reject(new Error('bad-url')); }
    const isHttps = target.protocol === 'https:';
    const headers = Object.assign(
      { 'User-Agent': 'war3tools-updater', Accept: 'application/json, */*' },
      extraHeaders || {}
    );
    const timeout = timeoutMs || 15000;
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('timeout'));
    }, timeout);

    const done = (err, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (err) reject(err); else resolve(val);
    };

    const onResponse = (res, req) => {
      done(null, { statusCode: res.statusCode, headers: res.headers, stream: res, req });
    };

    if (proxy && isHttps) {
      const port = target.port || 443;
      const creq = http.request({
        host: proxy.host,
        port: proxy.port,
        method: 'CONNECT',
        path: target.hostname + ':' + port,
        headers: { Host: target.hostname + ':' + port },
        timeout,
      });
      creq.on('connect', (res, socket) => {
        if (res.statusCode !== 200) {
          socket.destroy();
          return done(new Error('proxy-connect-' + res.statusCode));
        }
        const tlsSock = tls.connect({ socket, servername: target.hostname }, () => {
          /* 关键：必须用一个真正的 Agent 承载隧道 socket。
           * Node 22 下 agent:false + createConnection 的组合会被忽略，导致请求绕过代理直连。 */
          const tunnelAgent = new https.Agent({ keepAlive: false, maxSockets: 1 });
          tunnelAgent.createConnection = () => tlsSock;
          const req = https.request(
            {
              hostname: target.hostname,
              port,
              path: target.pathname + target.search,
              method: 'GET',
              headers,
              agent: tunnelAgent,
            },
            (r) => onResponse(r, req)
          );
          req.on('error', (e) => done(e));
          req.end();
        });
        tlsSock.on('error', (e) => done(e));
      });
      creq.on('error', (e) => done(e));
      creq.on('timeout', () => { creq.destroy(); done(new Error('timeout')); });
      creq.end();
      return;
    }

    if (proxy && !isHttps) {
      const req = http.request(
        {
          host: proxy.host,
          port: proxy.port,
          path: urlStr,
          method: 'GET',
          headers: Object.assign({ Host: target.host }, headers),
          timeout,
        },
        (r) => onResponse(r, req)
      );
      req.on('error', (e) => done(e));
      req.on('timeout', () => { req.destroy(); done(new Error('timeout')); });
      req.end();
      return;
    }

    const mod = isHttps ? https : http;
    const req = mod.request(
      {
        hostname: target.hostname,
        port: target.port || (isHttps ? 443 : 80),
        path: target.pathname + target.search,
        method: 'GET',
        headers,
        timeout,
      },
      (r) => onResponse(r, req)
    );
    req.on('error', (e) => done(e));
    req.on('timeout', () => { req.destroy(); done(new Error('timeout')); });
    req.end();
  });
}

function readAll(stream, limit) {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;
    stream.setEncoding('utf8');
    stream.on('data', (c) => {
      size += c.length;
      if (size > (limit || 2 * 1024 * 1024)) {
        stream.destroy();
        return reject(new Error('too-large'));
      }
      body += c;
    });
    stream.on('end', () => resolve(body));
    stream.on('error', reject);
  });
}

/** 取 JSON，自动跟随最多 3 次重定向 */
async function fetchJson(url, proxy, hops) {
  const hop = hops || 0;
  const r = await openStream(url, proxy, { Accept: 'application/json' }, 12000);
  if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) {
    r.stream.resume();
    if (hop >= 3) throw new Error('too-many-redirects');
    return fetchJson(new URL(r.headers.location, url).toString(), proxy, hop + 1);
  }
  if (r.statusCode !== 200) {
    r.stream.resume();
    throw new Error('http-' + r.statusCode);
  }
  const body = await readAll(r.stream);
  try { return JSON.parse(body); } catch (e) { throw new Error('bad-json'); }
}

/** 从发行版对象里挑出可自动安装的单个安装包（Setup*.exe） */
function pickInstaller(release) {
  const list = (release && release.assets) || [];
  for (const a of list) {
    const name = String(a.name || '');
    if (/\.exe$/i.test(name) && /setup|安装|工具箱/i.test(name)) {
      return { url: a.browser_download_url || a.download_url || '', name, size: Number(a.size) || 0 };
    }
  }
  for (const a of list) {
    const name = String(a.name || '');
    if (/\.exe$/i.test(name)) return { url: a.browser_download_url || a.download_url || '', name, size: Number(a.size) || 0 };
  }
  return null;
}

function hasSplitParts(release) {
  const list = (release && release.assets) || [];
  return list.some((a) => /\.bin$/i.test(String(a.name || '')));
}

function summarize(release, source) {
  const rel = release || {};
  return {
    source: source.id,
    sourceLabel: source.label,
    page: source.page,
    version: String(rel.tag_name || rel.name || '').replace(/^[vV]/, ''),
    notes: String(rel.body || '').slice(0, 4000),
    installer: pickInstaller(rel),
    split: hasSplitParts(rel),
    publishedAt: rel.created_at || rel.released_at || '',
  };
}

function releaseVersion(rel) {
  return String((rel && (rel.tag_name || rel.name)) || '').replace(/^[vV]/, '');
}

/**
 * 从发行版列表里取版本号最高的一个。
 * 说明：Gitee 的 /releases/latest 实际返回的是最早那条（6.0.1），不是最新，
 * 所以两个源都改成拉列表、按版本号自己比，避免被平台接口的排序坑到。
 */
function pickLatestRelease(list) {
  const usable = (Array.isArray(list) ? list : []).filter(
    (r) => r && !r.prerelease && !r.draft && releaseVersion(r)
  );
  if (!usable.length) throw new Error('no-release');
  usable.sort((a, b) => compareVersion(releaseVersion(b), releaseVersion(a)));
  return usable[0];
}

async function queryOne(source, proxy) {
  if (source.listApi) {
    let list = null;
    try {
      list = await fetchJson(source.listApi, proxy);
    } catch (e) {
      list = null;
    }
    if (Array.isArray(list) && list.length) {
      return summarize(pickLatestRelease(list), source);
    }
  }
  const rel = await fetchJson(source.api, proxy);
  return summarize(rel, source);
}

/**
 * 检查最新版本。
 * options: { proxy: '127.0.0.1:7897' | '', allowProxy: boolean }
 * 返回 { ok, current?, latest, notes, installer, page, sources: [...], needProxy, errors: [] }
 */
async function checkLatest(options) {
  const opts = options || {};
  const proxy = normalizeProxy(opts.proxy);
  const results = [];
  const errors = [];
  const tasks = SOURCES.map(async (src) => {
    try {
      const r = await queryOne(src, null);
      results.push(Object.assign(r, { via: 'direct' }));
    } catch (e) {
      errors.push({ source: src.id, via: 'direct', error: e.message });
    }
  });
  await Promise.all(tasks);

  const failed = SOURCES.filter((s) => !results.some((r) => r.source === s.id));
  if (proxy && failed.length) {
    await Promise.all(
      failed.map(async (src) => {
        try {
          const r = await queryOne(src, proxy);
          results.push(Object.assign(r, { via: 'proxy' }));
        } catch (e) {
          errors.push({ source: src.id, via: 'proxy', error: e.message });
        }
      })
    );
  }

  if (!results.length) {
    return {
      ok: false,
      latest: '',
      sources: [],
      errors,
      needProxy: !proxy,
      proxySet: !!proxy,
    };
  }

  results.sort((a, b) => compareVersion(b.version, a.version));
  const best = results[0];
  const withInstaller = results.find((r) => r.installer) || best;
  return {
    ok: true,
    latest: best.version,
    notes: best.notes,
    installer: withInstaller.installer || null,
    page: withInstaller.page,
    publishedAt: best.publishedAt,
    sources: results.map((r) => ({
      source: r.source,
      label: r.sourceLabel,
      version: r.version,
      via: r.via,
      hasInstaller: !!r.installer,
      split: r.split,
    })),
    errors,
    needProxy: false,
    proxySet: !!proxy,
  };
}

/** 下载文件到 dest，边下边回报进度；自动跟随重定向 */
function downloadFile(url, dest, options) {
  const opts = options || {};
  const proxy = normalizeProxy(opts.proxy);
  const onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : () => {};
  const timeout = opts.timeout || 90000;
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const go = (target, hop, redirectOnly) => {
      openStream(target, proxy, { Accept: '*/*' }, timeout)
        .then((r) => {
          if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) {
            r.stream.resume();
            if (hop >= 5) return reject(new Error('too-many-redirects'));
            return go(new URL(r.headers.location, target).toString(), hop + 1, false);
          }
          if (r.statusCode !== 200) {
            r.stream.resume();
            return reject(new Error('http-' + r.statusCode));
          }
          if (redirectOnly) {
            r.stream.resume();
            return resolve({ ok: true, statusCode: 200 });
          }
          const total = parseInt(r.headers['content-length'], 10) || 0;
          let got = 0;
          let last = 0;
          try { fs.mkdirSync(path.dirname(dest), { recursive: true }); } catch (e) {}
          const ws = fs.createWriteStream(dest);
          r.stream.on('data', (c) => {
            got += c.length;
            const now = Date.now();
            if (now - last > 200) {
              last = now;
              onProgress({ received: got, total, percent: total ? Math.min(100, Math.round((got * 100) / total)) : 0 });
            }
          });
          r.stream.pipe(ws);
          ws.on('finish', () => {
            onProgress({ received: got, total, percent: 100 });
            resolve({ ok: true, path: dest, bytes: got, ms: Date.now() - start });
          });
          ws.on('error', reject);
          r.stream.on('error', reject);
        })
        .catch(reject);
    };
    go(url, 0, opts.probeOnly === true);
  });
}

/**
 * 检测代理是否真的可用：走一次 CONNECT 隧道请求 github 的小文件。
 * 返回 { ok, ms, host, error }
 *   error 取值：bad-format（地址格式不对）/ timeout / proxy-connect-xxx / 网络错误消息
 */
function testProxy(raw) {
  const p = normalizeProxy(raw);
  if (!p) return Promise.resolve({ ok: false, host: '', error: 'bad-format' });
  const t0 = Date.now();
  const host = proxyLabel(p);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      resolve(Object.assign({ host, ms: Date.now() - t0 }, val));
    };
    openStream('https://github.com/robots.txt', p, null, 8000)
      .then((res) => {
        const ok = res && res.statusCode >= 200 && res.statusCode < 400;
        try { if (res.stream) res.stream.resume(); } catch (e) {}
        try { if (res.req) res.req.destroy(); } catch (e) {}
        finish(ok ? { ok: true } : { ok: false, error: 'http-' + (res && res.statusCode) });
      })
      .catch((e) => finish({ ok: false, error: (e && e.message) || 'fail' }));
  });
}

module.exports = {
  REPO,
  SOURCES,
  compareVersion,
  normalizeProxy,
  proxyLabel,
  testProxy,
  checkLatest,
  downloadFile,
  pickInstaller,
  hasSplitParts,
  pickLatestRelease,
  releaseVersion,
  _openStream: openStream,
};