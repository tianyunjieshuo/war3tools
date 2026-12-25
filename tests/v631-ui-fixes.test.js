const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const merit = require(path.join(root, 'src/lib/merit.js'));

test('V6.0.31 免责声明精简为两句文案并同步四种语言', () => {
  const html = readText('src/index.html');
  const i18n = readText('src/i18n.js');
  assert.ok(html.includes('请勿在影响公平竞技的环境中使用。'));
  assert.ok(html.includes('如不同意以上说明，请关闭本功能。'));
  assert.ok(!html.includes('如不同意以上说明，请关闭本功能并停止使用。'));
  assert.ok(!i18n.includes('请勿在正式对战、天梯排位、比赛或其他可能影响公平竞技的环境中使用'));
  for (const key of ['ally.disclaimerRisk', 'ally.disclaimerDecline']) {
    const count = (i18n.match(new RegExp("'" + key.replace('.', '\\.') + "'", 'g')) || []).length;
    assert.equal(count, 4, key + ' 应在四种语言中各有一条');
  }
  assert.ok(i18n.includes('請勿在影響公平競技的環境中使用。'));
  assert.ok(i18n.includes('如不同意以上說明，請關閉本功能。'));
  assert.ok(i18n.includes('Do not use it in any environment that may affect fair competition.'));
  assert.ok(i18n.includes('If you do not agree with the above, please turn off this feature.'));
  assert.ok(i18n.includes('Не используйте функцию в среде, где это может повлиять на честную конкуренцию.'));
  assert.ok(i18n.includes('Если вы не согласны с вышесказанным, отключите функцию.'));
});

test('V6.0.31 使用中的外观支持卸下并恢复默认外观', () => {
  const s = merit.createDefaultMeritState(Date.now());
  s.balance = 6000;
  const bought = merit.buyShopItem(s, 'iron');
  assert.equal(bought.ok, true);
  assert.equal(s.equippedSkin, 'iron');
  assert.equal(merit.unequipSkin(s, 'frost').ok, false);
  const r = merit.unequipSkin(s, 'iron');
  assert.equal(r.ok, true);
  assert.equal(r.equippedSkin, 'classic');
  assert.equal(s.equippedSkin, 'classic');
  const sum = merit.meritSummary(s);
  assert.equal(sum.equippedSkin, 'classic');
  assert.equal(sum.skins.find((x) => x.id === 'classic').equipped, true);
  assert.equal(sum.skins.find((x) => x.id === 'iron').equipped, false);
  assert.equal(merit.unequipSkin(s, 'iron').ok, false);
  assert.equal(merit.equipSkin(s, 'iron').ok, true);
  assert.equal(s.equippedSkin, 'iron');
});

test('V6.0.31 外观卸下功能贯通后端、IPC、渲染层与翻译', () => {
  const main = readText('src/main.js');
  const preload = readText('src/preload.js');
  const renderer = readText('src/renderer.js');
  const extra = readText('src/i18n-extra-data.js');
  assert.ok(main.includes("ipcMain.handle('merit-unequip-skin'"));
  assert.ok(main.includes('meritLib.unequipSkin(config.merit, skinId)'));
  assert.ok(preload.includes('meritUnequipSkin: (skinId) => ipcRenderer.invoke(\'merit-unequip-skin\', skinId)'));
  assert.ok(renderer.includes('meritUnequipSkin: async () => ({ ok: false, error: \'环境不支持\' })'));
  assert.ok(renderer.includes('data-shop-act="unequip-skin"'));
  assert.ok(renderer.includes('>卸下</button>'));
  assert.ok(renderer.includes("act === 'unequip-skin'"));
  assert.ok(renderer.includes('api.meritUnequipSkin(id)'));
  assert.ok(renderer.includes("showToast('已卸下外观')"));
  assert.ok(extra.includes("'卸下': ['Unequip', 'Снять']"));
  assert.ok(extra.includes("'已卸下外观': ['Appearance removed', 'Оформление снято']"));
  assert.ok(extra.includes("'外观已切换': ['Appearance switched', 'Оформление изменено']"));
});

test('V6.0.31 单机AI两个卡片按钮顶部对齐在同一水平线', () => {
  const css = readText('src/style.css');
  assert.ok(!css.includes('按钮垂直居中'));
  assert.ok(!css.includes('margin-top: auto; margin-bottom: auto;'));
  const start = css.indexOf('.ai-action-card .ai-action-btn,\n.ai-action-card > .ai-action-btn:only-child');
  assert.ok(start > 0);
  const block = css.slice(start, css.indexOf('}', start));
  assert.ok(block.includes('margin-top: 0; margin-bottom: 0;'));
  assert.ok(block.includes('justify-content: center;'));
  assert.ok(css.includes('.ai-action-card { display: flex; flex-direction: column; justify-content: flex-start;'));
});

test('V6.0.31 浅色外观模式主标题使用深色墨色，修复标题发白不清晰', () => {
  const css = readText('src/style.css');
  assert.ok(css.includes('html[data-theme="light"][data-skin] .fire-title { color: var(--skin-ink, #9a4a0a); }'));
  assert.ok(!css.includes('color-mix(in srgb, var(--accent) 45%, #ffffff)'));
});

test('V6.0.31 队友大招未测试提示与功能本意接入隐藏/显示说明文字', () => {
  const css = readText('src/style.css');
  const js = readText('src/renderer.js');
  const start = css.indexOf('body.ally-desc-hidden #allyHotkeyHint');
  assert.ok(start > 0);
  const block = css.slice(start, css.indexOf('{ display: none !important; }', start));
  assert.ok(block.includes('body.ally-desc-hidden #tab-allyult .ally-untested-notice'));
  assert.ok(block.includes('body.ally-desc-hidden #tab-allyult .ally-purpose'));
  assert.ok(!block.includes('ally-disclaimer-btn'));
  assert.ok(js.includes("const hidden = document.body.classList.toggle('ally-desc-hidden');"));
  assert.ok(js.includes("document.body.classList.remove('ally-desc-hidden');"));
});