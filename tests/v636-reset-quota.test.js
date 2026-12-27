const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const merit = require('../src/lib/merit');
const deviceLedger = require('../src/lib/device-ledger');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.101 版本号、更新日志与界面版本徽标统一', () => {
  assert.equal(JSON.parse(readText('package.json')).version, '6.0.101');
  assert.equal(JSON.parse(readText('package-lock.json')).version, '6.0.101');
  assert.equal(JSON.parse(readText('version.json')).version, '6.0.101');
  assert.ok(readText('src/index.html').includes('当前版本：V6.0.101'));
  const cl = readText('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.3'));
  assert.ok(!cl.includes('V6.0.41'));
  assert.ok(!cl.includes('V6.0.40'));
  assert.ok(cl.includes('V6.0.3\n'));
  assert.ok(!cl.includes('V6.0.4\n'));
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});

test('V6.0.56 彻底移除设置与恢复功能（界面、IPC、逻辑、文案）', () => {
  const main = readText('src/main.js');
  const html = readText('src/index.html');
  const renderer = readText('src/renderer.js');
  const preload = readText('src/preload.js');
  const i18n = readText('src/i18n.js');
  const css = readText('src/style.css');
  assert.ok(!main.includes("'reset-settings'"));
  assert.ok(!main.includes("'factory-reset'"));
  assert.ok(!main.includes('meritResetCarryover'));
  assert.ok(!html.includes('settingsResetPanel'));
  assert.ok(!html.includes('设置与恢复'));
  assert.ok(!renderer.includes('initSettingsReset'));
  assert.ok(!renderer.includes('resetSettings'));
  assert.ok(!renderer.includes('factoryReset'));
  assert.ok(!preload.includes('reset-settings'));
  assert.ok(!preload.includes('factory-reset'));
  for (const k of ['mana.resetTitle', 'mana.resetSettings', 'mana.factoryReset', 'mana.factoryWarning', 'mana.resetHint']) {
    assert.ok(!i18n.includes(k), 'i18n 不应保留：' + k);
  }
  assert.ok(!css.includes('settings-reset'));
});

test('V6.0.56 改键标题栏新增一键恢复默认改键方案（IPC + 四语言）', () => {
  const main = readText('src/main.js');
  const html = readText('src/index.html');
  const renderer = readText('src/renderer.js');
  const preload = readText('src/preload.js');
  const i18n = readText('src/i18n.js');
  assert.ok(main.includes("ipcMain.handle('reset-keybind-schemes'"));
  assert.ok(main.includes('defaultKeybindGroups()'));
  assert.ok(preload.includes('resetKeybindSchemes'));
  assert.ok(renderer.includes("api.resetKeybindSchemes()"));
  assert.ok(renderer.includes('keybindResetAllBtn'));
  const headIdx = html.indexOf('id="keybind-panel-head"');
  const btnIdx = html.indexOf('id="keybindResetAllBtn"');
  const tutIdx = html.indexOf('keybind-tutorial-entry', btnIdx);
  assert.ok(headIdx > 0 || html.includes('class="panel-title keybind-panel-head"'));
  assert.ok(btnIdx > 0 && tutIdx > btnIdx, '一键恢复按钮应在标题与教程入口之间');
  assert.ok(html.includes('data-i18n="keybind.resetAll"'));
  assert.ok(i18n.includes("'keybind.resetAll': '一键恢复默认改键方案'"));
  assert.ok(i18n.includes("'keybind.resetAll': '一鍵恢復預設改鍵方案'"));
  assert.ok(i18n.includes("'keybind.resetAll': 'Restore default keybind schemes'"));
  assert.ok(i18n.includes("'keybind.resetAll': 'Восстановить схемы клавиш по умолчанию'"));
});

test('V6.0.36 设备账本合并不会降低已有当天已用与已扣记录', () => {
  const now = Date.parse('2026-12-21T12:00:00+08:00');
  const state = merit.createDefaultMeritState(now);
  state.todayKey = '2026-12-21';
  state.todayUsageMs = 1000;
  state.todayUsageCharged = 0;
  const shared = {
    todayKey: '2026-12-21',
    todayUsageMs: merit.DAILY_USAGE_CAP_MS,
    todayUsageCharged: 3,
    todayUsageLog: [],
    usageHistory: [],
  };
  assert.equal(deviceLedger.mergeSharedIntoMerit(state, shared, now), true);
  assert.equal(state.todayUsageMs, merit.DAILY_USAGE_CAP_MS);
  assert.equal(state.todayUsageCharged, 3);
});

