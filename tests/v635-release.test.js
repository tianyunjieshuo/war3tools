const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const meritCode = require('../src/lib/merit-code');
const merit = require('../src/lib/merit');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.35 版本号、更新日志与界面版本徽标统一', () => {
  assert.equal(JSON.parse(readText('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(readText('package-lock.json')).version, '6.0.93');
  assert.equal(JSON.parse(readText('version.json')).version, '6.0.93');
  assert.ok(readText('src/index.html').includes('当前版本：V6.0.93'));
  const cl = readText('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  assert.ok(cl.includes('V6.0.3\n'));
  assert.ok(!cl.includes('V6.0.4\n'));
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});

test('V6.0.35 最近 30 天记录支持隐藏/显示按钮，且状态在重绘后保持', () => {
  const js = readText('src/renderer.js');
  assert.ok(js.includes('let meritHistoryHidden = true;')); // V6.0.56 起默认隐藏
  assert.ok(js.includes('id="meritHistoryToggleBtn"'));
  assert.ok(js.includes('id="meritHistoryBody"'));
  assert.ok(js.includes('meritHistoryHidden ? \' style="display:none"\' : \'\''));
  assert.ok(js.includes("window.__t('merit.historyHide')"));
  assert.ok(js.includes("window.__t('merit.historyShow')"));
  assert.ok(js.includes("histBoxEl.addEventListener('click'"));
  assert.ok(js.includes('histBody.style.display = meritHistoryHidden ? \'none\' : \'\';'));
  const css = readText('src/style.css');
  assert.ok(css.includes('.merit-history-head'));
  assert.ok(css.includes('.merit-history-toggle'));
});

test('V6.0.35 输入功勋码区域显示作者留言提示，四语言同步', () => {
  const html = readText('src/index.html');
  assert.ok(html.includes('id="meritCodeMessageHint"'));
  assert.ok(html.includes('data-i18n="merit.codeMessageNotice"'));
  assert.ok(html.includes('💬 输入功勋码之后，天光云影解说发来一条留言，注意查看。'));
  const i18n = readText('src/i18n.js');
  assert.ok(i18n.includes("'merit.codeMessageNotice': '💬 输入功勋码之后，天光云影解说发来一条留言，注意查看。'"));
  assert.ok(i18n.includes("'merit.codeMessageNotice': '💬 輸入功勳碼之後，天光雲影解說發來一條留言，注意查看。'"));
  assert.ok(i18n.includes("'merit.codeMessageNotice': '💬 After entering a merit code, Tianguang Yunying will send you a message. Please check it.'"));
  assert.ok(i18n.includes("'merit.codeMessageNotice': '💬 После ввода кода заслуг Tianguang Yunying пришлёт вам сообщение. Пожалуйста, проверьте его.'"));
});

test('V6.0.35 兑换成功后展示作者留言卡片 10 秒，可手动关闭，四语言同步', () => {
  const html = readText('src/index.html');
  assert.ok(html.includes('id="creatorMessage"'));
  assert.ok(html.includes('id="creatorMessageBody"'));
  assert.ok(html.includes('id="creatorMessageClose"'));
  assert.ok(html.includes('data-i18n="merit.creatorMessageTitle"'));
  const js = readText('src/renderer.js');
  assert.ok(js.includes('if (note) showCreatorMessage(note, 10000);'));
  assert.ok(js.includes('const ms = Math.max(1000, Number(durationMs) || 10000);'));
  assert.ok(js.includes('body.textContent = String(note == null ? \'\' : note);'));
  assert.ok(js.includes("if (creatorMsgClose) creatorMsgClose.addEventListener('click', hideCreatorMessage);"));
  const css = readText('src/style.css');
  assert.ok(css.includes('.creator-message'));
  assert.ok(css.includes('.creator-message.show'));
  assert.ok(css.includes('html body #creatorMessage'));
  const i18n = readText('src/i18n.js');
  assert.ok(i18n.includes("'merit.creatorMessageTitle': '💬 天光云影解说留言'"));
  assert.ok(i18n.includes("'merit.creatorMessageTitle': '💬 天光雲影解說留言'"));
  assert.ok(i18n.includes("'merit.creatorMessageTitle': '💬 Message from Tianguang Yunying'"));
  assert.ok(i18n.includes("'merit.creatorMessageTitle': '💬 Сообщение от Tianguang Yunying'"));
  assert.ok(i18n.includes("'merit.creatorMessageClose': '关闭留言'"));
  assert.ok(i18n.includes("'merit.creatorMessageClose': '關閉留言'"));
  assert.ok(i18n.includes("'merit.creatorMessageClose': 'Close message'"));
  assert.ok(i18n.includes("'merit.creatorMessageClose': 'Закрыть сообщение'"));
});

test('V6.0.35 功勋码附言完整透传到兑换结果，渲染层可展示', () => {
  const privateKeyPem = readText('tools/merit-keygen/private-key.pem');
  const note = '天光云影说感谢你的大力支持';
  const code = meritCode.buildSignedCode({
    v: 1,
    id: 'v635test' + Date.now().toString(36),
    kind: 'merit',
    amount: 99,
    mid: 'TG-1A2B-3C4D-5E6F-7A8B',
    note,
    iat: Date.now(),
  }, privateKeyPem);
  const state = merit.createDefaultMeritState(Date.now());
  const r = merit.redeemMeritCode(state, code, 'TG-1A2B-3C4D-5E6F-7A8B');
  assert.equal(r.ok, true);
  assert.equal(r.amount, 99);
  assert.equal(r.note, note);
  const main = readText('src/main.js');
  assert.ok(main.includes('return { ...r, merit: meritGetState() };'));
  const js = readText('src/renderer.js');
  assert.ok(js.includes('const note = r.note != null ? String(r.note).trim() : \'\';'));
});

test('V6.0.35 最近 30 天历史标题支持动态天数翻译', () => {
  const extra = readText('src/i18n-extra.js');
  assert.ok(extra.includes('最近\\s*(\\d+)\\s*天消耗历史（共'));
  assert.ok(extra.includes('Usage history (last $1 days'));
  const data = readText('src/i18n-extra-data.js');
  assert.ok(data.includes('最近 30 天暂无消耗记录'));
  assert.ok(data.includes('💬 输入功勋码之后，天光云影解说发来一条留言，注意查看。'));
});

