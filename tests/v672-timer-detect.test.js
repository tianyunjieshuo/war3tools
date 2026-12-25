const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const src = () => read('src/csrc/war3timer.c');

test('V6.0.93 识别魔兽不再依赖读取游戏进程内存', () => {
  const c = src();
  const fn = c.slice(c.indexOf('static int isWar3Running(void)'), c.indexOf('static int isWar3ForegroundRaw(void)'));
  assert.ok(!fn.includes('OpenProcess'), '不再 OpenProcess，避免被拦一次就判成游戏已退出');
  assert.ok(!fn.includes('GetProcessMemoryInfo'), '不再看工作集大小');
  assert.ok(fn.includes('find_war3_window()'), '先认魔兽窗口');
  assert.ok(fn.includes('Process32FirstW'), '再认进程名兜底');
});

test('V6.0.93 找魔兽窗口用枚举，不能把计时浮窗自己认成魔兽', () => {
  const c = src();
  assert.ok(c.includes('EnumWindows(EnumWar3WinProc'), 'FindWindow 在部分机器返回 0，要枚举');
  assert.ok(c.includes('if (g_wnd && h == g_wnd) return TRUE;'), '排除自身浮窗');
  assert.ok(c.includes('wcsstr(cls, L"Warcraft")'), '按魔兽窗口类名识别');
});

test('V6.0.93 前台判定加 1.2 秒容错，全屏抖动不再导致时间停走', () => {
  const c = src();
  assert.ok(c.includes('static int fg_grace_on(void)'), '要有前台宽限');
  assert.ok(c.includes('(GetTickCount() - g_fgSeenAt) < 1200'), '1.2 秒内算仍在游戏里');
  assert.ok(c.includes('g_fgSeenAt = GetTickCount();'), '每次确认前台都刷新时间戳');
  assert.ok(c.includes('if (fg || fg_grace_on())'), '游戏时间累加走前台或宽限');
});

test('V6.0.93 平台大厅与工具箱自身不算游戏', () => {
  const c = src();
  assert.ok(c.includes('war3lobby'), '排除平台大厅');
  assert.ok(c.includes('war3tools'), '排除工具箱自身');
});

test('V6.0.93 计时日志写到玩家日志目录，能看出显示隐藏原因与时间累加', () => {
  const c = src();
  assert.ok(c.includes('static void TIMER_LOG(const char *fmt, ...)'), '要有日志函数');
  assert.ok(c.includes('war3tools\\\\logs'), '日志放在软件日志目录');
  assert.ok(c.includes('war3timer.log'), '日志文件名固定，便于回传');
  assert.ok(c.includes('状态 elapsed=%lu 前台是魔兽=%d 检测到魔兽=%d'), '状态行要含游戏时间与两个判定');
  assert.ok(c.includes('隐藏浮窗（enabled=%d running=%d 前台=魔兽 %d 宽限=%d）'), '隐藏要记原因');
  assert.ok(c.includes('1024u * 1024u'), '日志超过 1MB 要轮转，不能无限长');
});

