const test = require('node:test');
const assert = require('node:assert/strict');
const { parseRegValue, normalizeWar3RootDir, mergeWar3Dirs } = require('../src/lib/war3-paths');
const path = require('path');

test('注册表回显按 GB18030 解码，能正确识别中文 InstallPath', () => {
  // "C:\中文测试\mszb3bfwz" 在中文 Windows 控制台中的 GBK 字节序列
  const gbk = Buffer.from([
    0x0d, 0x0a, 0x48, 0x4b, 0x45, 0x59, 0x0d, 0x0a,
    0x20, 0x20, 0x20, 0x20, 0x49, 0x6e, 0x73, 0x74, 0x61, 0x6c, 0x6c, 0x50, 0x61, 0x74, 0x68,
    0x20, 0x20, 0x20, 0x20, 0x52, 0x45, 0x47, 0x5f, 0x53, 0x5a, 0x20, 0x20, 0x20, 0x20,
    0x43, 0x3a, 0x5c, 0xd6, 0xd0, 0xce, 0xc4, 0xb2, 0xe2, 0xca, 0xd4, 0x5c, 0x6d, 0x73, 0x7a, 0x62,
    0x33, 0x62, 0x66, 0x77, 0x7a, 0x0d, 0x0a
  ]);
  assert.equal(parseRegValue(gbk, 'InstallPath'), 'C:\\中文测试\\mszb3bfwz');
});

test('InstallPath 支持目录、带引号路径和 war3.exe 完整路径；拒绝 YY 平台目录', () => {
  const exists = (p) => p === 'C:\\war3' || p === path.join('C:\\war3', 'war3.exe') || p === 'C:\\war3\\YY';
  assert.equal(normalizeWar3RootDir('C:\\war3', exists), 'C:\\war3');
  assert.equal(normalizeWar3RootDir('"C:\\war3"', exists), 'C:\\war3');
  assert.equal(normalizeWar3RootDir('C:\\war3\\war3.exe', exists), 'C:\\war3');
  assert.equal(normalizeWar3RootDir('C:\\war3\\YY', exists), '');
  assert.equal(normalizeWar3RootDir('C:\\not-exist', exists), '');
});

test('合并魔兽目录时去重（不区分大小写）并只加入真实存在 war3.exe 的目录', () => {
  const exists = (p) => ['C:\\war3', 'C:\\war3\\war3.exe', 'D:\\game', 'D:\\game\\war3.exe'].includes(p);
  const r = mergeWar3Dirs(['C:\\war3'], ['c:\\WAR3', 'D:\\game\\war3.exe', 'D:\\none'], exists);
  assert.deepEqual(r.dirs, ['C:\\war3', 'D:\\game']);
  assert.deepEqual(r.added, ['D:\\game']);
});