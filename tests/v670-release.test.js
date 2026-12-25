const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.70 防止打字冲突默认开启，老配置一次性迁移为开启', () => {
  const main = read('src/main.js');
  assert.ok(main.includes("config.keybind.chatSafe = true;"), '默认必须是开启');
  assert.ok(main.includes('config.keybindChatSafeDefaultOnV70'), '老配置要一次性迁移');
  assert.ok(!main.includes('config.keybindChatSafeDefaultOffV65 = true'), '旧的“强制关闭”迁移必须移除');
  const html = read('src/index.html');
  assert.ok(html.includes('默认开启：聊天框内一律不改键'), '界面说明要和默认开启一致');
});

test('V6.0.70 计时器热键改为键盘钩子，注册失败不再静默', () => {
  const c = read('src/csrc/war3timer.c');
  assert.ok(c.includes('SetWindowsHookExW(WH_KEYBOARD_LL, TimerKBProc, inst, 0)') || c.includes('SetWindowsHookExW(WH_KEYBOARD_LL, TimerKBProc, hInst, 0)'), '主路径必须是低级键盘钩子');
  assert.ok(c.includes('ensure_hotkey') || c.includes('RegisterHotKey(NULL, 1, g_mod, g_key)'), '钩子装不上要退回注册热键');
  assert.ok(c.includes('PostMessageW(g_wnd, WM_TIMER_TOGGLE, 0, 0)'), '钩子回调要投递到窗口线程');
  assert.ok(c.includes('case WM_TIMER_TOGGLE') || c.includes('msg == WM_TIMER_TOGGLE'), '窗口线程要处理切换消息');

  const r = read('src/renderer.js');
  assert.ok(r.includes('timerState.enabled = prevEnabled;'), '设置失败要把开关拨回去，不能只亮灯');
  assert.ok(r.includes("showToast(r.error || '设置失败')"), '失败要有提示');

  const main = read('src/main.js');
  assert.ok(main.includes('计时器程序启动后立即退出'), '启动后要确认进程真的活着');
  assert.ok(main.includes("['tianguangyunying9.exe', 'war3timer.exe']"), '要清掉老版本残留的计时器进程，否则单实例锁会把新进程顶掉');
});

test('V6.0.70 界面文案里不再出现“作者”', () => {
  const files = ['src/index.html', 'src/renderer.js', 'src/i18n.js', 'src/i18n-extra-data.js', 'src/faq-data.js', 'src/lib/merit.js', 'src/lib/merit-code.js'];
  for (const f of files) assert.ok(!read(f).includes('作者'), f + ' 不应再出现“作者”');
});

test('V6.0.70 更新页不再显示“已查到的源”', () => {
  const r = read('src/renderer.js');
  assert.ok(!r.includes('已查到的源'), '状态行只留版本结论');
  assert.ok(r.includes('已是最新版本 V${r.current}'), '正常提示要保留');
});

test('V6.0.70 升级后顶部横幅不会显示上一版版本号', () => {
  const r = read('src/renderer.js');
  assert.ok(r.includes('p.current === appVersion'), '缓存里的旧版本结果不能直接显示');
  const main = read('src/main.js');
  assert.ok(main.includes("}, 6000);"), '启动检查提前到 6 秒，横幅很快刷新');
});