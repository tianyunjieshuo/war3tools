const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.27 单机AI页删除“一键修复AI地图”文字说明', () => {
  const html = readText('src/index.html');
  const i18n = readText('src/i18n.js');
  assert.ok(!html.includes('ai.fixDesc'));
  assert.ok(!html.includes('War3Patch.mpq'));
  assert.ok(!i18n.includes('ai.fixDesc'));
  assert.ok(html.includes('id="aiFixBtn"'));
});

test('V6.0.27 启动按钮：主按钮自动进入选择地图，并新增仅启动按钮', () => {
  const html = readText('src/index.html');
  const js = readText('src/renderer.js');
  const main = readText('src/main.js');
  const preload = readText('src/preload.js');
  const css = readText('src/style.css');
  assert.ok(html.includes('id="aiLaunchBtn"'));
  assert.ok(html.includes('data-i18n="ai.launch">启动魔兽争霸3+自动进入选择地图</button>'));
  assert.ok(html.includes('id="aiLaunchOnlyBtn"'));
  assert.ok(html.includes('data-i18n="ai.launchOnly">仅启动魔兽争霸3</button>'));
  assert.ok(html.includes('class="ai-launch-row"'));
  assert.ok(js.includes("bindLaunchWar3($('aiLaunchBtn'), { auto: true }"));
  assert.ok(js.includes("bindLaunchWar3($('aiLaunchOnlyBtn'), { auto: false }"));
  assert.ok(preload.includes("launchWar3: (options) => ipcRenderer.invoke('launch-war3', options)"));
  assert.ok(main.includes("const autoEnter = !(options && options.auto === false);"));
  assert.ok(main.includes('if (autoEnter && !alreadyRunning)'));
  assert.ok(main.includes('war3AutoMenu.triggerWar3AutoCreateGame()'));
  assert.ok(css.includes('.ai-launch-row { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);'));
  assert.ok(css.includes('.ai-launch-only-btn'));
  assert.ok(css.includes('.ai-action-card > .ai-action-btn:only-child { margin-top: 0; margin-bottom: 0; }'));
  assert.ok(js.includes("appendLabelValue('当前：', info.war3ExePath)"));
});

test('V6.0.27 队友大招页入口按钮精简为“隐藏入口 / 显示入口”', () => {
  const html = readText('src/index.html');
  const js = readText('src/renderer.js');
  assert.ok(html.includes('>隐藏入口</button>'));
  assert.ok(!html.includes('>隐藏反截图入口</button>'));
  assert.ok(js.includes("shotToggleBtn.textContent = hidden ? '显示入口' : '隐藏入口'"));
  assert.ok(js.includes("showToast(hidden ? '已隐藏入口' : '已显示入口')"));
});

test('V6.0.27 新增与调整文案已同步简体/繁体/英文/俄文', () => {
  const i18n = readText('src/i18n.js');
  const data = readText('src/i18n-extra-data.js');
  for (const s of [
    "'ai.launch': '启动魔兽争霸3+自动进入选择地图', 'ai.launchOnly': '仅启动魔兽争霸3'",
    "'ai.launch': '啟動魔獸爭霸3+自動進入選擇地圖', 'ai.launchOnly': '僅啟動魔獸爭霸3'",
    "'ai.launch': 'Launch Warcraft III + auto-enter map selection', 'ai.launchOnly': 'Launch Warcraft III only'",
    "'ai.launch': 'Запустить Warcraft III + автопереход к выбору карты', 'ai.launchOnly': 'Только запустить Warcraft III'",
  ]) assert.ok(i18n.includes(s), '缺少翻译：' + s);
  for (const s of [
    "'隐藏入口': ['Hide option', 'Скрыть пункт']",
    "'显示入口': ['Show option', 'Показать пункт']",
    "'已隐藏入口': ['Option hidden', 'Пункт скрыт']",
    "'已显示入口': ['Option shown', 'Пункт показан']",
    "'仅启动魔兽争霸3': ['Launch Warcraft III only', 'Только запустить Warcraft III']",
    "'启动魔兽争霸3+自动进入选择地图': ['Launch Warcraft III + auto-enter map selection', 'Запустить Warcraft III + автопереход к выбору карты']",
    "'已启动魔兽争霸3，正在进入选择地图': ['Warcraft III launched; entering map selection', 'Warcraft III запущен; переход к выбору карты']",
  ]) assert.ok(data.includes(s), '缺少全局词条：' + s);
});