const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function ownerTeam(ow, teamSize, localOwner, secondStart) {
  if (ow > 15) return -1;
  if (ow === 0) return 0;
  if (teamSize === 5 && secondStart === 7) {
    if (ow >= 1 && ow <= 5) return 0;
    if (ow >= 7 && ow <= 11) return 1;
    if (ow === localOwner && ow > 10) return 1;
    return -1;
  }
  if (ow === localOwner && ow > teamSize * 2) return 1;
  const start = teamSize === 6 ? 7 : 6;
  const end = start + teamSize - 1;
  if (ow >= start && ow <= end) return 1;
  if (ow >= 1 && ow < start) return 0;
  return -1;
}

function pickSecondStart(n6, n11, current) {
  if (n6 === 0 && n11 > 0) return 7;
  if (n6 > 0) return 6;
  return current;
}

test('V6.0.101 真三/Dota 5v5：6 号中立，第二队 7-11', () => {
  assert.equal(ownerTeam(1, 5, 10, 7), 0);
  assert.equal(ownerTeam(5, 5, 10, 7), 0);
  assert.equal(ownerTeam(6, 5, 10, 7), -1);
  assert.equal(ownerTeam(7, 5, 10, 7), 1);
  assert.equal(ownerTeam(9, 5, 10, 7), 1);
  assert.equal(ownerTeam(10, 5, 10, 7), 1);
  assert.equal(ownerTeam(11, 5, 10, 7), 1);
});

test('V6.0.101 标准 5v5：6 号是玩家，第二队 6-10，11 号不进来', () => {
  assert.equal(ownerTeam(6, 5, 9, 0), 1);
  assert.equal(ownerTeam(10, 5, 9, 0), 1);
  assert.equal(ownerTeam(11, 5, 9, 0), -1);
});

test('V6.0.101 动态判断：6 号无英雄且 11 号有英雄才切换到 7-11', () => {
  assert.equal(pickSecondStart(0, 1, 0), 7);
  assert.equal(pickSecondStart(1, 1, 7), 6);
  assert.equal(pickSecondStart(0, 0, 7), 7);
  assert.equal(pickSecondStart(0, 0, 0), 0);
});

test('V6.0.101 源码保留窗口判定、日志与 31 秒门槛', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('g_teamOneStart'));
  assert.ok(c.includes('if (teamSize == 5 && g_teamOneStart == 7)'));
  assert.ok(c.includes('newStart = 7;'));
  assert.ok(c.includes('owner6 hero=%d owner11 hero=%d'));
  assert.ok(!c.includes('if (!(f20 & 0x1000u)) continue;'));
  assert.ok(c.includes('if (!*(uint32_t*)(buf + j + 0x1F0)) continue;'));
  assert.ok(c.includes('TRUST_WINDOW_MS 31000ULL'));
  assert.ok(c.includes('if (g_gatePassed || g_gaveUp) return 0;'));
});

test('V6.0.101 版本号统一', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.101');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.101');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.101');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.101'));
});