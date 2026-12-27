const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const SOURCES = ['src/csrc/war3ally.c'];

test('V6.0.101 按 owner 号位分组识别队友，不再用 0x248 的 0x2 位', () => {
  for (const p of SOURCES) {
    const c = read(p);
    assert.ok(c.includes('static int g_distinctOwners = 0;'), p + ' 缺少本局不同 owner 计数');
    assert.ok(c.includes('static int g_teamSize = 5;'), p + ' 缺少每边人数');
    assert.ok(c.includes('static int owner_team(uint32_t ow)'), p + ' 缺少 owner 分组函数');
    assert.ok(c.includes('g_teamSize = (g_distinctOwners >= 12) ? 6 : 5;'), p + ' 队伍大小必须固定 5v5 / 6v6，不能按当前扫到的最大 owner 均分');
    assert.ok(!c.includes('g_maxHeroOwner - base + 1'), p + ' 不得再用“最大 owner 均分”的旧算法');
    assert.ok(!c.includes('REL_ENEMY_MASK'), p + ' 不可再用“敌我关系掩码”的错误假设');
    assert.ok(!c.includes('unit_is_ally_rel'), p + ' 已废弃的己方判定函数必须删除');
  }
});

test('V6.0.93 第一次识别即永久锁定，绝不允许手动换边到对方阵营', () => {
  for (const p of SOURCES) {
    const c = read(p);
    assert.ok(c.includes('static int g_sideLocked = 0;'), p + ' 缺少阵营锁定标记');
    assert.ok(c.includes('if (!g_sideLocked) {'), p + ' 缺少首次锁定分支');
    assert.ok(c.includes('g_sideLocked = 1;'), p + ' 首次识别后必须置位锁定');
    assert.ok(c.includes('if (owner_team(ow) != g_myOwnerSide) return 0;'), p + ' 锁定后敌方单位必须直接忽略');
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
    assert.ok(c.includes('#define TRUST_WINDOW_MS 31000ULL'), p + ' 缺少开局 31 秒可信窗口');
    assert.ok(c.includes('#define DOUBLE_F1_MIN_MS 100ULL'), p + ' 缺少双击 F1 最短间隔');
    assert.ok(c.includes('#define DOUBLE_F1_MS     800ULL'), p + ' 缺少双击 F1 最长间隔');
    assert.ok(c.includes('static int poll_selection_trust(void)'), p + ' 缺少选中来源可信度采样');
    assert.ok(c.includes('GetAsyncKeyState(VK_F1)'), p + ' 必须只监听 F1');
    assert.ok(c.includes('double F1 detected'), p + ' 必须识别连续两次 F1');
    assert.ok(c.includes('selection changed by mouse'), p + ' 鼠标点击产生的选中必须被忽略');
    assert.ok(c.includes('selection changed without local proof'), p + ' 没有本机英雄证据的选中变化必须被忽略');
    assert.ok(!c.includes('if (cur && cur != g_f1SelAtFirst) trustedNow = 1;'), p + ' 不得因为“选中变了”就直接信任');
    assert.ok(c.includes('selection_is_local_proof'), p + ' 必须校验本机英雄证据');
    assert.ok(!c.includes('TAVERN_CAND_MAX'), p + ' 必须删除酒馆候选数量限制');
    assert.ok(!c.includes('tavern_candidate_match'), p + ' 必须删除酒馆候选匹配');
    assert.ok(!c.includes('g_tavernSide'), p + ' 必须删除酒馆阵营筛选');
    assert.ok(!c.includes('g_autoHero'), p + ' 必须删除“游戏自动选中英雄”推断');
    assert.ok(!c.includes('hero born near tavern'), p + ' 不得再用出生点/酒馆位置筛选英雄');
    assert.ok(c.includes('double F1 accepted: selected hero'), p + ' 双击 F1 必须接受任意合法英雄');
    assert.ok(c.includes('if (!(r32(p + 0x20) & 0x1000u)) return 0;'), p + '开面板必须校验“选中是合法英雄”');
    assert.ok(c.includes('ownerSide = owner_team(ow);'), p + '开面板必须判定英雄阵营');
    assert.ok(c.includes('if (owner_team(ow) != g_myOwnerSide) return 0;'), p + '本机英雄锚定后只接受同一 owner 半区');
    assert.ok(c.includes('team=%d'), p + ' 接受英雄日志要带队伍分组');
    assert.ok(c.includes('give up: 31s game-time window ended without opening panel'), p + ' 31 秒内没开启必须整局放弃');
    assert.ok(c.includes('static int g_mapEntered'), p + ' 缺少进图标记');
    assert.ok(c.includes('map entered: game-time window starts'), p + ' 进图计时起点必须有日志');
    assert.ok(c.includes('static int is_hero_ptr(uint32_t p)'), p + ' 缺少英雄指针校验');
    assert.ok(!c.includes('double F1 on already-selected hero'), p + ' 不得把未变化的选中直接当成自己');
    assert.ok(!c.includes('unchanged selection'), p + ' 不应再依赖“未变化的选中”');
    assert.ok(c.includes('static int g_gaveUp'), p + ' 缺少本局放弃标记');
    assert.ok(c.includes('本局未在进图后 30 秒内连续按两次 F1') || c.includes('本局未在进图后 30 秒内\\n连按两次 F1'), p + ' 缺少超时提示文案');
    assert.ok(!c.includes('很抱歉，本局未在进图后 30 秒内'), p + ' 归零提示不应再有“很抱歉”');
    assert.ok(!c.includes('谢谢理解'), p + ' 不应再出现“谢谢理解”');
    assert.ok(!c.includes('(no mouse)'), p + ' 不可再用“没鼠标就算可信”的旧判定');
    assert.ok(!c.includes('fkey_select_seen'), p + ' 旧的 F1~F4 单击判定必须删除');
    assert.ok(c.includes('if (!trusted) return 0;'), p + ' 不可信来源不得锁定阵营');
    assert.ok(c.includes('mouse_clicked_since_last_poll'), p + ' 必须识别两拍之间的短促点击');
    assert.ok(c.includes('WH_MOUSE_LL'), p + ' 必须用低级鼠标钩子稳定识别点击');
    assert.ok(c.includes('mouse_click_hook'), p + ' 缺少鼠标点击钩子');
    assert.ok(c.includes('if (g_mySide < 0 && g_myOwnerSide < 0) {') && c.includes('nCand = 0;'), p + ' 未锁定时必须整体隐藏');
    assert.ok(c.includes('if (g_myOwnerSide >= 0) {') && c.includes('owner_team(ow) != g_myOwnerSide'), p + ' 归并时必须按阵营位/owner 兜底过滤');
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
    assert.ok(c.includes('static int side_lock_load(DWORD pid, int *side, uint32_t *owner, int *teamSize)'), p + ' 缺少锁定还原函数');
    assert.ok(c.includes('restore lock mySide='), p + ' 还原锁定必须有日志');
    assert.ok(c.includes('side_lock_clear();'), p + ' 一局结束必须清除本机锁定记录');
    assert.ok(c.includes('if (fp != (uint32_t)pid) return 0;'), p + ' 进程号不匹配的旧锁定必须作废');
  }
});

test('V6.0.93 版本号、更新日志与禁用词', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.101');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.101');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.101');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.101'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.3'));
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏', '计费', '购买']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});



