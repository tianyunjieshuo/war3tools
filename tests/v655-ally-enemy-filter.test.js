const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const SOURCES = ['src/csrc/war3ally.c', 'docs/队友大招完整源码备份_含123技能/war3ally.c'];

test('V6.0.93 按真实阵营分边（0x2 位），不再把阵营位当成敌我关系', () => {
  for (const p of SOURCES) {
    const c = read(p);
    assert.ok(c.includes('#define SIDE_B_BIT 0x2u'), p + ' 缺少阵营位定义');
    assert.ok(c.includes('#define SIDE_NEUTRAL_MASK 0x8u'), p + ' 缺少中立敌对位定义');
    assert.ok(c.includes('static int unit_side(uint32_t addr)'), p + ' 缺少阵营判定函数');
    assert.ok(c.includes('uint32_t rel = r32(addr + 0x248u);'), p + ' 阵营位应读 CUnit+0x248');
    assert.ok(!c.includes('REL_ENEMY_MASK'), p + ' 不可再用“敌我关系掩码”的错误假设');
    assert.ok(!c.includes('unit_is_ally_rel'), p + ' 已废弃的己方判定函数必须删除');
    assert.ok(!c.includes('read_ui_local_owner'), p + ' 不可再依赖界面面板 +4 编号');
  }
});

test('V6.0.93 第一次识别即永久锁定，绝不允许手动换边到对方阵营', () => {
  for (const p of SOURCES) {
    const c = read(p);
    assert.ok(c.includes('static int g_sideLocked = 0;'), p + ' 缺少阵营锁定标记');
    assert.ok(c.includes('if (!g_sideLocked) {'), p + ' 缺少首次锁定分支');
    assert.ok(c.includes('g_sideLocked = 1;'), p + ' 首次识别后必须置位锁定');
    assert.ok(c.includes('if (g_mySide != side) return 0;'), p + ' 锁定后敌方单位必须直接忽略');
    assert.ok(!c.includes('re-lock by F1'), p + ' 锁定后绝不允许被 F1 改判到敌方阵营');
    assert.ok(!c.includes('BTN_SIDE_INDEX'), p + ' 必须删除“换边”按钮');
    assert.ok(!c.includes('g_mySideManual'), p + ' 必须删除手动指定阵营的状态');
    assert.ok(!c.includes('g_sideVotes'), p + ' 必须删除阵营计票（会随点选漂移）');
    assert.ok(c.includes('#define BTN_COUNT 8'), p + ' 按钮数量应恢复为 8 个');
  }
});

test('只认进图后 30 秒内连续两次 F1，超时整局放弃', () => {
  for (const p of SOURCES) {
    const c = read(p);
    assert.ok(c.includes('#define SIDE_LOCK_TIMEOUT_MS 600000ULL'), p + ' 缺少 10 分钟识别超时');
    assert.ok(c.includes('#define TRUST_WINDOW_MS 30000ULL'), p + ' 缺少开局 30 秒可信窗口');
    assert.ok(c.includes('#define DOUBLE_F1_MIN_MS 100ULL'), p + ' 缺少双击 F1 最短间隔');
    assert.ok(c.includes('#define DOUBLE_F1_MS     800ULL'), p + ' 缺少双击 F1 最长间隔');
    assert.ok(c.includes('static int poll_selection_trust(void)'), p + ' 缺少选中来源可信度采样');
    assert.ok(c.includes('GetAsyncKeyState(VK_F1)'), p + ' 必须只监听 F1');
    assert.ok(c.includes('double F1 detected'), p + ' 必须识别连续两次 F1');
    assert.ok(c.includes('selection changed by mouse'), p + ' 鼠标点击产生的选中必须被忽略');
    assert.ok(c.includes('selection changed without double-F1'), p + ' 非双击 F1 引起的选中变化必须被忽略');
    assert.ok(c.includes('give up: 30s active window ended without double-F1'), p + ' 30 秒内没双击 F1 必须整局放弃');
    assert.ok(c.includes('static int g_mapEntered'), p + ' 缺少进图标记');
    assert.ok(c.includes('map entered: 30s active window starts'), p + ' 进图计时起点必须有日志');
    assert.ok(c.includes('static int is_hero_ptr(uint32_t p)'), p + ' 缺少英雄指针校验');
    assert.ok(c.includes('double F1 on already-selected hero'), p + ' 开局英雄已被自动选中时才算可信');
    assert.ok(c.includes('static int g_gaveUp'), p + ' 缺少本局放弃标记');
    assert.ok(c.includes('本局未在进图后 30 秒内连续按两次 F1'), p + ' 缺少客气提示文案');
    assert.ok(c.includes('抱歉'), p + ' 提示要客气');
    assert.ok(!c.includes('(no mouse)'), p + ' 不可再用“没鼠标就算可信”的旧判定');
    assert.ok(!c.includes('fkey_select_seen'), p + ' 旧的 F1~F4 单击判定必须删除');
    assert.ok(c.includes('if (!trusted) return 0;'), p + ' 不可信来源不得锁定阵营');
    assert.ok(c.includes('mouse_clicked_since_last_poll'), p + ' 必须识别两拍之间的短促点击');
    assert.ok(c.includes('if (g_mySide < 0) {\n        nCand = 0;'), p + ' 未锁定时必须整体隐藏');
    assert.ok(c.includes('if (g_mySide < 0 || unit_side(a) != g_mySide) continue;'), p + ' 归并时必须按我方阵营过滤');
    assert.ok(c.includes('g_nHeroes > 0 && g_bounds.valid;'), p + ' 小地图应只依赖己方清单');
  }
});

