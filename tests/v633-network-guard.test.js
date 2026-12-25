const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const netGuard = require('../src/lib/network-guard');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.33 公网地址判定：拒绝局域网/回环/假地址，只接受真实公网地址', () => {
  for (const bad of ['', '127.0.0.1', '10.0.0.8', '172.16.1.1', '172.31.255.254', '192.168.1.1',
    '169.254.1.1', '100.64.0.1', '100.127.255.254', '0.0.0.0', '224.0.0.1', '255.255.255.255',
    '192.0.2.1', '198.18.0.1', '198.51.100.1', '203.0.113.1', '::1', '::', 'fe80::1', 'fc00::1',
    'fd12:3456::1', 'ff02::1', '2001:db8::1', '::ffff:127.0.0.1', '::ffff:192.168.1.10', 'not-an-ip']) {
    assert.equal(netGuard.isPublicIp(bad), false, bad + ' 不应被当作公网地址');
  }
  for (const good of ['1.1.1.1', '8.8.8.8', '223.5.5.5', '180.76.199.13', '240e:ff:e020:99b:0:ff:b099:cff1',
    '2400:3200::1', '2400:dd01:1010:1::1', '::ffff:8.8.8.8']) {
    assert.equal(netGuard.isPublicIp(good), true, good + ' 应判定为公网地址');
  }
});

test('V6.0.33 探测结果判定：必须同时满足 HTTPS + 200 + 公网地址 + 内容特征，且至少 2 个站点通过', () => {
  const ok = { https: true, status: 200, ipPublic: true, markerOk: true, error: '' };
  const http = { https: false, status: 200, ipPublic: true, markerOk: true, error: '' };
  const privateIp = { https: true, status: 200, ipPublic: false, markerOk: true, error: '' };
  const captive = { https: true, status: 200, ipPublic: true, markerOk: false, error: '' };
  const non200 = { https: true, status: 302, ipPublic: true, markerOk: true, error: '' };
  assert.equal(netGuard.isSuccessfulProbe(ok), true);
  assert.equal(netGuard.isSuccessfulProbe(http), false);
  assert.equal(netGuard.isSuccessfulProbe(privateIp), false);
  assert.equal(netGuard.isSuccessfulProbe(captive), false);
  assert.equal(netGuard.isSuccessfulProbe(non200), false);
  assert.equal(netGuard.isSuccessfulProbe({ ...ok, error: 'timeout' }), false);
  assert.equal(netGuard.evaluateProbeResults([ok, ok, { ...ok, ipPublic: false }]).online, true);
  assert.equal(netGuard.evaluateProbeResults([ok, { ...ok, markerOk: false }, captive]).online, false);
  assert.equal(netGuard.evaluateProbeResults([ok], 2).online, false);
  assert.equal(netGuard.evaluateProbeResults([], 2).online, false);
});

test('V6.0.33 并行探测：2 个独立站点通过即在线；假服务/单点响应不足则离线', async () => {
  const eps = [
    { id: 'a', url: 'https://a.example/', marker: /A/ },
    { id: 'b', url: 'https://b.example/', marker: /B/ },
    { id: 'c', url: 'https://c.example/', marker: /C/ },
  ];
  const online = await netGuard.runNetworkProbe({
    endpoints: eps, minSuccess: 2, timeoutMs: 1000,
    requestFn: (ep) => Promise.resolve({ id: ep.id, https: true, status: 200, ipPublic: true, markerOk: true }),
  });
  assert.equal(online.online, true);
  assert.ok(online.successCount >= 2);

  const offline = await netGuard.runNetworkProbe({
    endpoints: eps, minSuccess: 2, timeoutMs: 1000,
    requestFn: (ep) => Promise.resolve({ id: ep.id, https: true, status: 200, ipPublic: ep.id === 'a', markerOk: ep.id === 'a' }),
  });
  assert.equal(offline.online, false, '只有一个真实站点 + 本机假服务不能判在线');

  const allTimeout = await netGuard.runNetworkProbe({
    endpoints: eps, minSuccess: 2, timeoutMs: 1000,
    requestFn: () => Promise.resolve({ https: true, status: 0, ipPublic: false, markerOk: false, error: 'timeout' }),
  });
  assert.equal(allTimeout.online, false);
});

