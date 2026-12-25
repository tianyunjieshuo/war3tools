const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const faq = read('src/faq-data.js');

test('V6.0.93 常见问题：已删除会透露内部判断方式与运行细节的条目', () => {
  for (const gone of [
    '点敌方英雄，会显示他们的大招吗',
    '超过 160 秒还没按 F1',
    '杀毒软件报毒',
    '换电脑数据会跟过去吗',
  ]) {
    assert.ok(!faq.includes(gone), '常见问题应删除：' + gone);
  }
});

test('V6.0.93 常见问题：不出现原理与实现相关字眼', () => {
  const banned = [
    '虚拟机', '160 秒', '160秒', '只加载了一半', '前台窗口', '识别一次',
    '互斥', '不会残留', '不会残留文件', '自动还原', 'resources\\runtime',
    '内存', '不联网', '离线运行', '只在本软件里生效',
  ];
  for (const word of banned) {
    assert.ok(!faq.includes(word), '常见问题不应出现：' + word);
  }
});

test('V6.0.93 常见问题：结构完整、每条都有问题与答案', () => {
  assert.ok(faq.includes('window.FAQ_DATA'), '常见问题必须是数据驱动');
  const qCount = (faq.match(/q: '/g) || []).length;
  const aCount = (faq.match(/a: '/g) || []).length;
  assert.equal(qCount, aCount, '问题与答案数量必须一一对应');
  assert.ok(qCount >= 60, '常见问题条目数量异常，当前 ' + qCount);
  assert.ok(faq.includes('如何使用队友大招'), '必须保留队友大招使用说明');
  assert.ok(!/a: ''/.test(faq), '不能有空答案');
});

test('V6.0.93 常见问题：答案只讲怎么做，不出现“为什么/因为/原理”解释句式', () => {
  const answers = [...faq.matchAll(/a: '([^']*)'/g)].map((m) => m[1]);
  for (const a of answers) {
    assert.ok(!/原理|机制|底层|注入进程|读内存/.test(a), '答案不应解释原理：' + a);
  }
});

