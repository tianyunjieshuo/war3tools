const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function ownerTeam(ow, teamSize, localOwner) {
  if (ow > 15) return -1;
  if (ow === localOwner && ow > teamSize * 2) return 1;
  const rel = ow - 1;
  if (rel < 0) return 0;
  if (rel >= teamSize * 2) return -1;
  return rel < teamSize ? 0 : 1;
}

function localOwnerSide(ow, teamSize, localOwner) {
  let s = ownerTeam(ow, teamSize, localOwner);
  if (s < 0 && ow > teamSize * 2) s = 1;
  return s;
}

test('V6.0.100 10 楼 owner=11 必须能作为本机英雄锁定第二队', () => {
  assert.equal(localOwnerSide(11, 5, 0), 1);
  assert.equal(ownerTeam(11, 5, 11), 1);
  assert.equal(ownerTeam(7, 5, 11), 1);
  assert.equal(ownerTeam(8, 5, 11), 1);
  assert.equal(ownerTeam(10, 5, 11), 1);
  assert.equal(ownerTeam(1, 5, 11), 0);
  assert.equal(ownerTeam(5, 5, 11), 0);
});

test('V6.0.100 其他额外号位仍排除，不把 12 号位旁观者算进队伍', () => {
  assert.equal(ownerTeam(12, 5, 11), -1);
  assert.equal(ownerTeam(12, 5, 12), 1);
  assert.equal(ownerTeam(13, 6, 13), 1);
  assert.equal(ownerTeam(14, 6, 13), -1);
});

test('V6.0.100 源码保留本机额外号位回退，且不改动其他功能', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('ow == g_localOwner && ow > (uint32_t)(teamSize * 2)'));
  assert.ok(c.includes('if (ownerSide < 0 && ow > (uint32_t)(g_teamSize * 2))'));
  assert.ok(c.includes('ownerSide = 1;'));
  assert.ok(c.includes('treat self as second team'));
  assert.ok(c.includes('g_gatePassed = 1;'));
  assert.ok(c.includes('TRUST_WINDOW_MS 31000ULL'));
});

test('V6.0.100 版本号与版本说明统一', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.100');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.100');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.100');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.100'));
  assert.ok(read('version.json').includes('7-11'));
});