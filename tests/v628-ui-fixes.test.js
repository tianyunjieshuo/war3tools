const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.28 顶栏按“字色 / 外观 / 设置”排列，外观按钮独立存在', () => {
  const html = readText('src/index.html');
  const colorPos = html.indexOf('id="colorPickerBtn"');
  const appearancePos = html.indexOf('id="appearanceBtn"');
  const settingsPos = html.indexOf('id="settingsBtn"');
  assert.ok(colorPos > 0 && appearancePos > colorPos && settingsPos > appearancePos, '顶栏按钮顺序应为 字色 → 外观 → 设置');
  assert.ok(html.includes('id="appearanceBtn"'));
  assert.ok(html.includes('<span>外观</span>'));
  assert.ok(html.includes('🌓'));
});

test('V6.0.28 界面显示模式从兑换中心移到外观弹窗，且只保留一个模式容器', () => {
  const html = readText('src/index.html');
  const js = readText('src/renderer.js');
  const css = readText('src/style.css');
  const skinsStart = html.indexOf('id="shopPanelSkins"');
  const itemsStart = html.indexOf('id="shopPanelItems"');
  assert.ok(skinsStart > 0 && itemsStart > skinsStart);
  const skinsBlock = html.slice(skinsStart, itemsStart);
  assert.ok(!skinsBlock.includes('shop-theme-row'));
  assert.ok(!skinsBlock.includes('shopThemeModes'));
  assert.equal((html.match(/id="shopThemeModes"/g) || []).length, 1);
  assert.ok(html.includes('id="appearanceModal"'));
  assert.ok(html.includes('id="appearanceCloseBtn"'));
  assert.ok(js.includes("const appearanceBtn = $('appearanceBtn')"));
  assert.ok(js.includes("appearanceModal.addEventListener('click', async (e) =>"));
  assert.ok(js.includes("const themeBtn = e.target.closest('#shopThemeModes [data-theme-mode]')"));
  assert.ok(js.includes('api.meritSetTheme(themeBtn.dataset.themeMode)'));
  assert.ok(css.includes('.titlebar-appearance-btn'));
  assert.ok(css.includes('html body #appearanceBtn,'));
  assert.ok(css.includes('html body #appearanceBtn span'));
  assert.ok(css.includes('html body #appearanceBtn:hover'));
});

test('V6.0.28 外观弹窗相关文案同步简体 / 繁体 / 英文 / 俄文', () => {
  const data = readText('src/i18n-extra-data.js');
  for (const s of [
    "'外观': ['Appearance', 'Оформление']",
    "'🌓 外观': ['🌓 Appearance', '🌓 Оформление']",
    "'外观（界面显示模式：浅色 / 深色 / 跟随系统）': ['Appearance (display mode: Light / Dark / Follow system)', 'Оформление (режим интерфейса: Светлая / Тёмная / Как в системе)']",
  ]) assert.ok(data.includes(s), '缺少翻译：' + s);
  assert.ok(data.includes("'界面显示模式': ['Display mode', 'Режим интерфейса']"));
  assert.ok(data.includes("'浅色': ['Light', 'Светлая']"));
  assert.ok(data.includes("'深色': ['Dark', 'Тёмная']"));
  assert.ok(data.includes("'跟随系统': ['Follow system', 'Как в системе']"));
});

test('V6.0.28 队友大招页安装默认状态与截图一致', () => {
  const { createDefaultConfig } = require('../src/lib/config-defaults');
  const def = createDefaultConfig();
  assert.equal(def.allyUlt.enabled, false);
  assert.equal(def.allyUlt.screenshotHide, false);

  const html = readText('src/index.html');
  const main = readText('src/main.js');
  const js = readText('src/renderer.js');
  assert.ok(html.includes('<span class="switch" id="allyEnableSwitch" role="switch" aria-checked="false" tabindex="0">'));
  assert.ok(main.includes('enabled: a.enabled === true,'));
  assert.ok(js.includes('document.body.classList.remove(\'ally-desc-hidden\');'));
  assert.ok(js.includes("descToggleBtn.textContent = '隐藏说明文字';"));
  assert.ok(js.includes("descToggleBtn.setAttribute('aria-pressed', 'false');"));
});