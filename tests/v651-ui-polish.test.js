const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const appearance = require('../src/lib/appearance');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.56 版本号、更新日志与禁用词统一', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.93');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.93'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏', '计费', '购买']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});

test('V6.0.56 血条优化标题与状态徽标合并，删除重复的“血条优化”文字', () => {
  const html = read('src/index.html');
  const css = read('src/style.css');
  const titleAt = html.indexOf('panel-title healthbar-title');
  assert.ok(titleAt > 0, '血条优化标题应带有 healthbar-title 类');
  const block = html.slice(titleAt, titleAt + 420);
  assert.ok(block.includes('data-i18n="healthbar.title"'));
  assert.ok(block.includes('id="healthbarStatus"'));
  assert.ok(block.indexOf('healthbar.title') < block.indexOf('healthbarStatus'), '状态徽标必须排在标题文字之后');
  assert.ok(!html.includes('data-i18n="healthbar.status"'), '重复的血条优化状态行文字应已删除');
  assert.ok(css.includes('.healthbar-title { display: flex; align-items: center;'));
  assert.ok(css.includes('.healthbar-title .status-dot'));
});

test('V6.0.56 主操作按钮统一为同一套橙金渐变与白字', () => {
  const css = read('src/style.css');
  assert.ok(css.includes('--action-bg: linear-gradient(90deg, #9c3b08 0%, #c95a0e 50%, #9c3b08 100%)'));
  assert.ok(css.includes('--action-border: #d07a2c'));
  assert.ok(css.includes('--action-text: #fff8ee'));
  assert.ok(css.includes('.btn-primary,\n.btn-danger,\n.btn.ai-launch-btn {'));
  assert.ok(css.includes('background: var(--action-bg);'));
  assert.ok(css.includes('color: var(--action-text);'));
  assert.ok(css.includes('border: 2px solid var(--action-border);'));
  assert.ok(!css.includes('#d43a1e'), '危险按钮旧红色渐变应已移除');
  assert.ok(!css.includes('.ai-launch-btn::before'), '启动魔兽按钮不应再有独立图标样式');
  assert.ok(!css.includes('padding: 15px 20px'), '启动魔兽按钮不应再有更大的独立尺寸');
  assert.ok(css.includes('html[data-theme="light"] .btn-primary,\nhtml[data-theme="light"] .btn-danger'));
  assert.ok(css.includes('html[data-theme="light"] .ai-launch-btn'));
  assert.ok(css.includes('html body .btn.btn-danger'));
  assert.ok(css.includes('html body .btn.ai-launch-btn'));
});

test('V6.0.56 默认外观改为石墨炭黑配鎏金橙，深色模式不再偏紫粉', () => {
  const sk = appearance.SKINS.find((s) => s.id === 'classic');
  assert.ok(sk);
  assert.equal(sk.free, true);
  assert.equal(sk.price, 0);
  assert.equal(sk.name, '经典·石墨鎏金');
  assert.ok(sk.desc.includes('石墨炭黑'));
  assert.equal(sk.accent, '#ff9a3d');
  assert.deepEqual(sk.colors, ['#1f2024', '#8a4a12', '#ffe3b8']);

  const css = read('src/style.css');
  assert.ok(css.includes('html[data-skin="classic"] { --bg: #18191c; --panel: rgba(31, 33, 37, 0.96); --border: #41454d; --text: #f2f3f5; --muted: #c4c9d1; --accent: #ff9a3d;'));
  assert.ok(css.includes('html[data-skin="classic"] body { background: linear-gradient(180deg, #1f2024 0%, #121316 100%); }'));
  assert.ok(css.includes('html[data-skin="classic"] .titlebar { background: linear-gradient(90deg, #26282d 0%, #1a1b1f 100%);'));
  const previewAt = css.indexOf('.skin-theme-classic .skin-preview');
  assert.ok(previewAt > 0);
  const preview = css.slice(previewAt, previewAt + 520);
  assert.ok(preview.includes('#1c1d21') && preview.includes('#26282d'));
  for (const oldColor of ['#ff8fbe', '#7a3354', '#1b0d14', '#2a101c', '#c04a7a', '#ffd3e4', '桃夭']) {
    assert.ok(!css.includes(oldColor), '样式表不应残留旧粉紫色：' + oldColor);
    assert.ok(!JSON.stringify(appearance.SKINS).includes(oldColor));
  }
});

