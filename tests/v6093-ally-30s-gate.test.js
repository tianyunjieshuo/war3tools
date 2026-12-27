const assert = require('assert');
const fs = require('fs');
const path = require('path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('V6.0.93 进图 31 秒倒计时：游戏时间开始或地图加载即开始，不等待英雄', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('#define TRUST_WINDOW_MS 31000ULL'), '门槛不是 31 秒');
  assert.ok(c.includes('#define COUNTDOWN_FROM 31'), '倒计时起点不是 31');
  assert.ok(c.includes('if (gt != 0 || (g_bounds.valid && g_bounds.addr)) {'), '进图未按“游戏时间/地图边界”判定');
  assert.ok(!c.includes('no heroes for 20s'), '不得因玩家故意不出英雄而重置 31 秒');
  assert.ok(c.includes('g_mapEntered = 1;'), '缺少进图标记');
  assert.ok(c.includes('if (!g_mapEntered || g_gaveUp || g_gatePassed) return 0;'), '未进图/已开启/已超时都不应再判定 F1');
  assert.ok(c.includes('g_gaveUp = 1;'), '缺少超时放弃');
  assert.ok(c.includes('give up: 31s game-time window ended without opening panel'), '缺少超时日志');
});

test('V6.0.93 倒计时归零才放弃，30 秒整仍可用、第 31 秒整不再可用', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('if (!g_gatePassed && g_mapActiveMs >= TRUST_WINDOW_MS) {'), '轮询入口必须在倒计时归零时放弃');
  assert.ok(c.includes('if (!g_gatePassed && !g_gaveUp && g_mapActiveMs >= TRUST_WINDOW_MS) {'), '计时入口必须在倒计时归零时放弃');
  assert.ok(c.includes('static int trust_remaining_sec(void)'), '缺少 31→0 倒计时计算');
  assert.ok(c.includes('s = (int)((left + 999ULL) / 1000ULL);'), '倒计时应取整数秒');
  assert.ok(c.includes('if (s > COUNTDOWN_FROM) s = COUNTDOWN_FROM;'), '倒计时上限应为 31');
});

test('V6.0.93 连续两次 F1 的间隔为 100~800ms', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('#define DOUBLE_F1_MIN_MS 100ULL'), '双击下限不是 100ms');
  assert.ok(c.includes('#define DOUBLE_F1_MS     800ULL'), '双击上限不是 800ms');
  assert.ok(c.includes('dt >= DOUBLE_F1_MIN_MS && dt <= DOUBLE_F1_MS'), '双击判定未使用 100~800ms');
  assert.ok(c.includes('g_gatePassed = 1;'), '双击通过后未放行');
});

test('V6.0.93 自动 F1 不会提前放行；只有真正锁定本机英雄才开面板', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(!c.includes('g_gatePassed = 1;\n            g_f1TrustUntil = nowt + 300;'), '不得在未确认本机英雄时先置 g_gatePassed');
  assert.ok(c.includes('if (trustedNow) g_f1TrustUntil = nowt + 300;'), '只有可信双击才给短暂可信期');
  assert.ok(c.includes('g_gatePassed = 1;       /* 面板从这里正式开启'), '面板开启必须由 try_local_owner 成功锁定触发');
  assert.ok(c.includes('if (g_gatePassed || g_gaveUp) return 0;'), '面板开启/超时后不得再被 F1 改判');
  assert.ok(c.includes('if (!g_proc || g_pid != g_gatePid) {'), '永久状态只在换 war3 进程时清零');
});

test('V6.0.93 倒计时归零后不再显示 0，换成两行客气提示', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('if (g_gaveUp) {\n        /* 倒计时归零：不再显示 0'), '面板未优先绘制归零提示');
  assert.ok(c.includes('本局未在进图后 30 秒内\\n连按两次 F1，队友大招本局不显示'), '缺少两行提示');
  assert.ok(!c.includes('很抱歉，本局未在进图后 30 秒内'), '不应出现“很抱歉”');
});

test('V6.0.93 暂停不计时：直接读 CGameUI 真实暂停标志，暂停冻结、继续恢复', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('if (g_proc && g_profile == 1 && !g_paused) {'), '主循环未按监控状态隔离');
  assert.ok(c.includes('map_entry_tick(now);'), '主循环未调用进图计时');
  assert.ok(c.includes('#define GAME_TIME_OFF_124E 0xACECF0u'), '缺少 1.24e 游戏时间偏移');
  assert.ok(c.includes('#define GAME_UI_SLOT_124E 0xACBDD8u'), '缺少 1.24e CGameUI 指针槽');
  assert.ok(c.includes('#define GAME_UI_PAUSED_OFF 0x258u'), '缺少 1.24e 真实暂停字段');
  assert.ok(c.includes('static uint32_t read_game_time_ms(void)'), '缺少游戏时间读取');
  assert.ok(c.includes('static int game_ui_pause_state(void)'), '缺少 CGameUI 暂停状态读取');
  assert.ok(c.includes('ui + GAME_UI_PAUSED_OFF'), '暂停状态必须读 CGameUI+0x258');
  assert.ok(c.includes('if (!g_gamePaused) {\n            /* 关键：只累计'), '暂停时必须冻结倒计时');
  assert.ok(c.includes('g_mapActiveMs += d;'), '恢复后必须从暂停前的毫秒数继续累计');
  assert.ok(c.includes('g_lastGameTimeAdded = gt;'), '暂停期间必须同步游戏时间游标，恢复后不能补跳暂停时长');
  assert.ok(c.includes('if (uiPause != 1) g_gamePaused = 0;'), '继续游戏必须解除暂停');
  assert.ok(c.includes('now - g_lastGameTimeChangeAt >= 700ULL'), '读不到标志时仍需游戏时间兜底');
  assert.ok(!c.includes('update_game_pause_state();'), '不应再用菜单/坐标猜测暂停');
  assert.ok(!c.includes('pause_menu_hook'), '必须删除 F10/M 菜单暂停推断');
  assert.ok(!c.includes('menu_first_item_resume'), '必须删除菜单文字颜色推断');
  assert.ok(!c.includes('g_gamePaused || windowHidden'), '切到桌面不应冻结倒计时');
});

