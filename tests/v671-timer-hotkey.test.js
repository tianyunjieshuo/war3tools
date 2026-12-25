const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.93 计时器开关与热键改动会就地生效，不用重启进程', () => {
  const c = read('src/csrc/war3timer.c');
  assert.ok(c.includes('static void reload_conf_if_changed(void)'), '要有配置热加载');
  assert.ok(c.includes('conf_stamp()'), '要能发现配置文件变化');
  assert.ok(c.includes('WM_TIMER_RELOAD'), '变化要投递到窗口线程处理');
  assert.ok(c.includes('reload_conf_if_changed();\n        if (g_enabled) ensure_hotkey(g_inst);'), '窗口线程收到消息后重读配置并装热键');
});

test('V6.0.93 热键安装失败会自动重试，不再一次失败永久失灵', () => {
  const c = read('src/csrc/war3timer.c');
  assert.ok(c.includes('static void ensure_hotkey(HINSTANCE inst)'), '要有统一的热键安装入口');
  assert.ok(c.includes('g_hookRetryAt = now + 2000;'), '装不上要 2 秒后重试');
  assert.ok(c.includes('if (g_hotKeyOn) { UnregisterHotKey(NULL, 1); g_hotKeyOn = 0; }'), '钩子装好后要撤掉兜底热键，避免两次切换');
});

test('V6.0.93 浮窗不会刚显示就被收起来', () => {
  const c = read('src/csrc/war3timer.c');
  assert.ok(c.includes('g_holdUntil = now + 1500;'), '手动打开后要有 1.5 秒显示宽限');
  assert.ok(c.includes('(fg || grace || holdOn)'), '宽限期内即使读不到前台也保持显示');
  assert.ok(c.includes('if (isWar3Foreground()) {\n            g_holdUntil = now + 1500;'), '不在游戏里按热键仍按原逻辑先不开窗');
});

test('V6.0.93 魔兽进程偶发读不到不会立刻清零计时', () => {
  const c = read('src/csrc/war3timer.c');
  assert.ok(c.includes('g_procGoneSince'), '要有进程消失去抖时间戳');
  assert.ok(c.includes('now - g_procGoneSince > 3000'), '连续 3 秒读不到才算退出');
  assert.ok(!/if \(!war3Proc\) \{\s*g_running = 0;/.test(c), '单次探测失败不能直接把计时清零');
});

test('V6.0.93 版本号与徽标同步', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.version, '6.0.93');
  const ver = JSON.parse(read('version.json'));
  assert.equal(String(ver.version || ver.latest || ''), '6.0.93');
  assert.ok(read('src/index.html').includes('V6.0.93'), '顶部版本徽标要同步');
  assert.ok(read('src/assets/CHANGELOG.txt').includes('V6.0.93（当前版本）'), '更新日志要有本版条目');
});

