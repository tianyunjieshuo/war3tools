const assert = require('assert');
const fs = require('fs');
const path = require('path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('V6.0.91 进图 52 秒门槛：两个信号同时成立才开始计时', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('#define TRUST_WINDOW_MS 52000ULL'), '门槛不是 52 秒');
  assert.ok(c.includes('if (g_anyHeroSeen && g_bounds.valid && g_bounds.addr) {'), '进图未按“英雄列表 + 地图边界”判定');
  assert.ok(c.includes('g_mapEntered = 1;'), '缺少进图标记');
  assert.ok(c.includes('if (!g_mapEntered || g_gaveUp) return 0;'), '未进图时不应开始判定');
  assert.ok(c.includes('g_gaveUp = 1;'), '缺少超时放弃');
  assert.ok(c.includes('log_line(L"[side] give up: 52s active window ended without double-F1'), '缺少超时日志');
});

test('V6.0.91 连续两次 F1 的间隔为 100~800ms', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('#define DOUBLE_F1_MIN_MS 100ULL'), '双击下限不是 100ms');
  assert.ok(c.includes('#define DOUBLE_F1_MS     800ULL'), '双击上限不是 800ms');
  assert.ok(c.includes('dt >= DOUBLE_F1_MIN_MS && dt <= DOUBLE_F1_MS'), '双击判定未使用 100~800ms');
  assert.ok(c.includes('g_gatePassed = 1;'), '双击通过后未放行');
});

test('V6.0.91 暂停监控的时间不计入 52 秒', () => {
  const c = read('src/csrc/war3ally.c');
  // 主循环只有“未暂停”才进入计时与判定
  assert.ok(c.includes('if (g_proc && g_profile == 1 && !g_paused) {'), '主循环未按暂停状态隔离');
  assert.ok(c.includes('map_entry_tick(now);'), '主循环未调用进图计时');
  assert.ok(c.includes('if (d > 100ULL) d = 100ULL;'), '单拍累计未做上限保护');
  // 暂停恢复后不应把暂停时长一次性补进来
  assert.ok(!c.includes('now - g_lastActiveTick > 1000ULL'), '不应一次性补算长时间暂停');
});

test('V6.0.91 自动 F1 在进图第 50 秒触发，6 拍、300ms，只触发一次', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('#define AUTO_F1_AT_MS 50000ULL'), '触发点不是进图第 50 秒');
  assert.ok(c.includes('#define AUTO_F1_TAPS 6'), '次数不是 6');
  assert.ok(c.includes('#define AUTO_F1_GAP_MS 300'), '间隔不是 300ms');
  assert.ok(c.includes('if (g_mapActiveMs < AUTO_F1_AT_MS) return;'), '未按进图有效时间触发');
  assert.ok(c.includes('g_autoF1Done = 1;'), '缺少只触发一次的保护');
  assert.ok(!c.includes('g_autoF1DelaySec'), '不应再保留可调时间');
  assert.ok(!c.includes('AUTO_F1_MIN_SEC'), '不应再保留最小时间常量');
  assert.ok(!c.includes('AUTO_F1_MAX_SEC'), '不应再保留最大时间常量');
});

test('V6.0.91 超时提示客气，且不出现旧版 160 秒文案', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('队友大招面板本局不显示，抱歉'), '缺少客气提示');
  assert.ok(c.includes('谢谢理解'), '缺少下一局的客气引导');
  assert.ok(!c.includes('160 秒'), '不应残留 160 秒文案');
  assert.ok(!c.includes('160s'), '不应残留 160s 日志');
});

test('V6.0.91 界面不再让用户选择自动 F1 时间，默认不勾选', () => {
  const h = read('src/index.html');
  assert.ok(!h.includes('allyAutoF1Delay'), '不应再有时间输入框');
  assert.ok(!h.includes('可设 50'), '不应再显示可调时间');
  assert.ok(h.includes('自动连按 6 次 F1'), '缺少自动 F1 开关说明');
  const d = read('src/lib/config-defaults.js');
  assert.ok(d.includes('autoF1: false,'), '默认应为不勾选');
  const r = read('src/renderer.js');
  assert.ok(r.includes("af1Chk.checked = af1On;"), '开关未按配置回显');
  assert.ok(!r.includes('allyAutoF1Delay'), '界面脚本不应再操作时间输入框');
});