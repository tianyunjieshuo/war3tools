const assert = require('assert');
const fs = require('fs');
const path = require('path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('V6.0.93 大招槽位按英雄等级兜底判已学，不再出现“有大招却显示无”', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(
    c.includes('if (slot == 0 && !learned && sk->obj && !sk->passive && h->level >= 6) learned = 1;'),
    '缺少大招槽位按等级兜底判已学'
  );
  const i = c.indexOf('static void format_skill_cell');
  const j = c.indexOf('if (!sk->obj)', i);
  const k = c.indexOf('learned = 1;', i);
  assert.ok(k > 0 && k < j, '兜底判定必须发生在“无技能对象”判断之前');
});

test('V6.0.93 自动连按 8 次 F1：进图第 15 秒触发、8 拍、间隔 300ms、时间不可调', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('#define AUTO_F1_AT_MS 15000ULL'), '自动 F1 触发点不是进图第 15 秒');
  assert.ok(c.includes('static int g_autoF1 = 1;'), '缺少自动 F1 开关变量');
  assert.ok(c.includes('static void auto_f1_tick(void)'), '缺少自动 F1 触发函数');
  assert.ok(c.includes('auto_f1_tick();'), '主循环未调用自动 F1');
  assert.ok(c.includes('#define AUTO_F1_TAPS 8'), '自动 F1 次数不是 8');
  assert.ok(c.includes('#define AUTO_F1_GAP_MS 300'), '自动 F1 间隔不是 300ms');
  assert.ok(c.includes('g_autoF1Stage++;'), '缺少逐拍推进');
  assert.ok(c.includes('g_autoF1NextAt = now + AUTO_F1_GAP_MS;'), '缺少逐拍间隔');
  assert.ok(c.includes('g_autoF1Done = 1;'), '缺少本局只触发一次的保护');
  assert.ok(c.includes('[side] auto F1 x%d sent'), '缺少发送日志');
  // SET 只下发开关，不再有时间字段
  assert.ok(c.includes('strcmp(k, "autof1") == 0'), 'SET 未解析 autof1');
  assert.ok(!c.includes('autof1delay'), '不应再解析自动 F1 时间');
  // 只在游戏前台才发键；不再要求先选中单位
  assert.ok(c.includes('if (!ally_foreground_is_game()) return;'), '缺少前台判定');
  assert.ok(!c.includes('if (!read_selected_unit()) { g_autoF1NextAt = now + 3000; return; }'), '不应再要求先选中单位');
  // 不因已经锁定阵营或门槛通过就停止；只在放弃/已完成时退出
  assert.ok(c.includes('if (!g_mapEntered || g_gaveUp || g_autoF1Done) return;'), '缺少进图/完成状态判定');
  assert.ok(c.includes('if (g_sideLocked && g_autoF1Stage == 0) return;'), '自动连按开始后不应被阵营锁定打断');
  assert.ok(!c.includes('if (!g_mapEntered || g_gatePassed || g_gaveUp || g_autoF1Done) return;'), '不应因门槛通过而少按');
});

test('V6.0.93 主进程只下发 autof1 开关，不再保存时间', () => {
  const m = read('src/main.js');
  assert.ok(m.includes("'|autof1=' + (a.autoF1 ? 1 : 0)"), 'SET 行缺少 autof1 字段');
  assert.ok(!m.includes('clampAutoF1Delay'), '不应再有自动 F1 时间夹取函数');
  assert.ok(!m.includes('autoF1Delay'), '不应再保存自动 F1 时间');
  assert.ok(m.includes("if ('autoF1' in patch)"), '配置补丁未处理 autoF1');
  // 关闭队友大招时同步关闭自动 F1
  assert.ok(m.includes('a.screenshotHide = false; a.autoF1 = false;'), '关闭队友大招时未同步关闭自动 F1');
  // 默认配置
  const d = read('src/lib/config-defaults.js');
  assert.ok(d.includes('autoF1: true,'), '默认配置缺少 autoF1 或未默认开启');
  assert.ok(!d.includes('autoF1Delay'), '默认配置不应再有自动 F1 时间');
  assert.ok(m.includes('autoF1DefaultOnV6096'), '缺少老配置自动开启迁移');
});

test('V6.0.101 12 号位及以后英雄不再被 owner 上限误拦', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('ow > 15'), '英雄识别仍限制在 11 号位以内');
  assert.ok(!c.includes('ow > 11'), '不应再保留 11 号位上限');
});

test('V6.0.93 界面只有自动连按 8 次 F1 开关，没有时间输入框', () => {
  const h = read('src/index.html');
  assert.ok(h.includes('id="allyAutoF1Check"'), '缺少自动 F1 开关');
  assert.ok(h.includes('自动连按 8 次 F1'), '界面文案未改成 8 次');
  assert.ok(!h.includes('id="allyAutoF1Delay"'), '不应再有自动 F1 时间输入框');
  assert.ok(!h.includes('min="50" max="160"'), '不应再有 50~160 秒范围');
  assert.ok(h.includes('id="allyAutoF1State"'), '缺少自动 F1 状态显示');
  const r = read('src/renderer.js');
  assert.ok(r.includes('autoF1: want'), '界面未接后端开关');
  assert.ok(!r.includes('allyPatch({ autoF1Delay: n })'), '界面不应再提交自动 F1 时间');
});

test('V6.0.93 改键回到 V6.0.66 的稳定实现，只保留启动判重与切换热键兜底', () => {
  const c = read('src/csrc/war3key.c');
  assert.ok(c.includes('if (g_mutex && GetLastError() == ERROR_ALREADY_EXISTS && self_instance_alive()) return 0;'), '缺少单实例判重兜底');
  assert.ok(c.includes('static int self_instance_alive(void)'), '缺少同名进程判重实现');
  // 切换方案热键：Alt+F6 常被输入法/平台占用，注册失败要自动换备用组合
  assert.ok(c.includes('g_switchHotkeyOk = RegisterHotKey(NULL, 1, g_switchMod, g_switchKey) ? 1 : 0;'), '缺少切换热键注册结果判定');
  assert.ok(c.includes('static const UINT altKeys[3] = { VK_F7, VK_F6, VK_F5 };'), '缺少备用切换键');
  // 键盘钩子保持 6.0.66 的简洁判定：注入键与前台判定各一行，不再有额外诊断分支
  assert.ok(c.includes('if (p->flags & LLKHF_INJECTED) return CallNextHookEx(NULL, nCode, wParam, lParam);'), '钩子注入过滤被改动');
  assert.ok(c.includes('if (!isWar3Foreground()) return CallNextHookEx(NULL, nCode, wParam, lParam);'), '前台判定被改动');
  assert.ok(!c.includes('diag_key_decision'), '不应保留逐键诊断逻辑');
  assert.ok(!c.includes('war3_window_active'), '不应保留过渡窗口判定');
});

test('V6.0.93 版本号、更新日志与禁用词', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.101');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.101');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.101');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.101'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.3'));
  // 文案红线：不得出现“作者”，统一自称“我”
  const idx = read('src/index.html');
  assert.ok(!idx.includes('作者'));
});


