const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.33 浅色模式下小键盘键名按钮使用深色文字并带 !important 覆盖', () => {
  const css = readText('src/style.css');
  const baseIdx = css.indexOf('.numpad-copy {');
  assert.ok(baseIdx > -1);
  const baseBlock = css.slice(baseIdx, css.indexOf('}', baseIdx) + 1);
  assert.ok(baseBlock.includes('color: #ffd9b8 !important;'));

  const lightBlock = [
    'html[data-theme="light"] .numpad-copy {',
    '  color: #5e3210 !important; background: #fff7ea !important; border-color: #d9b98f !important;',
    '}',
  ].join('\n');
  const lightIdx = css.indexOf(lightBlock);
  assert.ok(lightIdx > baseIdx, '浅色覆盖规则必须位于基础规则之后');

  assert.ok(css.includes([
    'html[data-theme="light"] .numpad-copy:hover {',
    '  color: #7a2b04 !important; background: #ffe9c9 !important; border-color: #b3460a !important;',
    '}',
  ].join('\n')));

  assert.ok(css.includes('html[data-theme="light"][data-skin] .numpad-copy {'));
  assert.ok(css.includes('color: var(--skin-ink, #5e3210) !important;'));
  assert.ok(css.includes('color: var(--skin-deep, #7a2b04) !important;'));
});

test('V6.0.33 小键盘键名按钮与版本更新日志保持一致', () => {
  const html = readText('src/index.html');
  for (const key of ['Num7', 'Num8', 'Num4', 'Num5', 'Num1', 'Num2']) {
    assert.ok(html.includes(`data-copy="${key}"`), key + ' 复制按钮应存在');
  }
  const changelog = readText('src/assets/CHANGELOG.txt');
  assert.ok(changelog.includes('V6.0.93（当前版本）'));
  assert.ok(!changelog.includes('V6.0.32'));
  assert.equal(JSON.parse(readText('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(readText('version.json')).version, '6.0.93');
});

