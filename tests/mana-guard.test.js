const test = require('node:test');
const assert = require('node:assert');
const { parseGuardLine } = require('../src/lib/mana-guard');

test('显蓝守卫协议：READY', () => {
  assert.deepStrictEqual(parseGuardLine('READY 1234'), { type: 'ready', pid: 1234 });
});

test('显蓝冲突检测协议：DETECT 只提醒不关闭', () => {
  const ev = parseGuardLine('DETECT 1 777');
  assert.strictEqual(ev.type, 'detect');
  assert.strictEqual(ev.name, '加加改键显蓝');
  assert.strictEqual(ev.pid, 777);
});

test('显蓝冲突检测协议：KILL 映射旧显蓝名称', () => {
  const a = parseGuardLine('KILL 1 888');
  assert.strictEqual(a.type, 'kill');
  assert.strictEqual(a.name, '加加改键显蓝');
  assert.strictEqual(a.pid, 888);
  const b = parseGuardLine('KILL 2 999');
  assert.strictEqual(b.type, 'kill');
  assert.strictEqual(b.name, '零度助手显蓝');
  assert.strictEqual(b.pid, 999);
});

test('显蓝守卫协议：LEGACY 模块事件', () => {
  const ev = parseGuardLine('LEGACY 4321 mb.dll');
  assert.deepStrictEqual(ev, { type: 'legacy', pid: 4321, module: 'mb.dll' });
});

test('显蓝守卫协议：忽略空行与未知输出', () => {
  assert.strictEqual(parseGuardLine(''), null);
  assert.strictEqual(parseGuardLine('garbage line'), null);
});