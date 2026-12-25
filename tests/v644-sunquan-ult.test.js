const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.86 孙权按真实学习状态显示，不再强制大招“有”', () => {
  const src = read('src/csrc/war3ally.c');
  assert.ok(!src.includes('hero_is_sunquan'), '孙权特判必须彻底移除，否则满级没学大招仍会显示“有”');
  assert.ok(!src.includes('wcsstr(h->name, L"孙权")'), '不能再按英雄名字强行改大招状态');
  const cellStart = src.indexOf('static void format_skill_cell');
  const cellBody = src.slice(cellStart, cellStart + 1600);
  assert.ok(!cellBody.includes('hero_is_sunquan'), '技能格不能再有孙权特判');
  assert.ok(cellBody.indexOf('if (!sk->obj)') >= 0, '没有大招对象时必须按“无”显示');
  assert.ok(cellBody.includes('} else if (slot == 0 && (sk->f2 & 0x200u)) {'), '待命标志只约束大招，一~三技能学会后应显示“有”');
  assert.ok(cellBody.includes('if (slot == 0 && sk->passive)'), '被动大招（如孙权复仇）要学会后显示“有”');
  const stateStart = src.indexOf('static void format_hero_state');
  assert.ok(!src.slice(stateStart, stateStart + 300).includes('hero_is_sunquan'), '状态文案不能再用孙权特判');
});

test('V6.0.56 版本号、更新日志与界面徽标统一', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.86');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.86');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.86');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.86'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.86（当前版本）'));
  assert.ok(cl.includes('V6.0.43'));
  assert.ok(cl.includes('V6.0.42'));
  assert.ok(!cl.includes('V6.0.43（当前版本）'));
  for (const w of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!cl.includes(w), '更新日志不应出现禁用词：' + w);
  }
});