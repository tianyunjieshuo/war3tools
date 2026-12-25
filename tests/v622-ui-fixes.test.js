const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p));
const merit = require('../src/lib/merit');

test('V6.0.26 兑换中心赞助卡片扩展为 100/300/666/6666/66666/666666 六档（仍使用“赞助”措辞）', () => {
  const js = read('src/renderer.js').toString('utf8');
  const css = read('src/style.css').toString('utf8');
  const html = read('src/index.html').toString('utf8');
  assert.ok(js.includes('const tiers = Array.isArray(m.sponsors) ? m.sponsors : [];'));
  assert.ok(js.includes("sponsor.innerHTML = tiers.map"));
  assert.ok(js.includes('data-sponsor-amount="'));
  assert.ok(js.includes("amount.toLocaleString('en-US')"));
  assert.ok(!js.includes('class="sponsor-cta"'));
  assert.ok(js.includes("tier.amount.toLocaleString('en-US') + ' 功勋值（添加后备注"));
  assert.ok(js.includes("添加后备注「' + tier.amount + '」，赞助后我会签发对应功勋码"));
  assert.ok(css.includes('.sponsor-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }'));
  assert.ok(css.includes('.sponsor-card.sponsor-666666'));
  assert.ok(html.includes('点击下方对应卡片联系微信'));
  assert.ok(!html.includes('联系微信购买'));
});

test('V6.0.22 消耗明细：赠送时长改名可用时长，删除已付未用框，精简今日剩余说明', () => {
  const js = read('src/renderer.js').toString('utf8');
  const css = read('src/style.css').toString('utf8');
  assert.ok(js.includes("{ k: '可用时长'"));
  assert.ok(!js.includes("{ k: '赠送时长'"));
  assert.ok(!js.includes("{ k: '已付未用'"));
  assert.ok(js.includes('balanceBuyHours = Math.round(balanceCanBuyMs / 3600000)'));
  assert.ok(js.includes("meritFmtHour(freePlayable) + ' + 可以用功勋值兑换' + balanceBuyHours + '个小时'"));
  assert.ok(!js.includes("'赠送 ' + meritFmtHour(freePlayable)"));
  assert.ok(!js.includes("已预付 ' + meritFmtHour(coveredRemain)"));
  assert.ok(css.includes('.merit-usage-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }'));
});

test('V6.0.22 Toast 使用 ID 级高对比样式，覆盖自定义全部文字颜色后仍清晰可读', () => {
  const css = read('src/style.css').toString('utf8');
  assert.ok(css.includes('html body #toast,'));
  assert.ok(css.includes('html body #toast *'));
  assert.ok(css.includes('color: #fff3df !important;'));
  assert.ok(css.includes('background: #2a160c !important;'));
});

test('V6.0.22 功勋加成（最高 +300%）只加快获取速度，不会突破每日 180 功勋上限', () => {
  const DAY1 = new Date(2026, 11, 19, 12, 0, 0).getTime();
  const MIN = 60 * 1000;
  const s = merit.createDefaultMeritState(DAY1);
  s.achievements = ['year_8'];
  assert.equal(merit.bonusPercent(s), 300);
  let t = DAY1;
  for (let i = 0; i < 90; i++) {
    t += MIN;
    merit.tickMerit(s, { now: t, deltaMs: MIN, countingRuntime: true });
  }
  assert.equal(s.todayEarned, 180);
  const balanceAtCap = s.balance;
  for (let i = 0; i < 60; i++) {
    t += MIN;
    merit.tickMerit(s, { now: t, deltaMs: MIN, countingRuntime: true });
  }
  assert.equal(s.todayEarned, 180);
  assert.equal(s.balance, balanceAtCap);
  assert.ok(s.balance <= 60 + 180 + 1e-6);
});