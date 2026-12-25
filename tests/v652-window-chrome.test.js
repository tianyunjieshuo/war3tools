const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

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

test('V6.0.56 无边框窗口 + 自绘窗口控制按钮，移除原生 titleBarOverlay', () => {
  const main = read('src/main.js');
  assert.ok(main.includes('frame: false'));
  assert.ok(!/titleBarOverlay\s*:/.test(main), '不应再使用原生 titleBarOverlay 覆盖层');
  assert.ok(!/titleBarStyle\s*:/.test(main), '不应再使用原生隐藏标题栏模式');
  for (const ch of ['win-minimize', 'win-toggle-maximize', 'win-close', 'win-is-maximized', 'win-maximized-changed']) {
    assert.ok(main.includes(ch), '主进程缺少窗口控制 IPC/事件：' + ch);
  }
  assert.ok(main.includes("mainWindow.on('close'"), '关闭按钮必须继续走既有 close 事件逻辑');
});

test('V6.0.56 标题栏包含界面内最小化/最大化/关闭按钮且与标题栏同高同背景', () => {
  const html = read('src/index.html');
  assert.ok(html.includes('id="windowControls"'));
  assert.ok(html.includes('id="winMinBtn"'));
  assert.ok(html.includes('id="winMaxBtn"'));
  assert.ok(html.includes('id="winCloseBtn"'));
  assert.ok(html.includes('class="ico-max"'));
  assert.ok(html.includes('class="ico-restore"'));
  const css = read('src/style.css');
  assert.ok(css.includes('padding-right: 0;'));
  assert.ok(!css.includes('padding-right: 140px'), '标题栏不应再为原生覆盖层预留 140px');
  assert.ok(css.includes('.titlebar-controls {'));
  assert.ok(css.includes('-webkit-app-region: no-drag; align-self: stretch;'));
  assert.ok(css.includes('.win-btn {'));
  assert.ok(css.includes('color: inherit;'));
  assert.ok(css.includes('body.window-maximized .win-btn .ico-restore { display: block; }'));
  assert.ok(css.includes('.win-btn.win-close:hover { background: #d83b32; color: #fff; }'));
});

test('V6.0.56 预加载与渲染层完成窗口控制按钮接线及最大化状态同步', () => {
  const preload = read('src/preload.js');
  const renderer = read('src/renderer.js');
  for (const k of ['winMinimize', 'winToggleMaximize', 'winClose', 'winIsMaximized', 'onWinMaximizedChange']) {
    assert.ok(preload.includes(k), 'preload 缺少：' + k);
  }
  for (const id of ['winMinBtn', 'winMaxBtn', 'winCloseBtn']) {
    assert.ok(renderer.includes("$('" + id + "')"), 'renderer 缺少按钮绑定：' + id);
  }
  assert.ok(renderer.includes("classList.toggle('window-maximized', max)"));
  assert.ok(renderer.includes('api.onWinMaximizedChange(setWinMaximized)'));
  assert.ok(renderer.includes('api.winIsMaximized().then(setWinMaximized)'));
});

test('V6.0.56 滚动条随浅色/深色皮肤适配，不再使用系统默认白色轨道', () => {
  const css = read('src/style.css');
  assert.ok(css.includes('*::-webkit-scrollbar { width: 10px; height: 10px; }'));
  assert.ok(css.includes('*::-webkit-scrollbar-track { background: var(--sb-track); }'));
  assert.ok(css.includes('*::-webkit-scrollbar-thumb {'));
  assert.ok(css.includes('html[data-theme="light"] {'));
  assert.ok(css.includes('html[data-theme="dark"][data-skin="classic"] {'));
  assert.ok(css.includes('--sb-track: transparent;'));
  assert.ok(css.includes('--sb-thumb: #4c505a;'));
  assert.ok(css.includes('--sb-thumb-hover: #676d7a;'));
});

test('V6.0.56 主内容独立滚动，滚动条从标题栏下方开始且标题栏铺满顶部', () => {
  const html = read('src/index.html');
  const css = read('src/style.css');
  const renderer = read('src/renderer.js');
  assert.ok(html.includes('<div class="content-scroll" id="contentScroll">'));
  assert.ok(html.indexOf('id="contentScroll"') < html.indexOf('<div class="layout">'), '滚动容器必须包住布局内容');
  const settingsAt = html.indexOf('<!-- 设置弹窗 -->');
  assert.ok(settingsAt > 0);
  assert.ok(/<\/aside>\s*<\/div>\s*<\/div>\s*$/.test(html.slice(0, settingsAt)), '滚动容器必须在设置弹窗之前闭合');
  assert.ok(css.includes('overflow: hidden;\n  position: relative;'));
  assert.ok(css.includes('.content-scroll {\n  position: fixed; top: 36px; left: 0; right: 0; bottom: 0;'));
  assert.ok(css.includes('padding: 8px 20px 18px;'));
  assert.ok(css.includes('position: sticky; top: 14px;'));
  assert.ok(renderer.includes("const scroller = $('contentScroll');"));
  assert.ok(renderer.includes('scroller.scrollTo({ top: 0, behavior: \'smooth\' })'));
});