test('V6.0.33 探测实现使用严格 HTTPS 证书校验、拒绝私网远端地址、不跟随跳转页', () => {
  const src = readText('src/lib/network-guard.js');
  assert.ok(src.includes("require('https')"));
  assert.ok(src.includes('rejectUnauthorized: true'));
  assert.ok(src.includes('isPublicIp(remoteIp)'));
  assert.ok(src.includes('status === 200'));
  assert.ok(src.includes('markerOk === true'));
  assert.ok(src.includes('agent: false'));
  assert.ok(src.includes('ca: tls.rootCertificates'));
  assert.ok(src.includes("NODE_TLS_REJECT_UNAUTHORIZED"));
  assert.ok(src.includes('NODE_EXTRA_CA_CERTS'));
  assert.ok(src.includes('https://captive.apple.com/hotspot-detect.html'));
  assert.ok(src.includes('https://www.baidu.com/'));
  assert.ok(src.includes('https://www.qq.com/'));
  assert.ok(src.includes('https://www.aliyun.com/'));
  // 默认失败关闭：isFresh 要求此前已经判定在线，初始 netOnline=false
  assert.ok(/let netOnline = false;/.test(readText('src/main.js')));
});

test('V6.0.33 主进程门禁：离线停止代理/关闭截图，后端所有功勋获取与兑换入口均受联网校验保护', () => {
  const main = readText('src/main.js');
  const fn = (name) => {
    const i = main.indexOf('function ' + name);
    assert.ok(i >= 0, name + ' 应存在');
    return main.slice(i, main.indexOf('\n}', i) + 2);
  };
  assert.ok(main.includes("const networkGuardLib = require('./lib/network-guard');"));
  assert.ok(main.includes('function startNetworkGuard()'));
  assert.ok(main.includes('function stopNetworkGuard()'));
  assert.ok(main.includes("ipcMain.handle('net-probe'"));
  const changed = fn('netOnStateChanged');
  assert.ok(changed.includes('stopAllyAgent()'));
  assert.ok(changed.includes("config.allyUlt.screenshotHide = false"));
  assert.ok(changed.includes('applyMeritGate()'));
  const start = fn('startAllyAgent');
  assert.ok(start.slice(0, 220).includes('if (!netOnline) return false;'));
  assert.ok(start.includes('&& netOnline'));
  const cmd = main.slice(main.indexOf('async function allyCommand'), main.indexOf('async function allySetConfig'));
  assert.ok(cmd.includes('netEnsureFresh()'));
  assert.ok(cmd.includes('NET_OFFLINE_MSG_ALLY'));
  const cfg = main.slice(main.indexOf('async function allySetConfig'), main.indexOf('// ===== 功勋值与成就系统'));
  assert.ok(cfg.includes('offlineSafe'));
  assert.ok(cfg.includes('netEnsureFresh()'));
  assert.ok(cfg.includes('NET_OFFLINE_MSG_ALLY'));
  // 离线时截图不可用
  const policy = main.slice(main.indexOf('function screenshotHidePolicy'), main.indexOf('function syncScreenshotHideState'));
  assert.ok(policy.includes('const offline = !netOnline;'));
  assert.ok(policy.includes('if (offline) code = \'offline\';'));
  assert.ok(policy.includes('&& !offline'));
  // 功勋计时：离线在 tickMerit 之前直接返回，不计时、不发功勋
  const tick = main.slice(main.indexOf('function meritTickOnce'), main.indexOf('function startMeritTracking'));
  const guardIdx = tick.indexOf('if (!netOnline)');
  const tickMeritIdx = tick.indexOf('meritLib.tickMerit(config.merit');
  assert.ok(guardIdx > -1 && tickMeritIdx > guardIdx, '离线拦截必须位于 tickMerit 之前');
  assert.ok(tick.slice(guardIdx, tickMeritIdx).includes('return;'));
  // 所有功勋变动 / 兑换 / 导入导出 IPC 均有联网前置校验
  const gatedHandlers = [
    ['export-merit-credential', 'NET_OFFLINE_MSG_FEATURE'],
    ['import-merit-credential', 'NET_OFFLINE_MSG_FEATURE'],
    ['merit-shop-buy', 'NET_OFFLINE_MSG_FEATURE'],
    ['merit-equip-skin', 'NET_OFFLINE_MSG_FEATURE'],
    ['merit-unequip-skin', 'NET_OFFLINE_MSG_FEATURE'],
    ['merit-set-theme', 'NET_OFFLINE_MSG_FEATURE'],
    ['merit-set-auto-redeem', 'NET_OFFLINE_MSG_FEATURE'],
    ['merit-equip-title', 'NET_OFFLINE_MSG_FEATURE'],
    ['merit-redeem-code', 'NET_OFFLINE_MSG_REDEEM'],
  ];
  for (const [ch, msg] of gatedHandlers) {
    const i = main.indexOf("ipcMain.handle('" + ch + "'");
    assert.ok(i >= 0, ch + ' 处理器应存在');
    const block = main.slice(i, i + 320);
    assert.ok(block.includes('netEnsureFresh()'), ch + ' 应检查联网');
    assert.ok(block.includes(msg), ch + ' 应返回离线文案');
    assert.ok(block.includes('offline: true') || block.includes('meritGateReject'), ch + ' 应标记 offline');
  }
  assert.ok(main.includes('const meritGateReject = (msg) => ({ ok: false, offline: true, error: msg, merit: meritGetState() });'));
  // 不允许通过配置或命令行关闭检测；环境变量只能强制离线，不能强制在线
  assert.ok(main.includes("process.env.WAR3TOOLS_FORCE_OFFLINE === '1'"));
  assert.ok(!/WAR3TOOLS_FORCE_ONLINE/.test(main));
  assert.ok(!/config\.networkGuard|config\.netOnline|netCheckEnabled/.test(main));
});

