const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const merit = require('../src/lib/merit');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.24 未满 2 年时导入凭证按钮也彻底禁用，点击不弹确认框、主进程不弹文件框', () => {
  const js = readText('src/renderer.js');
  const main = readText('src/main.js');
  assert.ok(js.includes('imp.disabled = !unlocked;'));
  assert.ok(js.includes("if (imp.disabled || imp.classList.contains('credential-masked')) return;"));
  assert.ok(js.includes('if (meritCurrent) renderMeritCredentialButtons(meritCurrent);'));
  assert.ok(!js.includes('imp.disabled = false;'));
  const guardPos = main.indexOf('localActiveDays < meritLib.CREDENTIAL_UNLOCK_ACTIVE_DAYS');
  const dialogPos = main.indexOf("dialog.showOpenDialog(mainWindow", main.indexOf("ipcMain.handle('import-merit-credential'"));
  assert.ok(guardPos > 0 && dialogPos > 0 && guardPos < dialogPos, '本机未解锁校验必须在打开文件选择框之前');
  assert.ok(!main.includes('log(\'INFO\', `[功勋] 导入凭证未解锁'));
});

test('V6.0.24 删除“方便录制教程”等目的性说明，仅保留操作反馈', () => {
  for (const p of ['src/renderer.js', 'src/index.html', 'src/style.css', 'src/assets/CHANGELOG.txt']) {
    const text = readText(p);
    assert.ok(!text.includes('录制教程'), p + ' 不应再出现“录制教程”');
    assert.ok(!text.includes('方便录制'), p + ' 不应再出现“方便录制”');
  }
  const js = readText('src/renderer.js');
  assert.ok(js.includes("showToast(hidden ? '已隐藏说明文字' : '已恢复显示说明文字');"));
});

test('V6.0.24 自动兑换开关禁用绿色，改为橙金色', () => {
  const css = readText('src/style.css');
  assert.ok(!css.includes('#15803d'));
  assert.ok(!css.includes('#0b5226'));
  assert.ok(css.includes('.merit-auto-toggle.on { background: linear-gradient(90deg, #b8340a, #ff7a1a);'));
  assert.ok(css.includes('html[data-theme="light"] .merit-auto-toggle.on { background: linear-gradient(90deg, #b3460a, #d9620f);'));
});

test('V6.0.24 勋章展示名称等文字去除阴影发糊，提升渲染清晰度', () => {
  const css = readText('src/style.css');
  assert.ok(css.includes('.medal-showcase-name { position: relative; font-size: 24px; font-weight: 900; letter-spacing: 2px; color: #ffe2a0; text-shadow: none; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }'));
  assert.ok(css.includes('.medal-showcase-desc, .medal-showcase-tier, .medal-showcase-state, .merit-medal-name, .merit-shopmedal-name, .shop-medal-name, .merit-ach-name { text-shadow: none;'));
  assert.ok(!css.includes('text-shadow: 0 2px 0 rgba(0,0,0,.55), 0 0 18px rgba(255,170,50,.55)'));
});

test('V6.0.24 兑换中心消费立刻记录到今日消耗日志，跨天归档进 30 天历史，导入凭证合并保留', () => {
  const day0 = Date.parse('2026-12-20T08:00:00+08:00');
  const s = merit.createDefaultMeritState(day0);
  s.balance = 6000;
  const r = merit.buyShopItem(s, 'iron', day0 + 5000);
  assert.equal(r.ok, true);
  assert.equal(s.todayShopLog.length, 1);
  assert.equal(s.todayShopLog[0].cost, r.item.price);
  assert.equal(s.todayShopLog[0].itemName, r.item.name);
  assert.equal(s.todayShopLog[0].balanceAfter, s.balance);
  const sum = merit.meritSummary(s);
  assert.equal(sum.todayShopLog.length, 1);
  assert.equal(sum.todayShopLog[0].itemName, r.item.name);

  // 跨天：今日兑换消费归档到 usageHistory.spends，今日日志清空
  merit.tickMerit(s, { now: day0 + 24 * 60 * 60 * 1000, deltaMs: 0, countingRuntime: false, allyActive: false });
  assert.equal(s.todayShopLog.length, 0);
  const sum2 = merit.meritSummary(s);
  assert.equal(sum2.usageHistory.length, 1);
  assert.equal(sum2.usageHistory[0].date, merit.beijingDateKey(day0));
  assert.equal(sum2.usageHistory[0].spends.length, 1);
  assert.equal(sum2.usageHistory[0].spends[0].itemName, r.item.name);

  // 导入凭证时同一天兑换记录取并集，不丢消费历史
  const cur = merit.createDefaultMeritState(day0);
  cur.usageHistory = [{ date: '2026-12-19', usageMs: 0, charged: 0, logs: [], spends: [{ at: day0 - 1000, cost: 5400, balanceAfter: 600, itemName: '外观A', kind: 'skin' }] }];
  const imported = merit.createDefaultMeritState(day0);
  imported.usageHistory = [{ date: '2026-12-19', usageMs: 0, charged: 0, logs: [], spends: [{ at: day0 - 2000, cost: 800, balanceAfter: 200, itemName: '称号B', kind: 'title' }] }];
  const merged = merit.mergeImportedMerit(cur, imported, day0);
  assert.equal(merged.usageHistory.length, 1);
  assert.equal(merged.usageHistory[0].spends.length, 2);
});

test('V6.0.24 消耗历史界面实时展示今日使用与兑换记录，不再只显示“更早的”归档', () => {
  const js = readText('src/renderer.js');
  assert.ok(js.includes('const todaySpends = Array.isArray(m.todayShopLog) ? m.todayShopLog : [];'));
  assert.ok(js.includes('const hasTodayRecord = !!todayKey && (todayLive.usageMs > 0'));
  assert.ok(js.includes('function meritSpendRowHtml(e)'));
  assert.ok(js.includes("mainParts.push('兑换「' + (spends[0].itemName || '商品') + '」');"));
  assert.ok(js.includes("天消耗历史（共 ' + days.length + ' 天有记录"));
  assert.ok(!js.includes('暂无更早的消耗记录'));
});