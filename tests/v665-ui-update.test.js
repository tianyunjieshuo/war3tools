const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.93 游戏内提示条字号放大到 26', () => {
  const c = read('src/csrc/war3key.c');
  assert.ok(c.includes('#define TIP_FONT_SIZE 26'), '提示条字号必须定义成 26');
  assert.ok(c.includes('createTipFont(TIP_FONT_SIZE)'), '绘制必须用新字号');
  assert.ok(c.includes('measureText(g_tipText, TIP_FONT_SIZE'), '测量与绘制必须同一字号，否则文字会被裁掉');
  const tip = c.slice(c.indexOf('static void showTip'), c.indexOf('static void showTip') + 900);
  assert.ok(/int W = tw \+ 4\d/.test(tip), '内边距要跟着字号放大');
});

test('V6.0.93 防止打字冲突默认开启（主进程与界面判定一致）', () => {
  const main = read('src/main.js');
  assert.ok(main.includes("if (typeof config.keybind.chatSafe !== 'boolean') config.keybind.chatSafe = true;"), '主进程默认必须是 true');
  assert.ok(main.includes('config.keybindChatSafeDefaultOnV70'), '老配置要一次性迁移为开启');
  const r = read('src/renderer.js');
  assert.ok(!r.includes('keybindState.chatSafe !== false'), '界面不能再按“不等于 false”判开');
  assert.ok(r.includes('keybindState.chatSafe === true'), '界面必须按“等于 true”判开');
});

test('V6.0.93 改键说明新增“关闭平台/其他软件改键”提示', () => {
  const html = read('src/index.html');
  assert.ok(html.includes('data-i18n="keybind.closeOthersHint"'), '界面必须有这一行');
  assert.ok(html.includes('请关闭平台的改键方案或其他软件的改键方案即可。'), '文案要与用户要求一致');
  const i18n = read('src/i18n.js');
  assert.equal((i18n.match(/'keybind\.closeOthersHint'/g) || []).length, 4, '四语言都要有');
});

test('V6.0.93 更新页删除直连说明、代理示例可复制并支持检测', () => {
  const html = read('src/index.html');
  assert.ok(!html.includes('手机热点、网吧、公司网络常常连不上 GitHub'), '那段说明必须删掉');
  assert.ok(html.includes('id="updProxyExample"'), '示例要做成可选中的文本');
  assert.ok(html.includes('id="updProxyCopy"'), '示例要有复制按钮');
  assert.ok(html.includes('id="updProxyTest"'), '要有代理检测按钮');
  const r = read('src/renderer.js');
  assert.ok(r.includes("navigator.clipboard.writeText(text)"), '复制示例要写剪贴板');
  assert.ok(r.includes('async function updTestProxy'), '要有代理检测逻辑');
  const up = read('src/lib/updater.js');
  assert.ok(up.includes('function testProxy('), 'updater 要提供 testProxy');
  assert.ok(up.includes('testProxy,'), 'testProxy 必须导出');
  const main = read('src/main.js');
  assert.ok(main.includes("ipcMain.handle('update-test-proxy'"), '主进程要有代理检测 IPC');
});

test('V6.0.93 启动 30 秒静默检查更新（不弹窗，只显示）', () => {
  const main = read('src/main.js');
  assert.ok(main.includes('function runSilentUpdateCheck('), '要有静默检查函数');
  assert.ok(main.includes('30000'), '启动后 30 秒触发');
  assert.ok(main.includes("mainWindow.webContents.send('update-silent-status'"), '结果要推给界面显示');
  assert.ok(!main.includes('title: \'魔兽工具箱火速版 有更新\''), '旧的弹通知逻辑必须移除');
  const idxTimer = main.indexOf('scheduleSilentUpdateCheck');
  assert.ok(idxTimer > 0, '启动流程要挂上静默检查');
  const preload = read('src/preload.js');
  assert.ok(preload.includes("'update-check-silent'"), 'preload 要暴露静默检查');
  assert.ok(preload.includes("onUpdateSilentStatus"), 'preload 要暴露状态订阅');
});

test('V6.0.93 顶部横幅新增检查更新按钮与内联状态', () => {
  const html = read('src/index.html');
  assert.ok(html.includes('id="upgradeCheckBtn"'), '横幅要有检查更新按钮');
  assert.ok(html.includes('id="upgradeUpdStatus"'), '横幅要有行内状态文字');
  assert.ok(html.indexOf('upgradeCheckBtn') > html.indexOf('upgradeTutorialBtn'), '按钮位置在使用教程之后（红框位置）');
  const r = read('src/renderer.js');
  assert.ok(r.includes('function setUpdBannerStatus('), '要有状态渲染函数');
  assert.ok(r.includes("window.__t('upgrade.upToDate'"), '最新版提示要走翻译');
  assert.ok(r.includes("window.__t('upgrade.hasNew'"), '新版本提示要走翻译');
});

test('V6.0.93 显蓝冲突弹窗新增“先关平台显蓝再开本软件”说明', () => {
  const r = read('src/renderer.js');
  assert.ok(r.includes('mana-conflict-extra'), '弹窗要有补充说明块');
  assert.ok(r.includes("window.__t('mana.conflictExtra')"), '补充说明要走翻译');
  const i18n = read('src/i18n.js');
  assert.equal((i18n.match(/'mana\.conflictExtra'/g) || []).length, 4, '四语言都要有');
  assert.ok(i18n.includes('如果平台自带显蓝，请先关闭平台显蓝，再开启本软件显蓝，先关后开。'), '简中原文要一致');
});

test('V6.0.93 新增文案四语言齐全', () => {
  const i18n = read('src/i18n.js');
  for (const key of [
    'upgrade.check', 'upgrade.checking', 'upgrade.upToDate', 'upgrade.hasNew', 'upgrade.checkFail',
    'updatePage.proxyLabel', 'updatePage.proxyPh', 'updatePage.proxySave', 'updatePage.proxyTest',
    'updatePage.proxyExampleLabel', 'updatePage.proxyCopy', 'updatePage.proxyCopied',
    'updatePage.proxyTestOk', 'updatePage.proxyTestBad', 'updatePage.proxyTestEmpty',
    'updatePage.proxyTestFormat', 'updatePage.proxySavedOk', 'updatePage.proxyNeedInput',
    'keybind.closeOthersHint', 'mana.conflictMain', 'mana.conflictExtra',
  ]) {
    const hits = (i18n.match(new RegExp("'" + key.replace(/\./g, '\\.') + "'", 'g')) || []).length;
    assert.equal(hits, 4, key + ' 必须四语言各一条，实际 ' + hits);
  }
});

test('V6.0.93 代理检测：地址格式不对直接拒绝，不发请求', async () => {
  const updater = require('../src/lib/updater');
  const bad = await updater.testProxy('socks5://127.0.0.1:7897');
  assert.equal(bad.ok, false);
  assert.equal(bad.error, 'bad-format');
  const empty = await updater.testProxy('');
  assert.equal(empty.error, 'bad-format');
  // 正确写法只做归一化，不在单测里打网络
  assert.ok(updater.normalizeProxy('127.0.0.1:7897'));
});

test('V6.0.93 版本号与更新日志同步', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.93');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.93'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  assert.ok(!cl.includes('V6.0.64（当前版本）'), '旧版本不能还挂着“当前版本”');
});