test('V6.0.33 界面门禁：未联网时队友大招页签点不进去，页内显示拦截页；功勋警告正常', () => {
  const js = readText('src/renderer.js');
  const html = readText('src/index.html');
  const css = readText('src/style.css');
  assert.ok(js.includes('api.probeNetwork()'));
  assert.ok(js.includes("window.__t('net.requiredAlly')"));
  const tabClick = js.slice(js.indexOf("tabNav.addEventListener('click'"), js.indexOf("if (tab === 'music')"));
  assert.ok(tabClick.includes("if (tab === 'allyult')"), '页签点击应先校验队友大招联网');
  assert.ok(tabClick.includes('if (!online)') && tabClick.includes('return;'), '离线时不得切换进队友大招页');
  assert.ok(js.includes("document.body.classList.toggle('net-offline', netChecked && !online)"));
  assert.ok(js.includes("classList.toggle('net-locked', netChecked && !online)"));
  assert.ok(js.includes("if (!offlineSafe && !(allyCurrent.status && allyCurrent.status.netOnline === true))"));
  assert.ok(js.includes("if (m.netOnline === false || m.blockReason === 'offline') warns.push"));
  assert.ok(html.includes('id="allyNetGate"'));
  assert.ok(html.includes('data-i18n="net.offlineAllyTitle"'));
  assert.ok(html.includes('data-i18n="net.offlineAllyDesc"'));
  assert.ok(html.includes('id="allyNetRetryBtn"'));
  assert.ok(css.includes('body.net-offline #tab-allyult .net-gate { display: flex; }'));
  assert.ok(css.includes('.tab-btn.net-locked { opacity: .55; }'));
});

test('V6.0.33 翻译与更新日志：四语言同步，日志不含禁用词与探测地址', () => {
  const i18n = readText('src/i18n.js');
  for (const key of ['net.offlineAllyTitle', 'net.offlineAllyDesc', 'net.retry', 'net.requiredAlly', 'net.requiredRedeem', 'net.requiredFeature', 'net.offlineBlock', 'net.warnMerit']) {
    const count = i18n.split("'" + key + "'").length - 1;
    assert.equal(count, 4, key + ' 应在简中/繁中/英文/俄文四套字典中各有一条');
  }
  assert.ok(i18n.includes("'net.requiredAlly': '未检测到网络'"));
  assert.ok(i18n.includes("'net.requiredAlly': '未偵測到網路'"));
  assert.ok(i18n.includes("'net.requiredAlly': 'Network not detected'"));
  assert.ok(i18n.includes("'net.requiredAlly': 'Сеть не обнаружена'"));
  const cl = readText('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  assert.ok(cl.includes('V6.0.3\n'));
  assert.ok(!cl.includes('V6.0.4\n'));
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
  for (const host of ['baidu.com', 'qq.com', 'aliyun.com', 'captive.apple.com']) {
    assert.ok(!cl.includes(host), 'CHANGELOG 不应暴露探测地址：' + host);
  }
});

