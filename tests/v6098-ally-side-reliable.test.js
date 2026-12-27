const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function ownerTeam(ow, teamSize) {
  const rel = ow - 1;
  if (rel < 0) return 0;
  if (rel >= teamSize * 2) return -1;
  return rel < teamSize ? 0 : 1;
}

// Mirror of scan_units_124e(): side is used only when every known owner-half
// agrees with it; otherwise fall back to the fixed 5v5/6v6 owner halves.
function chooseAllies(cands, teamSize, mySide, myOwnerSide) {
  let sideSame = 0, sideDiff = 0;
  for (const c of cands) {
    const os = ownerTeam(c.owner, teamSize);
    if (os < 0 || c.side < 0) continue;
    if (os === c.side) sideSame++; else sideDiff++;
  }
  const sideReliable = (sideSame > 0 && sideDiff === 0) || (sideSame === 0 && sideDiff > 0);
  const useSide = sideReliable && mySide >= 0;
  const seen = new Set();
  const out = [];
  for (const c of cands) {
    let ok;
    if (useSide) ok = c.side === mySide;
    else if (myOwnerSide >= 0) ok = ownerTeam(c.owner, teamSize) === myOwnerSide;
    else ok = c.side === mySide;
    if (!ok || seen.has(c.owner) || out.length >= teamSize) continue;
    seen.add(c.owner);
    out.push(c.owner);
  }
  return out;
}

test('V6.0.100 真三 3.9：owner 11 的同阵营英雄必须补回面板', () => {
  const cands = [
    ...[1, 2, 3, 4, 5].map((owner) => ({ owner, side: 0 })),
    ...[7, 8, 9, 10, 11].map((owner) => ({ owner, side: 1 })),
  ];
  assert.deepEqual(chooseAllies(cands, 5, 1, 1), [7, 8, 9, 10, 11]);
});

test('V6.0.100 Dota AI：所有单位 side=0 时必须退回 owner 半区，不能收敌人', () => {
  const cands = Array.from({ length: 12 }, (_, i) => ({ owner: i + 1, side: 0 }));
  assert.deepEqual(chooseAllies(cands, 5, 0, 1), [6, 7, 8, 9, 10]);
});

test('V6.0.100 敌方 side 与 owner 半区冲突时，side 判定整体作废并退回 owner 半区', () => {
  const cands = [
    { owner: 1, side: 1 }, // 敌方错误地站到 side=1
    ...[7, 8, 9, 10, 11].map((owner) => ({ owner, side: 1 })),
  ];
  assert.deepEqual(chooseAllies(cands, 5, 1, 1), [7, 8, 9, 10]);
});

test('V6.0.100 阵营位与 owner 半区反向时，仍按真实阵营位锁定 5 名队友', () => {
  const cands = [
    ...[1, 2, 3, 4, 5].map((owner) => ({ owner, side: 1 })),
    ...[7, 8, 9, 10, 11].map((owner) => ({ owner, side: 0 })),
  ];
  assert.deepEqual(chooseAllies(cands, 5, 0, 1), [7, 8, 9, 10, 11]);
});

test('V6.0.100 源码保留 side 可信判定与 owner 兜底，且不引入全局状态', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('int sideReliable = 0;'));
  assert.ok(c.includes('sideReliable = ((sideSame > 0 && sideDiff == 0) ||'));
  assert.ok(c.includes('(sideSame == 0 && sideDiff > 0));'));
  assert.ok(c.includes('int useSide = (sideReliable && g_mySide >= 0);'));
  assert.ok(c.includes('if (sideReliable && g_mySide >= 0) {'));
  assert.ok(c.includes('owner_team(ow) != g_myOwnerSide'));
  assert.ok(!c.includes('g_sideReliable'));
});

test('V6.0.100 版本号、版本说明与界面徽标统一', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.100');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.100');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.100');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.100'));
  assert.ok(read('version.json').includes('V6.0.100'));
});