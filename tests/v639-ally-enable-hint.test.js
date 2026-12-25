const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.56 未开启队友大招时点击截图隐藏选项会提示并阻止勾选', () => {
  const renderer = read('src/renderer.js');
  assert.ok(renderer.includes("if (!(allyCurrent.config && allyCurrent.config.enabled === true)) {"));
  assert.ok(renderer.includes("window.__t('ally.needEnableFirst')"));
  assert.ok(renderer.includes('shotChk.disabled = false;'));
  assert.ok(!renderer.includes('shotChk.disabled = dis || shotHard;'));
  const i = renderer.indexOf("if (!(allyCurrent.config && allyCurrent.config.enabled === true)) {");
  const j = renderer.indexOf("if (allyUiBusy) return;", i);
  assert.ok(i > 0 && j > i, '提示判断必须位于截图开关处理之前');
});

test('V6.0.56 提示文案四语言同步', () => {
  const i18n = read('src/i18n.js');
  assert.ok(i18n.includes("'ally.needEnableFirst': '请先开启队友大招功能'"));
  assert.ok(i18n.includes("'ally.needEnableFirst': '請先開啟隊友大招功能'"));
  assert.ok(i18n.includes("'ally.needEnableFirst': 'Please enable Ally Ultimate first'"));
  assert.ok(i18n.includes("'ally.needEnableFirst': 'Сначала включите функцию «Ульты союзников»'"));
});

test('V6.0.56 版本号与更新日志正确', () => {
  assert.equal(JSON.parse(read('version.json')).version, '6.0.93');
  assert.ok(read('src/index.html').includes('V6.0.93'));
  assert.ok(read('src/assets/CHANGELOG.txt').includes('V6.0.93（当前版本）'));
});

