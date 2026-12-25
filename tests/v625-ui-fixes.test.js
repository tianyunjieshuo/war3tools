const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.25 日志不再输出凭证信息与内部实现细节', () => {
  const main = readText('src/main.js');
  assert.ok(main.includes('LOG_BLOCK_TAG_RE'));
  assert.ok(main.includes('LOG_SENSITIVE_RE'));
  assert.ok(main.includes('sanitizeExistingLogs'));
  assert.ok(!/log\([^\n]*凭证/.test(main));
  assert.ok(!/log\([^\n]*机器码/.test(main));
  assert.ok(!/log\([^\n]*\[功勋\]/.test(main));
  const changelog = readText('src/assets/CHANGELOG.txt');
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!changelog.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});

test('V6.0.25 界面规则与按钮不再出现“凭证/机器码”字样', () => {
  const html = readText('src/index.html');
  const js = readText('src/renderer.js');
  for (const text of [html, js]) {
    assert.ok(!/title="[^"]*凭证/.test(text));
    assert.ok(!/showToast\('[^']*凭证/.test(text));
  }
  const htmlNoComments = html.replace(/<!--[\s\S]*?-->/g, '');
  assert.ok(!htmlNoComments.includes('凭证'));
  assert.ok(!htmlNoComments.includes('机器码'));
  assert.ok(js.includes("exp.textContent = unlocked ? '📜 导出功勋数据' : '********'"));
  assert.ok(js.includes("imp.textContent = unlocked ? '📥 导入功勋数据' : '********'"));
});

test('V6.0.27 恢复队友大招页原有截图文案，入口按钮精简为隐藏入口/显示入口', () => {
  const html = readText('src/index.html');
  const js = readText('src/renderer.js');
  const css = readText('src/style.css');
  assert.ok(html.includes('<span>截图隐藏/反截图（开启后，队友大招面板与魔兽工具箱火速版窗口在截图、录屏、直播中均不可见）</span>'));
  assert.ok(html.includes('id="allyShotToggleBtn"'));
  assert.ok(html.includes('>隐藏入口</button>'));
  assert.ok(html.includes('id="allyDescToggleBtn"'));
  assert.ok(html.includes('>隐藏说明文字</button>'));
  assert.ok(js.includes("shotToggleBtn.textContent = hidden ? '显示入口' : '隐藏入口'"));
  assert.ok(js.includes("classList.toggle('ally-shot-entry-hidden')"));
  assert.ok(js.includes("descToggleBtn.textContent = hidden ? '显示说明文字' : '隐藏说明文字'"));
  assert.ok(css.includes('body.ally-shot-entry-hidden #tab-allyult .ally-shot-row { display: none !important; }'));
});

test('V6.0.25 调色弹窗应用颜色按钮样式居中', () => {
  const css = readText('src/style.css');
  assert.ok(css.includes('.color-actions .btn-primary {'));
  assert.ok(css.includes('.color-actions .btn-primary') && css.includes('justify-content: center'));
});

test('V6.0.25 单机AI自动搜索：30秒冷却、立即回填、降低扫描频率', () => {
  const main = readText('src/main.js');
  const js = readText('src/renderer.js');
  assert.ok(main.includes('const WAR3_AUTO_DETECT_COOLDOWN_MS = 30000;'));
  assert.ok(main.includes('auto-detect-war3') && main.includes('remainingMs'));
  assert.ok(main.includes("war3ExePath: res.war3ExePath || found.best"));
  assert.ok(js.includes('const AI_SEARCH_COOLDOWN_MS = 30000;'));
  assert.ok(js.includes('inpEl.value = r.war3ExePath'));
  assert.ok(js.includes('await refreshAiInfo(true)'));
  assert.ok(js.includes("autoBtn.classList.add('cooling')"));
  assert.ok(main.includes('GetDrives()') || main.includes('[System.IO.DriveInfo]::GetDrives()'));
  assert.ok(main.includes('visitedCount < 14000'));
});

test('V6.0.25 启动魔兽后自动进入局域网创建游戏', () => {
  const main = readText('src/main.js');
  const autoMenu = readText('src/lib/war3-auto-menu.js');
  assert.ok(main.includes("require('./lib/war3-auto-menu')"));
  assert.ok(main.includes('war3AutoMenu.triggerWar3AutoCreateGame()'));
  assert.ok(autoMenu.includes('const VK_L = 0x4C;'));
  assert.ok(autoMenu.includes('const VK_C = 0x43;'));
  assert.ok(autoMenu.includes('SetForegroundWindow'));
  assert.ok(autoMenu.includes('EncodedCommand'));
});

test('V6.0.25 全局翻译脚本已接入页面与加固混淆列表', () => {
  const html = readText('src/index.html');
  const harden = readText('tools/harden_app.mjs');
  for (const f of ['i18n-zh-tw-map.js', 'i18n-extra-data.js', 'i18n-extra.js']) {
    assert.ok(html.includes('<script src="' + f + '"></script>'), 'index.html 未引入 ' + f);
    assert.ok(harden.includes("'" + f + "'"), 'harden_app.mjs 未混淆 ' + f);
  }
  const data = readText('src/i18n-extra-data.js');
  assert.ok(data.includes('Switch keybind scheme'));
  assert.ok(data.includes('Применить цвет'));
});

test('V6.0.25 导入与导出未解锁时均不可用', () => {
  const main = readText('src/main.js');
  const js = readText('src/renderer.js');
  assert.ok(js.includes('exp.disabled = !unlocked;'));
  assert.ok(js.includes('imp.disabled = !unlocked;'));
  assert.ok(main.includes('exportActiveDays < meritLib.CREDENTIAL_UNLOCK_ACTIVE_DAYS'));
  assert.ok(main.includes('localActiveDays < meritLib.CREDENTIAL_UNLOCK_ACTIVE_DAYS'));
});