test('V6.0.93 界面里不再出现“作者”，统一用“我”或“博主”', () => {
  const html = read('src/index.html');
  const renderer = read('src/renderer.js');
  const i18n = read('src/i18n.js');
  for (const src of [html, renderer, i18n]) assert.ok(!src.includes('作者'), '界面文案不应再出现“作者”');
  assert.ok(html.includes('关注我'), '页脚应显示“关注我”');
  assert.ok(html.includes('粘贴我发放的功勋码'), '兑换输入框应显示“我发放的功勋码”');
  const css = read('src/style.css');
  assert.ok(css.includes('.merit-machine-row { display: flex; align-items: center; gap: 16px;'), '印记卡片应改为紧凑自适应布局');
  assert.ok(!css.includes('.merit-qr-cap'), '二维码下方不应再有任何文字样式');
  assert.ok(!css.includes('.merit-qr-sub'), '二维码下方不应再有任何文字样式');
});

test('V6.0.93 同一局重连不改判，只有退回主菜单才允许下一局重新识别', () => {
  for (const p of SOURCES) {
    const c = read(p);
    assert.ok(c.includes('static DWORD g_lockPid = 0;'), p + ' 缺少锁定归属进程');
    assert.ok(c.includes('static int g_lockSide = -1, g_lockOwner = 0;'), p + ' 缺少锁定快照');
    assert.ok(c.includes('if (g_lockPid && pid == g_lockPid && g_sideLocked) {'), p + ' 同进程重连必须保留锁定');
    {
      const resetAt = c.indexOf('if (!(g_lockPid && pid == g_lockPid))');
      const keepAt = c.indexOf('if (g_lockPid && pid == g_lockPid && g_sideLocked)');
      assert.ok(resetAt >= 0, p + ' 缺少同进程重连保护判断');
      assert.ok(keepAt > resetAt, p + ' 必须先判断同进程再清状态，不能先清空锁定');
    }
    assert.ok(c.includes('keep lock mySide='), p + ' 重连保留锁定必须有日志');
    assert.ok(c.includes('unlock after game over (empty 25s)'), p + ' 一局结束才允许解锁');
    assert.ok(c.includes('if (!g_proc) attach_war3();'), p + ' 不得因窗口句柄瞬时丢失而重复连接');
    assert.ok(!c.includes('if (!g_proc || !IsWindow(g_gameWnd)) attach_war3();'), p + ' 旧的重复连接写法必须删除');
    assert.ok(c.includes('g_lockPid = g_pid;'), p + ' 锁定时必须记录进程号');
    assert.ok(c.includes('side_lock_save();'), p + ' 锁定必须落盘，组件重启后可还原');
    assert.ok(c.includes('static int side_lock_load(DWORD pid, int *side, uint32_t *owner)'), p + ' 缺少锁定还原函数');
    assert.ok(c.includes('restore lock mySide='), p + ' 还原锁定必须有日志');
    assert.ok(c.includes('side_lock_clear();'), p + ' 一局结束必须清除本机锁定记录');
    assert.ok(c.includes('if (fp != (uint32_t)pid) return 0;'), p + ' 进程号不匹配的旧锁定必须作废');
  }
});

test('V6.0.93 版本号、更新日志与禁用词', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.93');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.93'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏', '计费', '购买']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});