test('V6.0.93 自动 F1 在进图第 15 秒触发，8 拍、300ms，只触发一次', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('#define AUTO_F1_AT_MS 15000ULL'), '触发点不是进图第 15 秒');
  assert.ok(c.includes('#define AUTO_F1_TAPS 8'), '次数不是 8');
  assert.ok(c.includes('#define AUTO_F1_GAP_MS 300'), '间隔不是 300ms');
  assert.ok(c.includes('if (g_mapActiveMs < AUTO_F1_AT_MS) return;'), '未按进图有效时间触发');
  assert.ok(c.includes('g_autoF1Done = 1;'), '缺少只触发一次的保护');
  assert.ok(!c.includes('g_autoF1DelaySec'), '不应再保留可调时间');
  assert.ok(!c.includes('AUTO_F1_MIN_SEC'), '不应再保留最小时间常量');
  assert.ok(!c.includes('AUTO_F1_MAX_SEC'), '不应再保留最大时间常量');
});

test('V6.0.93 倒计时归零提示不再出现“很抱歉”，其余文字保留', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('本局未在进图后 30 秒内\\n连按两次 F1，队友大招本局不显示'), '缺少归零提示');
  assert.ok(!c.includes('很抱歉，本局未在进图后 30 秒内'), '归零提示不应再有“很抱歉”');
  assert.ok(!c.includes('谢谢理解'), '不应再出现“谢谢理解”');
  assert.ok(c.includes('(g_gaveUp ? 2 : 1)'), '归零提示面板应改为两行，避免多余空白');
  assert.ok(c.includes('本局未在进图后 30 秒内连续按两次 F1'), '缺少 30 秒状态提示');
  assert.ok(c.includes('w = pxz(680)'), '归零提示面板要加宽，避免文字被遮住');
  assert.ok(c.includes('make_font(pxz(24), FW_BOLD)'), '归零提示字号要适配加宽后的面板');
  assert.ok(!c.includes('52 秒'), '不应残留 52 秒文案');
  assert.ok(!c.includes('52s'), '不应残留 52s 日志');
  assert.ok(!c.includes('160 秒'), '不应残留 160 秒文案');
  assert.ok(!c.includes('160s'), '不应残留 160s 日志');
});

test('V6.0.93 面板在提示文字右侧显示 31→0 倒计时', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('HFONT fCountdown = make_font(pxz(16), FW_BOLD);'), '缺少倒计时字体');
  assert.ok(c.includes('int remain = trust_remaining_sec();'), '面板未取倒计时数字');
  assert.ok(c.includes('swprintf(cnt, 8, L"%d", remain);'), '面板未绘制倒计时数字');
  assert.ok(c.includes('RECT pr = {left, y, br.left - pxz(4), y + rowH};'), '倒计时未排在提示文字右侧');
});

test('V6.0.100 界面写明 30 秒门槛与自动连按 8 次，默认勾选', () => {
  const h = read('src/index.html');
  assert.ok(!h.includes('allyAutoF1Delay'), '不应再有时间输入框');
  assert.ok(!h.includes('可设 50'), '不应再显示可调时间');
  assert.ok(h.includes('进游戏后 30 秒内连按 2 次 F1'), '界面缺少 30 秒说明');
  assert.ok(h.includes('自动连按 8 次 F1'), '界面缺少自动连按 8 次说明');
  const d = read('src/lib/config-defaults.js');
  assert.ok(d.includes('autoF1: true,'), '默认应为勾选');
  const r = read('src/renderer.js');
  assert.ok(r.includes("af1Chk.checked = af1On;"), '开关未按配置回显');
  assert.ok(!r.includes('allyAutoF1Delay'), '界面脚本不应再操作时间输入框');
});

test('V6.0.93 四语言说明与常见问题同步为 30 秒/8 次', () => {
  const i18n = read('src/i18n.js');
  assert.equal((i18n.match(/30 秒内/g) || []).length, 1, '简中应同步为 30 秒');
  assert.equal((i18n.match(/30 秒內/g) || []).length, 1, '繁中应同步为 30 秒');
  assert.equal((i18n.match(/Within 30 seconds/g) || []).length, 1, '英文应同步为 30 秒');
  assert.equal((i18n.match(/30 секунд/g) || []).length, 1, '俄文应同步为 30 秒');
  const faq = read('src/faq-data.js');
  assert.ok(faq.includes('进游戏后 30 秒内（含第 30 秒）连按 2 次 F1'), '常见问题缺少 30 秒说明');
  assert.ok(faq.includes('自动连按 8 次 F1'), '常见问题缺少 8 次说明');
});