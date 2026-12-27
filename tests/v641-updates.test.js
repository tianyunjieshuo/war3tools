const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.41 软件启动后 5 秒内队友大招页签显示正在连接中且不可点击', () => {
  const js = read('src/renderer.js');
  assert.ok(js.includes('const ALLY_TAB_STARTUP_LOCK_MS = 5000;'));
  assert.ok(js.includes('const ALLY_TAB_STARTUP_UNLOCK_AT = Date.now() + ALLY_TAB_STARTUP_LOCK_MS;'));
  assert.ok(js.includes('function isAllyTabStartupLocked() { return Date.now() < ALLY_TAB_STARTUP_UNLOCK_AT; }'));
  assert.ok(js.includes("btn.dataset.i18n = 'tab.connecting';"));
  assert.ok(js.includes("btn.textContent = window.__t ? window.__t('tab.connecting') : '正在连接中';"));
  assert.ok(js.includes('btn.disabled = true;'));
  assert.ok(js.includes('btn.classList.add(\'startup-connecting\');'));
  assert.ok(js.includes("if (tab === 'allyult' && isAllyTabStartupLocked()) {"));
  assert.ok(js.includes('initAllyTabStartupGate();'));
  assert.ok(js.includes('setTimeout(() => { allyTabStartupTimer = null; syncAllyTabStartupGate(); }, wait);'));
  const iLock = js.indexOf("if (tab === 'allyult' && isAllyTabStartupLocked())");
  const iNet = js.indexOf("let online = false;", iLock);
  assert.ok(iLock > 0 && iNet > iLock, '启动 5 秒锁应位于联网检测之前');
  assert.ok(read('src/style.css').includes('.tab-btn.startup-connecting'));
});

test('V6.0.41 正在连接中四语言同步', () => {
  const i18n = read('src/i18n.js');
  assert.ok(i18n.includes("'tab.connecting': '正在连接中'"));
  assert.ok(i18n.includes("'tab.connecting': '正在連線中'"));
  assert.ok(i18n.includes("'tab.connecting': 'Connecting...'"));
  assert.ok(i18n.includes("'tab.connecting': 'Подключение...'"));
});

test('V6.0.101 更新日志只保留当前与早期版本', () => {
  const lines = read('src/assets/CHANGELOG.txt').split(/\r?\n/).map((l) => l.trim());
  for (let n = 4; n <= 39; n++) {
    assert.equal(lines.includes('V6.0.' + n), false, '更新日志不应保留 V6.0.' + n);
  }
  assert.ok(lines.includes('V6.0.3'));
  assert.equal(lines.includes('V6.0.41'), false);
  assert.equal(lines.includes('V6.0.40'), false);
  for (const old of ['V6.0.3', 'V6.0.2']) assert.ok(lines.includes(old), '应保留 ' + old);
  assert.ok(!/\b6\.0\.(?!2\b|3\b)\d+\b/.test(read('src/assets/CHANGELOG.txt')), '其余版本必须归档');
  const cl = read('src/assets/CHANGELOG.txt');
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});

test('V6.0.41 自动进入创建游戏先置顶并激活魔兽窗口再发送快捷键', () => {
  const mod = require('../src/lib/war3-auto-menu');
  assert.equal(mod.VK_L, 0x4C);
  assert.equal(mod.VK_C, 0x43);
  const script = mod.buildAutoMenuScript();
  assert.ok(script.includes('SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter'));
  assert.ok(script.includes('new IntPtr(-1)'));
  assert.ok(script.includes('AttachThreadInput'));
  assert.ok(script.includes('GetForegroundWindow'));
  assert.ok(script.includes('MakeTopmostForeground'));
  assert.ok(script.includes('KeepTopmost'));
  assert.ok(script.includes('ClearTopmost'));
  assert.ok(script.includes('Send-Key 76'));
  assert.ok(script.includes('Send-Key 67'));
  assert.ok(script.includes('Start-Sleep -Milliseconds 4500'));
  const iL = script.indexOf('Send-Key 76');
  const iC = script.indexOf('Send-Key 67');
  assert.ok(iL > 0 && iC > iL, '应先按局域网(L)再按创建游戏(C)');
  assert.ok((script.match(/Focus-Target \| Out-Null/g) || []).length >= 2, '发送两个快捷键前都要重新激活魔兽窗口');
  assert.ok(script.indexOf('MakeTopmostForeground($target)') < iL);
});

test('V6.0.41 两个隐藏按钮运行时移入兑换中心与功勋码规则卡片底部', () => {
  const js = read('src/renderer.js');
  const start = js.indexOf('function renderMerit(m)');
  const end = js.indexOf('function renderMeritShop(m)', start);
  const fn = js.slice(start, end);
  const cardPos = fn.indexOf('兑换中心与功勋码');
  const slotPos = fn.indexOf('id="meritSecretActions"');
  const movePos = fn.indexOf('secretSlot.appendChild(expBtn)');
  const moveImp = fn.indexOf('secretSlot.appendChild(impBtn)');
  assert.ok(cardPos > 0 && slotPos > cardPos, '规则卡片底部需要预留按钮容器');
  assert.ok(movePos > slotPos && moveImp > movePos, '导出与导入按钮需运行时移入该容器');
  const css = read('src/style.css');
  assert.ok(css.includes('.ally-merit-actions #meritExportBtn, .ally-merit-actions #meritImportBtn { display: none !important; }'));
  assert.ok(css.includes('.merit-ach-secret-actions'));
  const html = read('src/index.html');
  assert.ok(html.includes('id="meritExportBtn" type="button">********</button>'));
  assert.ok(html.includes('id="meritImportBtn" type="button">********</button>'));
});

