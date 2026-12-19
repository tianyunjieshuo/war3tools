const test = require('node:test');
const assert = require('node:assert/strict');
const {
  DEFAULT_HOTKEYS,
  hotkeyLabel,
  isValidHotkey,
  normalizeHotkey,
  findHotkeyConflict,
} = require('../src/lib/hotkeys');
const { planLiveCheck, toCachedResult } = require('../src/lib/live-check');

test('默认热键：Alt+F6 切方案、Alt+P 计时、Alt+M 音乐暂停，互不冲突', () => {
  assert.equal(hotkeyLabel(DEFAULT_HOTKEYS.switchScheme.mod, DEFAULT_HOTKEYS.switchScheme.key), 'Alt+F6');
  assert.equal(hotkeyLabel(DEFAULT_HOTKEYS.timer.mod, DEFAULT_HOTKEYS.timer.key), 'Alt+P');
  assert.equal(hotkeyLabel(DEFAULT_HOTKEYS.music.mod, DEFAULT_HOTKEYS.music.key), 'Alt+M');
  assert.equal(findHotkeyConflict(DEFAULT_HOTKEYS.music, [
    { name: '改键切换', hotkey: DEFAULT_HOTKEYS.switchScheme },
    { name: '计时器', hotkey: DEFAULT_HOTKEYS.timer },
  ]), null);
});

test('热键合法性校验与非法回退', () => {
  assert.ok(isValidHotkey(1, 117));
  assert.ok(isValidHotkey(0, 112)); // F1 功能键单按也允许
  assert.ok(!isValidHotkey(0, 65)); // 单字母不允许
  assert.ok(!isValidHotkey(1, 13)); // Enter 禁用
  assert.ok(!isValidHotkey(1, 18)); // Alt 不能当主键
  const fb = DEFAULT_HOTKEYS.music;
  assert.deepEqual(normalizeHotkey(1, 0, fb), { mod: fb.mod, key: fb.key });
  assert.deepEqual(normalizeHotkey(null, null, fb), { mod: fb.mod, key: fb.key });
});

test('热键重复检测覆盖改键/计时器/音乐', () => {
  const hit = findHotkeyConflict({ mod: 1, key: 117 }, [
    { name: '计时器', hotkey: { mod: 1, key: 80 } },
    { name: '改键切换方案', hotkey: { mod: 1, key: 117 } },
  ]);
  assert.ok(hit);
  assert.equal(hit.name, '改键切换方案');
  assert.equal(hit.label, 'Alt+F6');
  const hit2 = findHotkeyConflict({ mod: 1, key: 80 }, [
    { name: '计时器', hotkey: { mod: 1, key: 80 } },
  ]);
  assert.equal(hit2.name, '计时器');
});

test('直播检测关闭时绝不对任何房间发起检测（含无缓存房间）', () => {
  const rooms = [{ id: 'a' }, { id: 'b' }];
  const cache = new Map([['a', { online: true, viewers: 27, title: '直播中' }]]);
  const planOff = planLiveCheck(false, rooms, cache);
  assert.equal(planOff.length, 2);
  assert.equal(planOff.every((x) => x.shouldFetch === false), true);
  // 有缓存的返回缓存，无缓存的不能联网
  assert.deepEqual(toCachedResult(rooms[0], planOff[0].cached), { id: 'a', online: true, viewers: 27, title: '直播中', error: '' });
  assert.deepEqual(toCachedResult(rooms[1], planOff[1].cached), { id: 'b', online: false, viewers: null, title: '', error: '' });
});

test('直播检测开启时只检测没有缓存的房间', () => {
  const rooms = [{ id: 'a' }, { id: 'b' }];
  const cache = new Map([['a', { online: true, viewers: 5, title: '' }]]);
  const planOn = planLiveCheck(true, rooms, cache);
  assert.equal(planOn[0].shouldFetch, false);
  assert.equal(planOn[1].shouldFetch, true);
});