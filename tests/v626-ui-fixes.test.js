const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readText = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const readBuf = (p) => fs.readFileSync(path.join(root, p));

test('V6.0.26 赞助功勋值六档：100 / 300 / 666 / 6666 / 66666 / 666666', () => {
  const appearance = require('../src/lib/appearance');
  assert.deepEqual(appearance.SPONSOR_TIERS.map((t) => t.amount), [100, 300, 666, 6666, 66666, 666666]);
  const t300 = appearance.findSponsorTier(300);
  assert.ok(t300 && t300.id === 'sponsor_300' && t300.note.includes('300'));
  const tMax = appearance.findSponsorTier(666666);
  assert.ok(tMax && tMax.id === 'sponsor_666666' && tMax.note.includes('666666'));
  const merit = require('../src/lib/merit');
  const s = merit.createDefaultMeritState(Date.parse('2026-12-20T08:00:00+08:00'));
  assert.deepEqual(merit.meritSummary(s).sponsors.map((x) => x.amount), [100, 300, 666, 6666, 66666, 666666]);
});

test('V6.0.26 兑换中心三列布局与六档卡片样式', () => {
  const css = readText('src/style.css');
  const js = readText('src/renderer.js');
  const data = readText('src/i18n-extra-data.js');
  assert.ok(css.includes('.sponsor-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }'));
  assert.ok(js.includes('amount.toLocaleString(\'en-US\')'));
  assert.ok(data.includes("'300 功勋值': ['300 merit points'"));
  assert.ok(data.includes("'小试牛刀'"));
});

test('V6.0.26 功勋码生成器菜单包含 1=100、2=300、3=666、4=6666、5=66666、6=666666', () => {
  const bat = readBuf('tools/merit-keygen/生成功勋码.bat');
  const gbk = new TextDecoder('gbk').decode(bat);
  assert.ok(gbk.includes('[1] 100'));
  assert.ok(gbk.includes('[2] 300'));
  assert.ok(gbk.includes('[3] 666'));
  assert.ok(gbk.includes('[4] 6666'));
  assert.ok(gbk.includes('[5] 66666'));
  assert.ok(gbk.includes('[6] 666666'));
  assert.ok(gbk.includes('请输入面额序号（1-6，默认 2）'));
  assert.ok(gbk.includes('if "%CH%"=="2" set "AMT=300"'));
  assert.ok(gbk.includes('if "%CH%"=="6" set "AMT=666666"'));
  const keygen = readText('tools/merit-keygen/keygen.js');
  assert.ok(keygen.includes('100 / 300 / 666 / 6666 / 66666 / 666666'));
});

test('V6.0.26 队友大招页独立按钮隐藏/显示入口，保留隐藏说明文字', () => {
  const html = readText('src/index.html');
  const js = readText('src/renderer.js');
  const css = readText('src/style.css');
  const data = readText('src/i18n-extra-data.js');
  assert.ok(html.includes('<span>截图隐藏/反截图（开启后，队友大招面板与魔兽工具箱火速版窗口在截图、录屏、直播中均不可见）</span>'));
  assert.ok(html.includes('id="allyShotToggleBtn"'));
  assert.ok(html.includes('>隐藏入口</button>'));
  assert.ok(html.includes('>隐藏说明文字</button>'));
  assert.ok(js.includes("shotToggleBtn.textContent = hidden ? '显示入口' : '隐藏入口'"));
  assert.ok(js.includes("descToggleBtn.textContent = hidden ? '显示说明文字' : '隐藏说明文字'"));
  assert.ok(css.includes('body.ally-shot-entry-hidden #tab-allyult .ally-shot-row { display: none !important; }'));
  assert.ok(data.includes("'隐藏入口': ['Hide option'"));
  assert.ok(data.includes("'显示入口': ['Show option'"));
});