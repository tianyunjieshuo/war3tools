const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const KEY = () => read('src/csrc/war3key.c');

test('V6.0.93/64 打字冲突：版本按进程里真正加载的 Game.dll 判断', () => {
  const c = KEY();
  assert.ok(c.includes('TH32CS_SNAPMODULE | TH32CS_SNAPMODULE32'), '必须枚举进程模块，不能按 exe 同目录拼路径');
  assert.ok(c.includes('_stricmp(me.szModule, "Game.dll") == 0'), '必须定位加载中的 Game.dll');
  assert.ok(c.includes('strncpy(dllPath, me.szExePath, MAX_PATH - 1)'), '必须取模块真实路径（KK 平台从 gpatch 目录注入）');
});

test('V6.0.93/64 打字冲突：1.27 全系列走 0xBDAA14', () => {
  const c = KEY();
  assert.ok(c.includes('} else if (strncmp(ver, "1.27.", 5) == 0) {'), '1.27 小版本必须全部匹配');
  assert.ok(c.includes('+ 0xBDAA14'), '1.27 聊天标记偏移（实测 关=0/开=1）');
});

test('V6.0.93 彻底删除 Enter/Esc 闩锁方案', () => {
  const c = KEY();
  assert.ok(!c.includes('g_typingLatch'), '闩锁变量必须删除');
  assert.ok(!c.includes('LatchGuardThread'), '闩锁守护线程必须删除');
  assert.ok(!c.includes('chat latch'), '不再有 latch 日志');
  assert.ok(!c.includes('g_chatOffsetDead'), '不再有“偏移作废”分支');
  const hook = c.slice(c.indexOf('static LRESULT CALLBACK KBProc'), c.indexOf('static LRESULT CALLBACK KBProc') + 4500);
  assert.ok(!hook.includes('VK_RETURN)'), '钩子里不能再拿 Enter 猜聊天状态');
  assert.ok(hook.includes('if (g_chatState)'), '只认内存里的聊天标记');
});

test('V6.0.93 按键路径不许枚举进程（卡顿根因）', () => {
  const c = KEY();
  const start = c.indexOf('static void ensureWar3');
  const seg = c.slice(start, start + 900);
  const fast = seg.indexOf('if (g_hWar3 && g_chatAddr) return;');
  const scan = seg.indexOf('findWar3Pid()');
  assert.ok(fast >= 0 && scan > fast, 'ensureWar3 必须先走快路径再考虑扫进程');
  assert.ok(c.includes('g_lastScanTick'), '没挂上时必须节流，不能每个键都扫进程');
  assert.ok(c.includes('static DWORD WINAPI ChatKeepWarmThread'), '由后台线程预热，按键路径只读 4 字节');
  assert.ok(c.includes('CreateThread(NULL, 0, ChatKeepWarmThread'), '预热线程必须真的启动');
});

test('V6.0.93 打字冲突：界面开关与四语言文案', () => {
  const html = read('src/index.html');
  assert.ok(html.includes('id="keybindChatSwitch"'), '改键页必须有开关');
  assert.ok(html.includes('data-i18n="keybind.chatSafe"'), '开关标题走 i18n');
  assert.ok(html.includes('防止打字冲突'), '中文标题');
  const i18n = read('src/i18n.js');
  const hits = i18n.split("'keybind.chatSafe'").length - 1;
  assert.equal(hits, 4, '简体/繁体/英文/俄文四套');
  assert.ok(i18n.includes('默认开启'), '必须提示：默认开启，可手动关掉');
});

test('V6.0.93 打字冲突：配置项 chatSafe 默认开启', () => {
  const main = read('src/main.js');
  assert.ok(main.includes("if (typeof config.keybind.chatSafe !== 'boolean') config.keybind.chatSafe = true;"), 'V6.0.93 起默认开启');
  assert.ok(main.includes('config.keybindChatSafeDefaultOnV70'), '老配置要一次性迁移为开启');
  assert.ok(main.includes("'chatSafe=' + (kb.chatSafe ? 1 : 0)"), '写进 war3key.conf');
});

