const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const LABEL = '截图隐藏/反截图（开启后，队友大招面板与魔兽工具箱火速版窗口在截图、录屏、直播中均不可见）';

test('V6.0.56 版本号、更新日志与界面版本徽标统一', () => {
  assert.equal(JSON.parse(readText('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(readText('package-lock.json')).version, '6.0.93');
  assert.equal(JSON.parse(readText('version.json')).version, '6.0.93');
  assert.ok(readText('src/index.html').includes('当前版本：V6.0.93'));
  const cl = readText('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  assert.ok(cl.includes('V6.0.3\n'));
  assert.ok(!cl.includes('V6.0.4\n'));
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});

test('V6.0.56 开启画面隐藏保护后主窗口套用系统级显示隔离并在关闭时恢复', () => {
  const main = readText('src/main.js');
  assert.ok(main.includes('function applyScreenshotWindowProtection(force)'));
  assert.ok(main.includes('mainWindow.setContentProtection(want);'));
  assert.ok(main.includes('const want = !!screenshotHideActive;'));
  assert.ok(main.includes('screenshotWindowProtected === want'));
  assert.ok(main.includes('applyScreenshotWindowProtection();'));
  assert.ok(main.includes('screenshotWindowProtected = false;\n  applyScreenshotWindowProtection(true);'));
});

test('V6.0.56 界面、规则说明与开启提示均写清工具箱窗口同样不可见', () => {
  const html = readText('src/index.html');
  const js = readText('src/renderer.js');
  assert.ok(html.includes('<span>' + LABEL + '</span>'));
  assert.ok(js.includes('开启后，队友大招面板与魔兽工具箱火速版窗口在截图、录屏、直播中均不可见。'));
  assert.ok(js.includes('已开启截图：队友大招面板与工具箱窗口在截图、录屏、直播中均不可见；100功勋值/小时，进入对局并显示队友大招后开始预扣首小时'));
});

test('V6.0.56 新增与调整文案同步英文、俄文翻译，繁体由简繁映射同步', () => {
  const data = readText('src/i18n-extra-data.js');
  assert.ok(data.includes("'" + LABEL + "': ['Screenshot hide / anti-screenshot"));
  assert.ok(data.includes('both the ally ult panel and the War3 Toolbox window are invisible in screenshots, recordings and streams'));
  assert.ok(data.includes('панель ультов союзников и окно War3 Toolbox не видны на скриншотах, в записи и трансляции'));
  assert.ok(data.includes('开启后，队友大招面板与魔兽工具箱火速版窗口在截图、录屏、直播中均不可见。'));
  assert.ok(data.includes('When enabled, both the ally ult panel and the War3 Toolbox window are invisible in screenshots, recordings and streams.'));
  assert.ok(data.includes('При включении панель ультов союзников и окно War3 Toolbox не видны на скриншотах, в записи и трансляции.'));
  assert.ok(data.includes('已开启截图：队友大招面板与工具箱窗口在截图、录屏、直播中均不可见；100功勋值/小时，进入对局并显示队友大招后开始预扣首小时'));
  assert.ok(data.includes('Screenshot protection enabled: both the ally ult panel and the Toolbox window are invisible'));
  assert.ok(data.includes('Защита от скриншотов включена: панель ультов союзников и окно Toolbox не видны'));
  assert.ok(data.includes('已关闭截图；已预付的剩余时长会保留，下次开启继续使用'));
  const twRaw = readText('src/i18n-zh-tw-map.js');
  const twJson = twRaw.slice(twRaw.indexOf('{'), twRaw.lastIndexOf('}') + 1);
  const twMap = JSON.parse(twJson);
  assert.equal(twMap['开'], '開');
  assert.equal(twMap['启'], '啟');
  assert.equal(twMap['后'], '後');
  assert.equal(twMap['队'], '隊');
  assert.equal(twMap['与'], '與');
  assert.equal(twMap['兽'], '獸');
  assert.equal(twMap['图'], '圖');
  assert.equal(twMap['录'], '錄');
  assert.equal(twMap['见'], '見');
});

