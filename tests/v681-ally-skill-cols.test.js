const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.93 队友大招面板：一/二/三技能 + 大招四列同屏显示', () => {
  const src = read('src/csrc/war3ally.c');
  assert.ok(src.includes('static const int dispOrder[4] = { 1, 2, 3, 0 };'), '行内四列顺序必须是一→二→三→大招');
  assert.ok(src.includes('format_skill_cell(h, slotIdx, txt, 32, &col)'), '四列都要走同一个技能格式化函数');
  assert.ok(src.includes('HFONT fSkill = make_font(pxz(12), FW_SEMIBOLD);'), '技能格要有独立小字号，避免文字挤出格子');
  assert.ok(src.includes('L"一技能", L"二技能", L"三技能", L"大招"'), '表头必须是四列标题');
  assert.ok(src.includes('int w = pxz(316);'), '面板宽度要容纳四列');
  assert.ok(src.includes('L"就绪"'), '全队大招就绪电池要有文字标签');
  assert.ok(src.includes('_snwprintf(show, 32, L"%ls%ls", txt + 1, L"s")'), '冷却中显示剩余秒数（如 26s），不再挤“无”字');
});

test('V6.0.93 队友大招页：新增使用方法说明', () => {
  const html = read('src/index.html');
  assert.ok(html.includes('class="ally-usage"'), '说明条样式类缺失');
  assert.ok(html.includes('ally.usageLead') && html.includes('ally.usage'), '说明条要走多语言键');
  assert.ok(html.includes('进游戏后 30 秒内连按 2 次 F1 选中自己'), '说明文字缺失');

  const css = read('src/style.css');
  assert.ok(css.includes('.ally-usage {'), '说明条样式缺失');
  assert.ok(css.includes('html[data-theme="light"] .ally-usage'), '浅色主题必须单独兜底色');

  const i18n = read('src/i18n.js');
  for (const key of ['ally.usageLead', 'ally.usage']) {
    const n = (i18n.match(new RegExp("'" + key.replace('.', '\\.') + "':", 'g')) || []).length;
    assert.equal(n, 4, key + ' 必须有简/繁/英/俄四套');
  }
});

test('V6.0.93 常见问题：如何使用队友大招', () => {
  const faq = read('src/faq-data.js');
  assert.ok(faq.includes('q: \'如何使用队友大招？\''), '缺少“如何使用队友大招？”');
  assert.ok(faq.includes('进游戏后 30 秒内（含第 30 秒）连按 2 次 F1 选中自己，面板才会显示大招 CD'), '答案要写清 30 秒内出现');
  assert.ok(!/原理|实现|注入|内存/.test(faq.slice(faq.indexOf('如何使用队友大招？'), faq.indexOf('如何使用队友大招？') + 400)), '常见问题里不能写实现原理');
});

test('V6.0.93 版本号与更新日志同步', () => {
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'), '更新日志缺少当前版本块');
  assert.equal((cl.match(/（当前版本）/g) || []).length, 1, '只能有一个“（当前版本）”');
  assert.ok(read('src/csrc/war3ally.c').includes('#define APP_VER   L"6.0.93"'), '组件版本号未升级');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.93'), '界面版本徽标未升级');
});

