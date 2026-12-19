const test = require('node:test');
const assert = require('node:assert/strict');
const {
  MAX_SCHEMES,
  KEYBIND_PRESETS,
  defaultKeybindSchemes,
  ensureKeybindSchemes,
  schemeHasMappings,
  nextNonEmptySchemeId,
} = require('../src/lib/keybind-schemes');

test('默认改键方案为 60 套，id 连续', () => {
  const schemes = defaultKeybindSchemes();
  assert.equal(MAX_SCHEMES, 60);
  assert.equal(schemes.length, 60);
  assert.equal(KEYBIND_PRESETS.length, 13);
  schemes.forEach((s, i) => assert.equal(s.id, i + 1));
  assert.equal(schemes[0].name, '曹操');
  assert.equal(schemes[12].name, '赵云2');
  assert.equal(schemes[13].name, '自定义 14');
  assert.ok(schemeHasMappings(schemes[0]));
  assert.ok(!schemeHasMappings(schemes[59]));
});

test('老配置扩充到 60 套时保留已有自定义方案', () => {
  const old = [{ id: 1, name: '我的曹操', mappings: { 65: '66' } }, { id: 14, name: '14 号', mappings: { 81: '87' } }];
  const out = ensureKeybindSchemes(old);
  assert.equal(out.length, 60);
  assert.equal(out[0].name, '我的曹操');
  assert.deepEqual(out[0].mappings, { 65: '66' });
  assert.equal(out[13].name, '14 号');
  assert.equal(out[59].id, 60);
});

test('切换方案时跳过空方案（keyagent 同逻辑的 JS 校验）', () => {
  const schemes = [
    { id: 1, name: 'A', mappings: { 65: '66' } },
    { id: 2, name: '空1', mappings: {} },
    { id: 3, name: '空2', mappings: { 65: '' } },
    { id: 4, name: 'B', mappings: { 81: '87' } },
    { id: 5, name: '空3', mappings: {} },
    { id: 6, name: 'C', mappings: { 87: '81' } },
  ];
  assert.equal(nextNonEmptySchemeId(schemes, 1), 4);
  assert.equal(nextNonEmptySchemeId(schemes, 4), 6);
  assert.equal(nextNonEmptySchemeId(schemes, 6), 1);
  assert.equal(nextNonEmptySchemeId(schemes, 2), 4);
  assert.equal(nextNonEmptySchemeId(schemes, 3), 4);
});

test('只有当前方案非空时保持当前不变（返回 null）', () => {
  const schemes = [
    { id: 1, name: 'A', mappings: { 65: '66' } },
    { id: 2, name: '空', mappings: {} },
    { id: 3, name: '空', mappings: {} },
  ];
  assert.equal(nextNonEmptySchemeId(schemes, 1), null);
  // 当前为空方案时，应跳到下一个非空方案
  assert.equal(nextNonEmptySchemeId(schemes, 2), 1);
});
test('默认自带三套完整游戏目录方案（默认13 + 真三V3.9D 13 + 真三AR 52）', () => {
  const { defaultKeybindGroups } = require('../src/lib/keybind-schemes');
  const groups = defaultKeybindGroups();
  assert.deepEqual(groups.map((g) => g.name), ['默认', '真三V3.9D', '真三AR']);
  assert.deepEqual(groups.map((g) => g.schemes.length), [60, 60, 60]);
  assert.deepEqual(groups.map((g) => g.schemes.filter((s) => schemeHasMappings(s)).length), [13, 13, 52]);
  // 每次调用互相独立，避免运行期改动污染下一次默认值
  groups[2].schemes[0].mappings['27'] = '999';
  const again = defaultKeybindGroups();
  assert.notEqual(again[2].schemes[0].mappings['27'], '999');
});

test('老配置自动迁移为 1 个默认游戏目录，保留原 60 套与当前方案', () => {
  const { ensureKeybindGroups, activeKeybindGroup, MAX_GROUPS } = require('../src/lib/keybind-schemes');
  assert.equal(MAX_GROUPS, 20);
  const legacy = {
    enabled: true,
    current: 4,
    schemes: defaultKeybindSchemes().map((s) => s.id === 4 ? { ...s, name: '我的郭嘉' } : s),
  };
  ensureKeybindGroups(legacy);
  assert.equal(legacy.groups.length, 1);
  assert.equal(legacy.groups[0].id, 1);
  assert.equal(legacy.groups[0].name, '默认');
  assert.equal(legacy.groups[0].current, 4);
  assert.equal(legacy.groups[0].schemes.length, 60);
  assert.equal(legacy.groups[0].schemes[3].name, '我的郭嘉');
  assert.equal(legacy.activeGroupId, 1);
  assert.equal(legacy.current, 4); // 顶层兼容镜像同步
  assert.equal(activeKeybindGroup(legacy).id, 1);
});

test('多个游戏目录各自独立，只把激活目录同步到顶层镜像，最多 20 个', () => {
  const { ensureKeybindGroups, makeKeybindGroup, activeKeybindGroup, MAX_GROUPS } = require('../src/lib/keybind-schemes');
  const g1 = makeKeybindGroup(1, '默认', defaultKeybindSchemes(), 2);
  const g2 = makeKeybindGroup(2, '真三', null, 5);
  assert.equal(g2.schemes.length, 60);
  assert.ok(!schemeHasMappings(g2.schemes[0])); // 新目录是空白方案，不带英雄预设
  assert.equal(g2.current, 5);
  const state = {
    activeGroupId: 2,
    groups: [g1, g2, makeKeybindGroup(3, 'DOTA', null, 1)],
  };
  ensureKeybindGroups(state);
  assert.equal(state.groups.length, 3);
  assert.equal(activeKeybindGroup(state).name, '真三');
  assert.equal(state.current, 5);
  assert.ok(!schemeHasMappings(state.schemes[0])); // 顶层镜像只反映当前选中的「真三」目录
  // 超出 20 的非法 id 会被丢弃
  state.groups.push(makeKeybindGroup(21, '越界', null, 1));
  ensureKeybindGroups(state);
  assert.ok(state.groups.length <= MAX_GROUPS);
  assert.ok(state.groups.every((g) => g.id >= 1 && g.id <= MAX_GROUPS));
});
