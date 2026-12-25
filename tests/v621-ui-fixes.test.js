const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p));

test('V6.0.21 队友大招页有一键隐藏/显示说明文字按钮与隐藏规则', () => {
  const html = read('src/index.html').toString('utf8');
  const css = read('src/style.css').toString('utf8');
  const js = read('src/renderer.js').toString('utf8');
  assert.ok(html.includes('id="allyDescToggleBtn"'));
  assert.ok(html.includes('>隐藏说明文字</button>'));
  assert.ok(css.includes('body.ally-desc-hidden #allyHotkeyHint'));
  assert.ok(css.includes('body.ally-desc-hidden #meritUsageRule'));
  assert.ok(css.includes('body.ally-desc-hidden #meritAutoRedeemDesc'));
  assert.ok(css.includes('body.ally-desc-hidden #tab-allyult .merit-medal-note'));
  assert.ok(js.includes('classList.toggle(\'ally-desc-hidden\')'));
  assert.ok(js.includes("hidden ? '显示说明文字' : '隐藏说明文字'"));
});

test('V6.0.21 赞助 CTA 在四列网格中整行铺满，不再被挤成竖排', () => {
  const css = read('src/style.css').toString('utf8');
  assert.ok(css.includes('.sponsor-grid > .sponsor-cta { grid-column: 1 / -1; }'));
  assert.ok(css.includes('flex: 1 1 220px'));
});

test('V6.0.21 生成功勋码.bat 使用 GBK + CRLF，可正常被 cmd 解析', () => {
  const buf = read('tools/merit-keygen/生成功勋码.bat');
  const ascii = buf.toString('latin1');
  assert.ok(ascii.startsWith('@echo off\r\n'));
  assert.ok(!/(^|[^\r])\n/.test(ascii), '批处理不能含单独 LF 换行');
  assert.ok(!ascii.includes('chcp 65001'));
  // GBK “功勋码” 字节：B9 A6 D1 AB C2 EB
  assert.ok(buf.includes(Buffer.from([0xb9, 0xa6, 0xd1, 0xab, 0xc2, 0xeb])));
  assert.ok(ascii.includes('node keygen.js --sponsor %AMT% --machine "%MACHINE%" --count %CNT% --note "%NOTE%"'));
  assert.ok(ascii.includes(':gen_fail'));
  assert.ok(ascii.includes('pause'));
});