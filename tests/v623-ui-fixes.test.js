const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const merit = require('../src/lib/merit');
const meritCredential = require('../src/lib/merit-credential');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.23 数据解锁门槛为累计活跃满 3 年（1095 天）', () => {
  assert.equal(merit.CREDENTIAL_UNLOCK_ACTIVE_DAYS, 1095);
  const now = Date.parse('2026-12-20T08:00:00+08:00');
  const young = merit.meritSummary(merit.normalizeMeritState({ activeDays: 1094 }, now));
  const old = merit.meritSummary(merit.normalizeMeritState({ activeDays: 1095 }, now));
  assert.equal(young.credentialUnlockDays, 1095);
  assert.equal(young.credentialUnlocked, false);
  assert.equal(old.credentialUnlocked, true);
});

test('V6.0.23 凭证文件会保留累计活跃天数，供导入侧校验 2 年门槛', () => {
  const state = merit.normalizeMeritState({ activeDays: 730, balance: 123.456 }, Date.parse('2026-12-20T08:00:00+08:00'));
  const text = meritCredential.buildMeritCredential(state, { appVersion: '6.0.23', exportedAt: '2026-12-20T08:00:00.000Z' });
  const parsed = meritCredential.parseMeritCredential(text, undefined, Date.parse('2026-12-20T08:00:00+08:00'));
  assert.equal(parsed.ok, true);
  assert.ok(parsed.merit.activeDays >= 730);
});

test('V6.0.23 兑换页面：删除 Ed25519 说明、赞助/投稿整块可一键隐藏显示', () => {
  const html = readText('src/index.html');
  const js = readText('src/renderer.js');
  const css = readText('src/style.css');
  assert.ok(!html.includes('功勋码由作者使用 Ed25519 签名离线签发'));
  assert.ok(html.includes('每张只能使用一次。已兑换：<b id="meritRedeemedCount">0</b> 张。'));
  assert.ok(html.includes('id="shopCodeExtraToggleBtn"'));
  assert.ok(html.includes('id="shopCodeExtraBlock"'));
  assert.ok(html.includes('id="shopSponsorTiers"'));
  assert.ok(html.includes('id="shopContributionList"'));
  assert.ok(html.indexOf('id="shopSponsorTiers"') < html.indexOf('id="shopContributionList"'));
  assert.ok(js.includes("extraBlock.classList.toggle('is-hidden')"));
  assert.ok(js.includes("hidden ? '显示说明' : '隐藏说明'"));
  assert.ok(css.includes('.shop-code-extra.is-hidden { display: none !important; }'));
});

test('V6.0.23 截图隐藏括号说明纳入队友大招页一键隐藏说明文字', () => {
  const css = readText('src/style.css');
  assert.ok(css.includes('body.ally-desc-hidden #tab-allyult .ally-shot-explain') || css.includes('body.ally-desc-hidden #tab-allyult .merit-medal-note'));
});

test('V6.0.23 按钮栏移到队友大招监控标题下方、显示/隐藏热键上方', () => {
  const html = readText('src/index.html');
  const titlePos = html.indexOf('data-i18n="ally.title"');
  const actionsPos = html.indexOf('class="merit-actions ally-merit-actions"');
  const hotkeyPos = html.indexOf('data-i18n="ally.hotkey"');
  const meritCardPos = html.indexOf('id="meritCard"');
  assert.ok(titlePos > 0 && actionsPos > 0 && hotkeyPos > 0 && meritCardPos > 0);
  assert.ok(titlePos < actionsPos && actionsPos < hotkeyPos && hotkeyPos < meritCardPos);
  assert.equal(html.indexOf('id="meritShopBtn"', meritCardPos), -1);
  assert.ok(html.includes('id="meritExportBtn" type="button">********</button>'));
  assert.ok(html.includes('id="meritImportBtn" type="button">********</button>'));
  assert.ok(!html.includes('merit-credential-hint'));
});

test('V6.0.23 未满 2 年凭证按钮显示 ******** 且导出不可点击，导入走凭证自身年限校验', () => {
  const js = readText('src/renderer.js');
  const main = readText('src/main.js');
  assert.ok(js.includes('function renderMeritCredentialButtons'));
  assert.ok(js.includes("exp.textContent = unlocked ? '📜 导出功勋数据' : '********'"));
  assert.ok(js.includes('exp.disabled = !unlocked'));
  assert.ok(js.includes("imp.textContent = unlocked ? '📥 导入功勋数据' : '********'"));
  assert.ok(js.includes("if (exp.classList.contains('credential-masked')) return;"));
  assert.ok(main.includes('exportActiveDays < meritLib.CREDENTIAL_UNLOCK_ACTIVE_DAYS'));
  assert.ok(main.includes('return { ok: false, locked: true };'));
  assert.ok(main.includes('importActiveDays < meritLib.CREDENTIAL_UNLOCK_ACTIVE_DAYS'));
  assert.ok(main.includes("return { ok: false, error: '数据文件无效' };"));
});

test('V6.0.23 浅色模式 10 套外观各有独立配色，避免切换外观无视觉变化', () => {
  const css = readText('src/style.css');
  for (const id of ['classic', 'iron', 'forest', 'frost', 'arcane', 'sunwell', 'dragon', 'sky', 'void', 'supreme']) {
    assert.ok(css.includes(`html[data-theme="light"][data-skin="${id}"]`), `缺少浅色皮肤 ${id}`);
  }
  assert.ok(css.includes('html[data-theme="light"][data-skin] .shop-buy-btn:not(.poor):not(:disabled)'));
  assert.ok(css.includes('html[data-theme="light"][data-skin] .titlebar'));
});

test('V6.0.23 商店渲染签名不再包含精确余额，只在买得起状态变化时重建', () => {
  const js = readText('src/renderer.js');
  assert.ok(js.includes('skins.map((s) => [s.id, !!s.owned, !!s.equipped, !!s.free, !s.owned && !s.free && balance >= s.price])'));
  assert.ok(js.includes('titles.map((t) => [t.id, !!t.owned, !!t.equipped, !t.owned && balance >= t.price])'));
  assert.ok(js.includes('shopMedals.map((x) => [x.id, !!x.owned, !x.owned && balance >= x.price])'));
  assert.ok(!js.includes('balance, m.redeemedCount || 0'));
});

test('当前版本号已统一为 6.0.33', () => {
  assert.equal(JSON.parse(readText('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(readText('version.json')).version, '6.0.93');
  assert.ok(readText('src/index.html').includes('当前版本：V6.0.93'));
  assert.ok(readText('src/assets/CHANGELOG.txt').includes('V6.0.93（当前版本）'));
});

