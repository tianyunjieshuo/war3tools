const assert = require('assert');
const fs = require('fs');
const path = require('path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('V6.0.86 大招槽位按英雄等级兜底判已学，不再出现“有大招却显示无”', () => {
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

test('V6.0.86 自动连按 6 次 F1：组件有开关、延迟范围与逐拍发送', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('#define AUTO_F1_MIN_SEC 50'), '缺少自动 F1 最短 50 秒');
  assert.ok(c.includes('#define AUTO_F1_MAX_SEC 160'), '缺少自动 F1 最长 160 秒');
  assert.ok(c.includes('static int g_autoF1 = 0;'), '缺少自动 F1 开关变量');
  assert.ok(c.includes('static int g_autoF1DelaySec = 50;'), '缺少自动 F1 默认 50 秒');
  assert.ok(c.includes('static void auto_f1_tick(void)'), '缺少自动 F1 触发函数');
  assert.ok(c.includes('auto_f1_tick();'), '主循环未调用自动 F1');
  // 必须逐拍发 6 下 F1（间隔约 200ms），不能只按一下
  assert.ok(c.includes('#define AUTO_F1_TAPS 6'), '自动 F1 次数不是 6');
  assert.ok(c.includes('#define AUTO_F1_GAP_MS 200'), '自动 F1 间隔不是 200ms');
  assert.ok(c.includes('g_autoF1Stage = 1;'), '缺少第一拍状态');
  assert.ok(c.includes('g_autoF1NextAt = now + AUTO_F1_GAP_MS;'), '缺少逐拍间隔');
  assert.ok(c.includes('if (g_autoF1Stage > 0 && g_autoF1Stage < AUTO_F1_TAPS)'), '缺少逐拍推进');
  assert.ok(c.includes('[side] auto F1 x%d sent'), '缺少发送日志');
  // SET 指令必须能下发开关与延迟
  assert.ok(c.includes('strcmp(k, "autof1") == 0'), 'SET 未解析 autof1');
  assert.ok(c.includes('strcmp(k, "autof1delay") == 0'), 'SET 未解析 autof1delay');
  // 只在游戏前台、且已选中单位时才发键，避免读图/选人前空按
  assert.ok(c.includes('if (!ally_foreground_is_game()) { g_autoF1NextAt = now + 3000; return; }'), '缺少前台判定');
  assert.ok(c.includes('if (!read_selected_unit()) { g_autoF1NextAt = now + 3000; return; }'), '缺少选中单位判定');
  // 已经锁定阵营 / 已放弃本局时不再发键
  assert.ok(c.includes('if (g_sideLocked || g_gaveUp) return;'), '缺少锁定/放弃后的退出');
});

test('V6.0.86 主进程下发 autof1 字段并限制 50~160 秒', () => {
  const m = read('src/main.js');
  assert.ok(m.includes("'|autof1=' + (a.autoF1 ? 1 : 0) + '|autof1delay=' + clampAutoF1Delay(a.autoF1Delay)"), 'SET 行缺少 autof1 字段');
  assert.ok(m.includes('function clampAutoF1Delay(v)'), '缺少延迟夹取函数');
  assert.ok(m.includes('if (n < 50) n = 50;'), '延迟下限不是 50');
  assert.ok(m.includes('if (n > 160) n = 160;'), '延迟上限不是 160');
  assert.ok(m.includes("if ('autoF1' in patch)"), '配置补丁未处理 autoF1');
  assert.ok(m.includes("if ('autoF1Delay' in patch) a.autoF1Delay = clampAutoF1Delay(patch.autoF1Delay);"), '配置补丁未处理 autoF1Delay');
  // 关闭队友大招时同步关闭自动 F1
  assert.ok(m.includes('a.screenshotHide = false; a.autoF1 = false;'), '关闭队友大招时未同步关闭自动 F1');
  // 默认配置
  const d = read('src/lib/config-defaults.js');
  assert.ok(d.includes('autoF1: false,'), '默认配置缺少 autoF1');
  assert.ok(d.includes('autoF1Delay: 50,'), '默认配置缺少 autoF1Delay');
});

test('V6.0.86 界面有自动连按 6 次 F1 的开关与秒数输入框', () => {
  const h = read('src/index.html');
  assert.ok(h.includes('id="allyAutoF1Check"'), '缺少自动 F1 开关');
  assert.ok(h.includes('自动连按 6 次 F1'), '界面文案未改成 6 次');
  assert.ok(h.includes('id="allyAutoF1Delay"'), '缺少自动 F1 秒数输入框');
  assert.ok(h.includes('min="50" max="160"'), '秒数输入框范围不是 50~160');
  assert.ok(h.includes('id="allyAutoF1State"'), '缺少自动 F1 状态显示');
  const r = read('src/renderer.js');
  assert.ok(r.includes('api.setAllyUlt') && r.includes('autoF1: want'), '界面未接后端开关');
  assert.ok(r.includes("allyPatch({ autoF1Delay: n })"), '界面未接后端延迟');
});

test('V6.0.86 改键回到 V6.0.66 的稳定实现，只保留启动判重与切换热键兜底', () => {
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

test('V6.0.86 版本号、更新日志与禁用词', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.86');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.86');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.86');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.86'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.86（当前版本）'));
  // 文案红线：不得出现“作者”，统一自称“我”
  const idx = read('src/index.html');
  assert.ok(!idx.includes('作者'));
});