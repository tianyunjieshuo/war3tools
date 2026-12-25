const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.29 启动画面升级为高清品牌启动页并受高对比保护', () => {
  const html = readText('src/index.html');
  const css = readText('src/style.css');
  assert.ok(html.includes('boot-logo-wrap'));
  assert.ok(html.includes('boot-name-badge'));
  assert.ok(html.includes('boot-progress-bar'));
  assert.ok(html.includes('boot-sub'));
  assert.ok(!html.includes('boot-spinner'));
  assert.ok(css.includes('.boot-logo-wrap'));
  assert.ok(css.includes('width: 110px; height: 110px;'));
  assert.ok(css.includes('boot-progress 1.15s'));
  assert.ok(css.includes('html body #bootSplash .boot-name'));
  assert.ok(css.includes('html body #bootSplash .boot-tip'));
});

test('V6.0.29 启动缓冲缩短且后台服务延后，减少启动等待', () => {
  const js = readText('src/renderer.js');
  const main = readText('src/main.js');
  assert.ok(js.includes('Math.max(0, 250 - (Date.now() - BOOT_START))'));
  assert.ok(js.includes("setTimeout(() => { if (s && s.parentNode) s.parentNode.removeChild(s); }, 360)"));
  assert.ok(main.includes('runStartupStages(needWar3Recovery)'), '启动后台任务必须交给分片编排函数');
  assert.ok(main.includes('}, 180);'), '首屏之后 180ms 再开始后台任务');
});

test('V6.0.29 自定义文字颜色按主题自适应对比度，切换主题与预览同步生效', () => {
  const js = readText('src/renderer.js');
  assert.ok(js.includes('function colorRelativeLuminance(hex)'));
  assert.ok(js.includes('function colorContrastRatio(a, b)'));
  assert.ok(js.includes('function adaptCustomTextColorForTheme(hex, key)'));
  assert.ok(js.includes("const bg = light ? '#fbf5eb' : '#2a1710';"));
  assert.ok(js.includes("const minRatio = light ? (key === 'muted' ? 4.8 : 5.5) : (key === 'muted' ? 6.0 : 7.0);"));
  assert.ok(js.includes('setRootColorVar(key, val ? adaptCustomTextColorForTheme(val, key) : \'\');'));
  assert.ok(js.includes('setRootColorVar(colorPicker.target, adaptCustomTextColorForTheme(hex, colorPicker.target));'));
  const appearanceFn = js.slice(js.indexOf('function meritApplyAppearance'), js.indexOf('function meritLogRowHtml'));
  assert.ok(appearanceFn.includes('applyCustomColors()'));
});

test('V6.0.29 更新日志不含泄露实现细节的禁用词', () => {
  const changelog = readText('src/assets/CHANGELOG.txt');
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!changelog.includes(word), `CHANGELOG 不应包含：${word}`);
  }
  assert.ok(changelog.includes('V6.0.93（当前版本）'));
  assert.ok(changelog.includes('V6.0.3\n'));
  assert.ok(!changelog.includes('V6.0.4\n'));
  assert.ok(!changelog.includes('V6.0.39\n'));
});

