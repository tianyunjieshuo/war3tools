const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.93 魔兽进程不在就解除阵营锁定（换局不串台）', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('unlock: war3 未运行，解除本局锁定'), '缺少“魔兽未运行即解锁”日志');
  assert.ok(c.includes('side_lock_clear();'), '解锁时必须清掉落盘记录');
  const idx = c.indexOf('if (n <= 0) {');
  assert.ok(idx > 0, '缺少 war3 进程枚举为空的分支');
  const seg = c.slice(idx, idx + 900);
  assert.ok(seg.includes('g_sideLocked = 0'), 'war3 不在时必须清掉锁定标记');
  assert.ok(seg.includes('g_lockPid = 0'), 'war3 不在时必须清掉锁定进程号');
  assert.ok(c.includes('side_lock_probe();'), '启动时要先探一次 side.lock，确认没有 war3 后清掉');
  assert.ok(c.includes('if (g_lockFileDirty) { side_lock_clear(); g_lockFileDirty = 0; }'), '没有 war3 进程时要把落盘记录删掉');
  assert.ok(c.includes('#define APP_VER   L"6.0.100"'), '组件版本号要跟着升级');
  // 对局中切桌面不会触发：锁定解除只挂在“找不到 war3 进程”这一条路径上
  assert.ok(c.includes('if (!g_proc) attach_war3();'), '每秒重连逻辑应保持');
});

test('V6.0.93 小地图名字按钮“关闭”改名“无名”', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('L"无名"'), '按钮文案应包含“无名”');
  assert.ok(!c.includes('labels[6] = g_mmLabelOff ? L"全名" : (g_mmLabelSingle ? L"关闭" : L"缩写");'), '旧的“关闭”按钮文案必须删除');
  assert.ok(c.includes('名字模式 -> %ls'), '名字模式切换日志应保留');
  assert.ok(!c.includes('g_mmLabelOff ? L"关闭"'), '日志里也不应再出现“关闭”');
});

test('V6.0.93 更新页：双源比版本 + 直连失败走代理', () => {
  const u = read('src/lib/updater.js');
  assert.ok(u.includes("id: 'gitee'"), '缺少 Gitee 源');
  assert.ok(u.includes("id: 'github'"), '缺少 GitHub 源');
  assert.ok(u.includes('function checkLatest'), '缺少 checkLatest');
  assert.ok(u.includes('results.sort((a, b) => compareVersion(b.version, a.version));'), '应按版本号取最高的源');
  assert.ok(u.includes('if (proxy && failed.length)'), '直连失败的源应在有代理时重试');
  assert.ok(u.includes('function normalizeProxy'), '缺少代理地址解析');
  assert.ok(u.includes('https.Agent({ keepAlive: false, maxSockets: 1 })'), 'https 代理必须用隧道 Agent，不能用 agent:false 绕回直连');
  assert.ok(u.includes('function downloadFile'), '缺少下载函数');
  assert.ok(u.includes('function pickInstaller'), '缺少安装包挑选');

  const updater = require(path.join(root, 'src/lib/updater.js'));
  assert.equal(updater.compareVersion('6.0.100', '6.0.60'), 1);
  assert.equal(updater.compareVersion('v6.0.2', '6.0.100'), -1);
  assert.equal(updater.compareVersion('6.0.10', '6.0.9'), 1);
  assert.deepEqual(updater.normalizeProxy('127.0.0.1:7897'), { host: '127.0.0.1', port: 7897, protocol: 'http:' });
  assert.equal(updater.normalizeProxy(''), null);
  assert.equal(updater.normalizeProxy('socks5://1.2.3.4:1080'), null);
  const rel = {
    tag_name: 'v9.9.9',
    assets: [
      { name: 'SHA256.txt', browser_download_url: 'https://x/SHA256.txt' },
      { name: 'Setup.9.9.9.exe', browser_download_url: 'https://x/Setup.9.9.9.exe', size: 123 },
    ],
  };
  const inst = updater.pickInstaller(rel);
  assert.equal(inst.name, 'Setup.9.9.9.exe');
  assert.equal(inst.url, 'https://x/Setup.9.9.9.exe');
  assert.equal(updater.hasSplitParts({ assets: [{ name: 'a.bin' }] }), true);
  assert.equal(updater.hasSplitParts(rel), false);

  const main = read('src/main.js');
  assert.ok(main.includes("ipcMain.handle('update-check-full'"), '缺少更新页检查 IPC');
  assert.ok(main.includes("ipcMain.handle('update-download'"), '缺少更新页下载 IPC');
  assert.ok(main.includes("ipcMain.handle('update-save-proxy'"), '缺少保存代理 IPC');
  assert.ok(main.includes('isAllowedUpdateUrl'), '下载地址必须做来源校验');
  assert.ok(main.includes('shell.openPath(dest)'), '下载完必须自动打开安装包');

  const preload = read('src/preload.js');
  for (const m of ['updateCheckFull', 'updateSaveProxy', 'updateDownload', 'onUpdateProgress']) {
    assert.ok(preload.includes(m), 'preload 缺少 ' + m);
  }
});

test('V6.0.93 标签页新增“更新”“常见问题”', () => {
  const html = read('src/index.html');
  assert.ok(html.includes('data-tab="update"'), '缺少更新标签页');
  assert.ok(html.includes('data-tab="faq"'), '缺少常见问题标签页');
  assert.ok(html.includes('id="tab-update"'), '缺少更新面板');
  assert.ok(html.includes('id="tab-faq"'), '缺少常见问题面板');
  assert.ok(html.includes('id="updProxyInput"'), '缺少代理输入框');
  assert.ok(html.includes('id="updCheckBtn"'), '缺少检查更新按钮');
  assert.ok(html.includes('id="updDownloadBtn"'), '缺少下载并安装按钮');
  assert.ok(html.includes('id="faqSearch"'), '缺少常见问题搜索框');
  assert.ok(html.includes('src="faq-data.js"'), '必须引入常见问题数据文件（放渲染层根目录，放 lib 会被编译成 .jsc 导致读不到）');

  const i18n = read('src/i18n.js');
  assert.equal((i18n.match(/'tab\.update':/g) || []).length, 4, '四种语言都要有更新标签');
  assert.equal((i18n.match(/'tab\.faq':/g) || []).length, 4, '四种语言都要有常见问题标签');
  assert.equal((i18n.match(/'updatePage\.title':/g) || []).length, 4, '面板标题必须有词条，否则界面会显示英文键名');
  assert.equal((i18n.match(/'faq\.title':/g) || []).length, 4, '常见问题面板标题也要有词条');

  const faq = read('src/faq-data.js');
  assert.ok(faq.includes('window.FAQ_DATA'), '常见问题必须是数据驱动');
  assert.ok(faq.includes('category:'), '常见问题要有分类');
  assert.ok(faq.includes('队友大招'), '常见问题要覆盖队友大招');

  const r = read('src/renderer.js');
  assert.ok(r.includes('function initUpdatePage'), '缺少更新页初始化');
  assert.ok(r.includes('function initFaqPage'), '缺少常见问题页初始化');
  assert.ok(r.includes('api.onUpdateProgress'), '缺少下载进度监听');
});

test('V6.0.93 版本号、更新日志与禁用词', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.100');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.100');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.100');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.100'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.3'));
  assert.ok(cl.includes('更新'));
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏', '计费', '购买']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});

