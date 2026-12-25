const test = require('node:test');
const assert = require('node:assert/strict');
const {
  MUSIC_MAX_GROUPS,
  cleanMusicGroupName,
  sanitizeMusicFiles,
  normalizeMusicState,
} = require('../src/lib/music-groups');
const { createDefaultConfig } = require('../src/lib/config-defaults');

test('老配置的 musicFiles 自动迁移为默认目录', () => {
  const legacy = [
    { name: 'A.mp3', path: 'C:/music/A.mp3' },
    { name: 'B.mp3', path: 'C:/music/B.mp3' },
  ];
  const r = normalizeMusicState(undefined, undefined, legacy);
  assert.equal(r.groups.length, 1);
  assert.equal(r.groups[0].id, 1);
  assert.equal(r.groups[0].name, '默认');
  assert.equal(r.activeMusicGroupId, 1);
  assert.deepEqual(r.groups[0].files, legacy);
});

test('空配置生成默认音乐目录', () => {
  const r = normalizeMusicState([], 99, []);
  assert.deepEqual(r, { groups: [{ id: 1, name: '默认', files: [] }], activeMusicGroupId: 1 });
});

test('音乐目录最多保留 20 组', () => {
  const groups = [];
  for (let i = 1; i <= 25; i++) groups.push({ id: i, name: '目录' + i, files: [] });
  const r = normalizeMusicState(groups, 3, []);
  assert.equal(r.groups.length, MUSIC_MAX_GROUPS);
  assert.equal(r.groups[0].id, 1);
  assert.equal(r.groups[19].id, 20);
});

test('无效/重复目录 ID 自动修正，活动目录失效时回退到第一组', () => {
  const r = normalizeMusicState([
    { id: 0, name: '甲', files: [] },
    { id: 2, name: '乙', files: [] },
    { id: 2, name: '丙', files: [] },
    { id: 999, name: '丁', files: [] },
  ], 999, []);
  assert.equal(r.groups.length, 4);
  assert.deepEqual(r.groups.map((g) => g.id), [1, 2, 3, 4]);
  assert.equal(r.activeMusicGroupId, 1);
  assert.equal(r.groups[2].name, '丙');
});

test('目录内音乐过滤非法条目并按路径去重（保持原顺序）', () => {
  const files = sanitizeMusicFiles([
    { name: 'A', path: 'C:/a.mp3' },
    { name: 'A重复', path: 'C:/a.mp3' },
    { name: '', path: 'C:/bad.mp3' },
    { name: '没有路径', path: '' },
    null,
    { name: 'B', path: 'C:/b.mp3' },
  ]);
  assert.deepEqual(files, [
    { name: 'A', path: 'C:/a.mp3' },
    { name: 'B', path: 'C:/b.mp3' },
  ]);
});

test('目录名清理换行、首尾空白并限制长度 24，空名回退为目录 ID', () => {
  assert.equal(cleanMusicGroupName('  战斗\n音乐\t '), '战斗 音乐');
  assert.equal(cleanMusicGroupName('   '), '');
  assert.equal(cleanMusicGroupName('一'.repeat(40)).length, 24);
  const r = normalizeMusicState([{ id: 5, name: '   ', files: [] }], 5, []);
  assert.equal(r.groups[0].name, '目录 5');
});

test('多目录各自保留自己的音乐列表', () => {
  const r = normalizeMusicState([
    { id: 1, name: '战斗', files: [{ name: '战歌', path: 'C:/war.mp3' }] },
    { id: 2, name: '怀旧', files: [{ name: '老歌', path: 'C:/old.mp3' }] },
  ], 2, []);
  assert.equal(r.activeMusicGroupId, 2);
  assert.equal(r.groups[0].files[0].name, '战歌');
  assert.equal(r.groups[1].files[0].name, '老歌');
});

test('默认配置包含音乐目录字段', () => {
  const cfg = createDefaultConfig();
  assert.deepEqual(cfg.musicGroups, []);
  assert.equal(cfg.activeMusicGroupId, 1);
  assert.deepEqual(cfg.musicFiles, []);
});