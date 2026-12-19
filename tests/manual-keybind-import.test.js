'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { encryptVault, decryptVault, isVaultFile } = require('../src/lib/keybind-vault');
const { buildManualImportResult } = require('../src/lib/manual-keybind-import');

function ensureGroupSchemes(list) {
  const arr = Array.isArray(list) ? list : [];
  return Array.from({ length: 60 }, (_, i) => {
    const s = arr.find((x) => x && Number(x.id) === i + 1) || arr[i] || {};
    return { id: i + 1, name: String(s.name || ('方案 ' + (i + 1))), mappings: s.mappings || {} };
  });
}

function fakeParseIni(text, fp) {
  const base = path.basename(fp, path.extname(fp));
  return { name: base, mappings: { 1: '65', 2: '66' } };
}

function deps(extra) {
  return {
    readFileSync: fs.readFileSync,
    isVaultFile,
    decryptVault,
    ensureGroupSchemes,
    parseKeybindFile: fakeParseIni,
    maxSchemes: 60,
    ...(extra || {}),
  };
}

function makeVault(n) {
  return encryptVault({
    fmt: 'WTKB-INTERNAL-V2',
    kind: 'keybind-group',
    version: 2,
    groupName: '加密备份',
    schemes: Array.from({ length: n }, (_, i) => ({ id: i + 1, name: '加密' + (i + 1), mappings: { 1: '65', 2: String(65 + i) } })),
  });
}

test('手动导入：一次选择 60 个 ini 全部导入并自然排序', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'w3kb-import-'));
  try {
    const files = [];
    for (let i = 1; i <= 60; i++) {
      const fp = path.join(dir, '英雄' + i + '.ini');
      fs.writeFileSync(fp, '[DimHotKey]\n1=65\n');
      files.push(fp);
    }
    const r = buildManualImportResult(files.reverse(), deps());
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.bulk, true);
    assert.strictEqual(r.schemes.length, 60);
    assert.strictEqual(r.schemes[0].name, '英雄1');
    assert.strictEqual(r.schemes[1].name, '英雄2');
    assert.strictEqual(r.schemes[59].name, '英雄60');
    assert.deepStrictEqual(r.schemes[0].mappings, { 1: '65', 2: '66' });
    assert.strictEqual(r.skipped, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('手动导入：超过 60 个时只取前 60 个并统计跳过', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'w3kb-import-'));
  try {
    const files = [];
    for (let i = 1; i <= 63; i++) {
      const fp = path.join(dir, '方案' + i + '.ini');
      fs.writeFileSync(fp, 'x');
      files.push(fp);
    }
    const r = buildManualImportResult(files, deps());
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.schemes.length, 60);
    assert.strictEqual(r.skipped, 3);
    assert.strictEqual(r.schemes[59].name, '方案60');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('手动导入：单个 ini 保持原有行为（只填当前方案）', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'w3kb-import-'));
  try {
    const fp = path.join(dir, '张飞.ini');
    fs.writeFileSync(fp, 'x');
    const r = buildManualImportResult([fp], deps());
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.bulk, undefined);
    assert.strictEqual(r.name, '张飞');
    assert.deepStrictEqual(r.mappings, { 1: '65', 2: '66' });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('手动导入：单个加密 .w3kb 仍整目录还原 60 槽', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'w3kb-import-'));
  try {
    const fp = path.join(dir, '备份.w3kb');
    fs.writeFileSync(fp, makeVault(60));
    const r = buildManualImportResult([fp], deps());
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.encrypted, true);
    assert.strictEqual(r.schemes.length, 60);
    assert.strictEqual(r.schemes[0].name, '加密1');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('手动导入：ini 与本软件加密文件可以混合一次导入', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'w3kb-import-'));
  try {
    const files = [];
    for (let i = 1; i <= 59; i++) {
      const fp = path.join(dir, '普通' + i + '.ini');
      fs.writeFileSync(fp, 'x');
      files.push(fp);
    }
    const vaultFp = path.join(dir, 'zz-加密.w3kb');
    fs.writeFileSync(vaultFp, makeVault(5));
    files.push(vaultFp);
    const r = buildManualImportResult(files, deps());
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.schemes.length, 60);
    assert.strictEqual(r.encryptedMixed, true);
    assert.strictEqual(r.schemes[59].name, '加密1');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('手动导入：无效文件和损坏的加密文件会被跳过', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'w3kb-import-'));
  try {
    const good = path.join(dir, 'a-good.ini');
    fs.writeFileSync(good, 'x');
    const badVault = path.join(dir, 'b-bad.w3kb');
    const buf = makeVault(2);
    buf[buf.length - 1] ^= 0x01;
    fs.writeFileSync(badVault, buf);
    const empty = path.join(dir, 'c-empty.ini');
    fs.writeFileSync(empty, 'x');
    const r = buildManualImportResult([good, badVault, empty], deps({
      parseKeybindFile: (text, fp) => {
        if (path.basename(fp).startsWith('c-')) return { name: 'c', mappings: {} };
        return fakeParseIni(text, fp);
      },
    }));
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.schemes.length, 1);
    assert.strictEqual(r.skipped, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});