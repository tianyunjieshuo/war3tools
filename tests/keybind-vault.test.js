'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { encryptVault, decryptVault, isVaultFile } = require('../src/lib/keybind-vault');

const sample = () => ({
  fmt: 'WTKB-INTERNAL-V2',
  kind: 'keybind-group',
  version: 2,
  groupName: '真三',
  exportedAt: '2026-12-18T00:00:00.000Z',
  schemes: [
    { id: 1, name: '阿速达', mappings: { 27: '77', 32: '100' } },
    { id: 2, name: '暴风', mappings: { 69: '66', 81: '103' } },
  ],
});

test('加密备份可完整解密还原当前目录方案', () => {
  const buf = encryptVault(sample());
  assert.ok(Buffer.isBuffer(buf));
  assert.ok(isVaultFile(buf));
  // 密文里不应出现明文方案名
  assert.ok(buf.indexOf(Buffer.from('阿速达', 'utf8')) === -1);
  assert.ok(buf.indexOf(Buffer.from('真三', 'utf8')) === -1);
  const r = decryptVault(buf);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.payload.kind, 'keybind-group');
  assert.strictEqual(r.payload.groupName, '真三');
  assert.strictEqual(r.payload.schemes.length, 2);
  assert.strictEqual(r.payload.schemes[0].name, '阿速达');
  assert.deepStrictEqual(r.payload.schemes[0].mappings, { 27: '77', 32: '100' });
});

test('每次加密使用随机盐和 IV，同一份方案导出结果不同', () => {
  const a = encryptVault(sample());
  const b = encryptVault(sample());
  assert.notStrictEqual(a.equals(b), true);
  assert.strictEqual(decryptVault(a).ok, true);
  assert.strictEqual(decryptVault(b).ok, true);
});

test('篡改密文任何位置都会校验失败', () => {
  const buf = encryptVault(sample());
  for (const pos of [4, 9, 30, 60, buf.length - 1]) {
    const bad = Buffer.from(buf);
    bad[pos] = bad[pos] ^ 0x01;
    assert.strictEqual(decryptVault(bad).ok, false, 'pos ' + pos + ' 应校验失败');
  }
});

test('非加密文件/截断文件不能解密', () => {
  assert.strictEqual(decryptVault(Buffer.from('hello')).ok, false);
  assert.strictEqual(decryptVault(Buffer.alloc(0)).ok, false);
  const buf = encryptVault(sample());
  assert.strictEqual(decryptVault(buf.subarray(0, buf.length - 3)).ok, false);
  const fake = Buffer.from(buf);
  fake.write('W3KB', 0, 'ascii');
  assert.strictEqual(isVaultFile(fake), false);
  assert.strictEqual(decryptVault(fake).ok, false);
});