const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.30 队友大招页按位置加入未测试提示、功能本意说明与免责声明按钮', () => {
  const html = readText('src/index.html');
  const titlePos = html.indexOf('data-i18n="ally.title"');
  const untestedPos = html.indexOf('data-i18n="ally.untestedNotice"');
  const purposePos = html.indexOf('data-i18n="ally.purpose"');
  const actionsPos = html.indexOf('class="merit-actions ally-merit-actions"');
  const disclaimerBtnPos = html.indexOf('id="allyDisclaimerBtn"');
  const hotkeyPos = html.indexOf('data-i18n="ally.hotkey"');
  assert.ok(titlePos > 0 && untestedPos > 0 && purposePos > 0 && actionsPos > 0 && disclaimerBtnPos > 0 && hotkeyPos > 0);
  assert.ok(titlePos < untestedPos, '未测试提示应在队友大招监控标题旁');
  assert.ok(untestedPos < purposePos && purposePos < actionsPos, '功能本意说明应在标题下方、按钮栏上方');
  assert.ok(actionsPos < disclaimerBtnPos && disclaimerBtnPos < hotkeyPos, '免责声明按钮应位于按钮栏内');
  assert.ok(html.includes('本功能并未在任何平台测试过，仅供小号娱乐'));
  assert.ok(html.includes('开放本功能的本意是：知道队友大招有没有好，知道是哪个队友来帮你了，更好的打出赏心悦目的配合来。'));
  assert.ok(html.includes('📜 免责声明'));
});

test('V6.0.30 队友大招免责声明弹窗具备打开、关闭与遮罩/键盘关闭逻辑', () => {
  const html = readText('src/index.html');
  const js = readText('src/renderer.js');
  assert.ok(html.includes('id="allyDisclaimerModal"'));
  assert.ok(html.includes('id="allyDisclaimerTitle"'));
  assert.ok(html.includes('id="allyDisclaimerCloseBtn"'));
  assert.ok(html.includes('请勿在影响公平竞技的环境中使用。'));
  assert.ok(html.includes('如不同意以上说明，请关闭本功能。'));
  assert.ok(js.includes("const allyDisclaimerBtn = $('allyDisclaimerBtn')"));
  assert.ok(js.includes("const allyDisclaimerModal = $('allyDisclaimerModal')"));
  assert.ok(js.includes('const openAllyDisclaimer = () =>'));
  assert.ok(js.includes('const closeAllyDisclaimer = () =>'));
  assert.ok(js.includes('allyDisclaimerModal.style.display = \'flex\''));
  assert.ok(js.includes('allyDisclaimerModal.style.display = \'none\''));
  assert.ok(js.includes('if (e.target === allyDisclaimerModal) closeAllyDisclaimer();'));
  assert.ok(js.includes("if (e.key === 'Escape' && allyDisclaimerModal.style.display !== 'none') closeAllyDisclaimer();"));
});

test('V6.0.30 新增提示与功能本意说明接入一键隐藏说明文字，免责声明按钮始终可见', () => {
  const css = readText('src/style.css');
  assert.ok(css.includes('.ally-untested-notice {'));
  assert.ok(css.includes('.ally-purpose {'));
  assert.ok(css.includes('.ally-disclaimer-btn {'));
  const hiddenStart = css.indexOf('body.ally-desc-hidden #allyHotkeyHint');
  const hiddenEnd = css.indexOf('.ally-shot-main', hiddenStart);
  const hiddenBlock = css.slice(hiddenStart, hiddenEnd);
  assert.ok(hiddenBlock.length > 0);
  assert.ok(hiddenBlock.includes('ally-purpose'));
  assert.ok(hiddenBlock.includes('ally-untested-notice'));
  assert.ok(!hiddenBlock.includes('ally-disclaimer-btn'));
});

test('V6.0.30 新增文案同步简体 / 繁体 / 英文 / 俄文', () => {
  const i18n = readText('src/i18n.js');
  for (const key of [
    'ally.untestedNotice',
    'ally.purpose',
    'ally.disclaimerBtn',
    'ally.disclaimerTitle',
    'ally.disclaimerLead',
    'ally.disclaimerPurpose',
    'ally.disclaimerRisk',
    'ally.disclaimerDecline',
    'ally.disclaimerClose',
  ]) {
    const count = (i18n.match(new RegExp("'" + key.replace('.', '\\.') + "'", 'g')) || []).length;
    assert.equal(count, 4, key + ' 应在四种语言中各有一条');
  }
  assert.ok(i18n.includes('This feature has not been tested on any platform; for alt-account entertainment only'));
  assert.ok(i18n.includes('Функция не тестировалась ни на одной платформе; только для развлечения на дополнительном аккаунте'));
  assert.ok(i18n.includes('本功能並未在任何平台測試過，僅供小號娛樂'));
});