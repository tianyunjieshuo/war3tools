const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.93 孙权按 V6.0.83 行为始终显示大招“有”', () => {
  const src = read('src/csrc/war3ally.c');
  assert.ok(src.includes('static int hero_is_sunquan(const Hero* h)'), '缺少孙权判定');
  assert.ok(src.includes('wcsstr(h->name, L"孙权")'), '孙权判定必须按英雄名字识别');
  const cellStart = src.indexOf('static void format_skill_cell');
  const cellBody = src.slice(cellStart, cellStart + 2000);
  assert.ok(cellBody.includes('if (slot == 0 && hero_is_sunquan(h))'), '大招格必须恢复孙权特判');
  assert.ok(cellBody.includes('wcsncpy(txt, L"有", n)'), '孙权大招必须始终显示“有”');
  const stateStart = src.indexOf('static void format_hero_state');
  assert.ok(src.slice(stateStart, stateStart + 400).includes('hero_is_sunquan'), '状态文案必须恢复孙权特判');
});

test('V6.0.56 版本号、更新日志与界面徽标统一', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.93');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.93'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  assert.ok(cl.includes('V6.0.43'));
  assert.ok(cl.includes('V6.0.42'));
  assert.ok(!cl.includes('V6.0.43（当前版本）'));
  for (const w of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!cl.includes(w), '更新日志不应出现禁用词：' + w);
  }
});

