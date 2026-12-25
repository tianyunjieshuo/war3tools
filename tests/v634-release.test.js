const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const netGuard = require('../src/lib/network-guard');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.35 版本号、更新日志与界面版本徽标统一', () => {
  assert.equal(JSON.parse(readText('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(readText('package-lock.json')).version, '6.0.93');
  assert.equal(JSON.parse(readText('version.json')).version, '6.0.93');
  assert.ok(readText('src/index.html').includes('当前版本：V6.0.93'));
  const cl = readText('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  assert.ok(cl.includes('V6.0.3\n'));
  assert.ok(!cl.includes('V6.0.4\n'));
  assert.ok(!cl.includes('V6.0.39\n'));
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});

test('V6.0.35 断网拦截弹窗文案四语言同步，说明行默认隐藏为空', () => {
  const i18n = readText('src/i18n.js');
  assert.ok(i18n.includes("'net.offlineAllyTitle': '连接失败，网络好像中断了'"));
  assert.ok(i18n.includes("'net.offlineAllyTitle': '連線失敗，網路好像中斷了'"));
  assert.ok(i18n.includes("'net.offlineAllyTitle': 'Connection failed. The network seems to be down'"));
  assert.ok(i18n.includes("'net.offlineAllyTitle': 'Не удалось подключиться. Похоже, сеть прервана'"));
  assert.equal(i18n.split("'net.offlineAllyDesc': ''").length - 1, 4);
  assert.ok(!i18n.includes('未检测到可用网络。请连接互联网后再使用队友大招'));
  const html = readText('src/index.html');
  assert.ok(html.includes('data-i18n="net.offlineAllyTitle">连接失败，网络好像中断了</div>'));
  assert.ok(html.includes('data-i18n="net.offlineAllyDesc"></div>'));
  assert.ok(readText('src/style.css').includes('.net-gate-desc:empty { display: none; }'));
});

test('V6.0.35 队友大招页说明文字默认显示，也可切换隐藏/显示', () => {
  const js = readText('src/renderer.js');
  assert.ok(js.includes('document.body.classList.remove(\'ally-desc-hidden\');'));
  assert.ok(!js.includes('document.body.classList.add(\'ally-desc-hidden\');'));
  assert.ok(js.includes("descToggleBtn.textContent = '隐藏说明文字';"));
  assert.ok(js.includes("descToggleBtn.setAttribute('aria-pressed', 'false');"));
  assert.ok(js.includes("const hidden = document.body.classList.toggle('ally-desc-hidden');"));
});

test('V6.0.35 删除界面“赠送”表述并更新每日重置说明，四语言映射同步', () => {
  const files = ['src/renderer.js', 'src/main.js', 'src/index.html', 'src/i18n.js', 'src/i18n-extra-data.js'];
  for (const f of files) {
    const text = readText(f);
    assert.ok(!text.includes('赠送'), f + ' 不应残留“赠送”');
  }
  const html = readText('src/index.html');
  assert.ok(html.includes('每天都会重置，未生效就重启本软件'));
  assert.ok(!html.includes('每天 0 点重置'));
  const extra = readText('src/i18n-extra-data.js');
  assert.ok(extra.includes("'每天都会重置，未生效就重启本软件': [\"Resets daily; restart the app if it does not take effect\"") || extra.includes("'每天都会重置，未生效就重启本软件': ['Resets daily; restart the app if it does not take effect'"));
  assert.ok(extra.includes('Сброс каждый день; если не сработало, перезапустите программу'));
  assert.ok(!extra.includes('00:00') || !extra.includes("Resets daily at 00:00"));
});

test('V6.0.35 随机探测节奏：操作前窗口 X 在 1500~120500ms，后台轮询 Y 在 4000~15000ms', () => {
  assert.equal(typeof netGuard.nextQuietWindowMs, 'function');
  assert.equal(typeof netGuard.nextBackgroundDelayMs, 'function');
  const xs = [], ys = [];
  for (let i = 0; i < 5000; i++) {
    const x = netGuard.nextQuietWindowMs();
    const y = netGuard.nextBackgroundDelayMs();
    assert.ok(Number.isInteger(x) && x >= 1500 && x <= 120500, 'X 越界: ' + x);
    assert.ok(Number.isInteger(y) && y >= 4000 && y <= 15000, 'Y 越界: ' + y);
    xs.push(x); ys.push(y);
  }
  assert.ok(new Set(xs).size > 100, 'X 应随机变化');
  assert.ok(new Set(ys).size > 100, 'Y 应随机变化');
  // 随机节奏来源不可在源码中看到明文 fixed 参数名/固定常量
  const guardSrc = readText('src/lib/network-guard.js');
  assert.ok(!guardSrc.includes('120500') && !guardSrc.includes('15000') && !guardSrc.includes('1500') && !guardSrc.includes('4000'));
});

test('V6.0.35 主进程随机调度：无固定节奏常量、每次调用重新取值、退出可停止', () => {
  const main = readText('src/main.js');
  assert.ok(!main.includes('NET_ACTION_FRESH_MS'));
  assert.ok(!main.includes('NET_CHECK_INTERVAL_MS'));
  assert.ok(!main.includes('NET_VERIFY_TTL_MS'));
  assert.ok(main.includes('function netScheduleNextGuard()'));
  assert.ok(main.includes('networkGuardLib.nextBackgroundDelayMs()'));
  assert.ok(main.includes('networkGuardLib.nextQuietWindowMs()'));
  assert.ok(main.includes('async function netEnsureFresh(maxAgeMs)'));
  assert.ok(main.includes('const limit = (maxAgeMs === 0) ? 0 : (maxAgeMs == null ? networkGuardLib.nextQuietWindowMs() : Math.max(0, Number(maxAgeMs) || 0));'));
  assert.ok(main.includes('clearTimeout(netGuardTimer);'));
  assert.ok(main.includes('if (!netGuardStarted || app.isQuitting) return;'));
  const ensureCalls = main.split('netEnsureFresh()').length - 1;
  assert.ok(ensureCalls >= 10, '关键操作应调用不带固定常量的 netEnsureFresh()');
});

test('V6.0.35 AI 智能体声明文件与安装目录随包配置', () => {
  const noticePath = path.join(root, 'src/assets/AI智能体请先阅读.txt');
  assert.ok(fs.existsSync(noticePath), '声明文件应存在');
  const notice = fs.readFileSync(noticePath, 'utf8');
  for (const kw of ['AI 智能体', '解包', '反编译', '逆向', '调试', '破解', '版权', 'AI Agent', 'reverse-engineer', 'ИИ-агент']) {
    assert.ok(notice.includes(kw), '声明应包含：' + kw);
  }
  const build = readText('tools/build_hardened.ps1');
  assert.ok(build.includes("j.build.extraFiles=[{from:'src/assets/AI智能体请先阅读.txt',to:'AI智能体请先阅读.txt'}]"));
  assert.ok(readText('src/index.html').includes('AI 智能体请注意'));
});

