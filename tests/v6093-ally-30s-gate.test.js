const assert = require('assert');
const fs = require('fs');
const path = require('path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('V6.0.93 进图 30 秒门槛：两个信号同时成立才开始计时', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('#define TRUST_WINDOW_MS 30000ULL'), '门槛不是 30 秒');
  assert.ok(c.includes('if (g_anyHeroSeen && g_bounds.valid && g_bounds.addr) {'), '进图未按“英雄列表 + 地图边界”判定');
  assert.ok(c.includes('g_mapEntered = 1;'), '缺少进图标记');
  assert.ok(c.includes('if (!g_mapEntered || g_gaveUp) return 0;'), '未进图时不应开始判定');
  assert.ok(c.includes('g_gaveUp = 1;'), '缺少超时放弃');
  assert.ok(c.includes('log_line(L"[side] give up: 30s active window ended without double-F1'), '缺少超时日志');
});

test('V6.0.93 第 30 秒仍可用，超过 30 秒才放弃', () => {
  const c = read('src/csrc/war3ally.c');
  // 严格大于：30000ms 这一拍仍允许双击，30001ms 起才放弃
  assert.ok(c.includes('if (!g_gatePassed && g_mapActiveMs > TRUST_WINDOW_MS) {'), '轮询入口必须用严格大于，保证第 30 秒可用');
  assert.ok(c.includes('if (!g_gatePassed && !g_gaveUp && g_mapActiveMs > TRUST_WINDOW_MS) {'), '计时入口必须用严格大于，保证第 30 秒可用');
  assert.ok(!c.includes('g_mapActiveMs >= TRUST_WINDOW_MS'), '不得在 30 秒整就提前放弃');
  assert.ok(c.includes('第 30 秒仍可用'), '缺少边界说明');
});

test('V6.0.93 连续两次 F1 的间隔为 100~800ms', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('#define DOUBLE_F1_MIN_MS 100ULL'), '双击下限不是 100ms');
  assert.ok(c.includes('#define DOUBLE_F1_MS     800ULL'), '双击上限不是 800ms');
  assert.ok(c.includes('dt >= DOUBLE_F1_MIN_MS && dt <= DOUBLE_F1_MS'), '双击判定未使用 100~800ms');
  assert.ok(c.includes('g_gatePassed = 1;'), '双击通过后未放行');
});

test('V6.0.93 暂停监控的时间不计入 30 秒', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('if (g_proc && g_profile == 1 && !g_paused) {'), '主循环未按暂停状态隔离');
  assert.ok(c.includes('map_entry_tick(now);'), '主循环未调用进图计时');
  assert.ok(c.includes('if (d > 100ULL) d = 100ULL;'), '单拍累计未做上限保护');
  assert.ok(!c.includes('now - g_lastActiveTick > 1000ULL'), '不应一次性补算长时间暂停');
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

test('V6.0.93 超时提示客气，且不出现旧版 52/160 秒文案', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('很抱歉，本局未在进图后 30 秒内'), '缺少客气提示');
  assert.ok(c.includes('连按两次 F1，队友大招本局不显示'), '缺少超时提示');
  assert.ok(c.includes('谢谢理解'), '缺少下一局的客气引导');
  assert.ok(c.includes('本局未在进图后 30 秒内连续按两次 F1'), '缺少 30 秒超时提示');
  assert.ok(!c.includes('52 秒'), '不应残留 52 秒文案');
  assert.ok(!c.includes('52s'), '不应残留 52s 日志');
  assert.ok(!c.includes('160 秒'), '不应残留 160 秒文案');
  assert.ok(!c.includes('160s'), '不应残留 160s 日志');
});

test('V6.0.93 界面写明 30 秒门槛与自动连按 8 次，默认不勾选', () => {
  const h = read('src/index.html');
  assert.ok(!h.includes('allyAutoF1Delay'), '不应再有时间输入框');
  assert.ok(!h.includes('可设 50'), '不应再显示可调时间');
  assert.ok(h.includes('进游戏后 30 秒内连按 2 次 F1'), '界面缺少 30 秒说明');
  assert.ok(h.includes('自动连按 8 次 F1'), '界面缺少自动连按 8 次说明');
  const d = read('src/lib/config-defaults.js');
  assert.ok(d.includes('autoF1: false,'), '默认应为不勾选');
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