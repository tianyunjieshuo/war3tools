const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const hotkeys = require('../src/lib/hotkeys');
const merit = require('../src/lib/merit');
const appearance = require('../src/lib/appearance');

test('V6.0.56 离线提示统一为「未检测到网络」且四语言同步', () => {
  const main = read('src/main.js');
  const i18n = read('src/i18n.js');
  assert.ok(main.includes("const NET_OFFLINE_MSG_ALLY = '未检测到网络'"));
  assert.ok(main.includes("const NET_OFFLINE_MSG_REDEEM = '未检测到网络'"));
  assert.ok(main.includes("const NET_OFFLINE_MSG_FEATURE = '未检测到网络'"));
  assert.ok(!main.includes('请连接互联网后再使用队友大招'));
  assert.ok(i18n.includes("'net.requiredAlly': '未检测到网络'"));
  assert.ok(i18n.includes("'net.requiredAlly': '未偵測到網路'"));
  assert.ok(i18n.includes("'net.requiredAlly': 'Network not detected'"));
  assert.ok(i18n.includes("'net.requiredAlly': 'Сеть не обнаружена'"));
});

test('V6.0.56 拉视野与录制快捷键具备默认值、四语言说明与 IPC', () => {
  assert.deepEqual(hotkeys.DEFAULT_HOTKEYS.cameraOut, { mod: 1, key: 39 });
  assert.deepEqual(hotkeys.DEFAULT_HOTKEYS.cameraIn, { mod: 1, key: 37 });
  assert.deepEqual(hotkeys.DEFAULT_HOTKEYS.recordStart, { mod: 1, key: 82 });
  assert.deepEqual(hotkeys.DEFAULT_HOTKEYS.recordStop, { mod: 1, key: 84 });
  assert.equal(hotkeys.isValidCameraHotkey(1, 39), true);
  assert.equal(hotkeys.isValidHotkey(1, 82), true);
  assert.equal(hotkeys.isValidHotkey(0, 39), false);
  const html = read('src/index.html');
  const renderer = read('src/renderer.js');
  const preload = read('src/preload.js');
  const main = read('src/main.js');
  assert.ok(html.includes('cameraOutHotkeyBtn') && html.includes('cameraInHotkeyBtn'));
  assert.ok(html.includes('recordStartHotkeyBtn') && html.includes('recordStopHotkeyBtn'));
  assert.ok(renderer.includes('initExtraHotkeys();'));
  assert.ok(renderer.includes("api.setCameraHotkey('out'") && renderer.includes("api.setCameraHotkey('in'"));
  assert.ok(renderer.includes("api.setRecordHotkey('start'") && renderer.includes("api.setRecordHotkey('stop'"));
  assert.ok(preload.includes('getCameraHotkeys') && preload.includes('setCameraHotkey'));
  assert.ok(preload.includes('getRecordHotkeys') && preload.includes('setRecordHotkey'));
  assert.ok(preload.includes('onRecordHotkey'));
  for (const ch of ['get-camera-hotkeys', 'set-camera-hotkey', 'get-record-hotkeys', 'set-record-hotkey']) {
    assert.ok(main.includes("'" + ch + "'"), ch);
  }
  const data = read('src/i18n-extra-data.js');
  assert.ok(data.includes('拉远视野快捷键已设置为'));
  assert.ok(data.includes('停止录制快捷键已设置为'));
  const i18n = read('src/i18n.js');
  for (const k of ['camera.outHotkey', 'camera.inHotkey', 'camera.outHotkeyHint', 'camera.inHotkeyHint', 'record.startHotkey', 'record.stopHotkey', 'record.startHotkeyHint', 'record.stopHotkeyHint']) {
    assert.equal(i18n.split("'" + k + "'").length - 1, 4, k + ' 应有四语言词条');
  }
});

test('V6.0.56 全局快捷键统一防重复并在设置端与界面端即时提示', () => {
  const main = read('src/main.js');
  const renderer = read('src/renderer.js');
  for (const name of ['改键切换方案', '计时器', '音乐暂停/继续', '队友大招面板', '拉视野·拉远', '拉视野·拉近', '开始录制', '停止录制']) {
    assert.ok(main.includes("name: '" + name + "'"), name);
  }
  assert.ok(main.includes('function hotkeyConflictError'));
  assert.ok((main.match(/hotkeyConflictError\(/g) || []).length >= 6);
  assert.ok(renderer.includes('describeHotkeyConflict'));
  assert.ok(renderer.includes("selfKind !== 'cameraOut'") && renderer.includes("selfKind !== 'cameraIn'"));
  assert.ok(renderer.includes("selfKind !== 'recordStart'") && renderer.includes("selfKind !== 'recordStop'"));
  assert.ok(renderer.includes('已被「') && renderer.includes('请换一个组合键'));
  const conf = read('src/csrc/war3key.c');
  for (const k of ['cameraOn', 'camOutMod', 'camOutKey', 'camInMod', 'camInKey', 'recStartMod', 'recStartKey', 'recStopMod', 'recStopKey']) {
    assert.ok(conf.includes(k), k);
  }
  assert.ok(conf.includes('triggerCameraZoom') && conf.includes('CameraSynthThread'));
  assert.ok(conf.includes('war3key_record_start.txt') && conf.includes('war3key_record_stop.txt'));
});

test('V6.0.56 挑战勋章共 20 枚：含 999/9999 至尊与终极钻石勋章大自在', () => {
  assert.equal(merit.TASK_MEDALS.length, 20);
  const names = merit.TASK_MEDALS.map((m) => m.name);
  assert.equal(new Set(names).size, 20);
  assert.ok(merit.TASK_MEDALS.some((m) => m.rule && m.rule.type === 'tasks' && m.rule.target === 999));
  assert.ok(merit.TASK_MEDALS.some((m) => m.rule && m.rule.type === 'tasks' && m.rule.target === 9999 && m.name === '至尊'));
  const last = merit.TASK_MEDALS[19];
  assert.equal(last.name, '大自在');
  assert.equal(last.rule.type, 'earned');
  assert.equal(last.rule.target, 999999999);
  assert.equal(last.icon, 'assets/medals/medal-task-20.png');
  assert.ok(fs.existsSync(path.join(root, 'src/assets/medals/medal-task-20.png')));
  const data = read('src/i18n-extra-data.js');
  for (const s of ['至尊', '大自在', '钻石', '功勋不朽']) assert.ok(data.includes(s), s);
  const extra = read('src/i18n-extra.js');
  assert.ok(extra.includes('累计完成\\s*(\\d+)\\s*个每日挑战'));
  assert.ok(extra.includes('累计获得\\s*(\\d+)\\s*功勋值'));
});

test('V6.0.56 功勋数据导出/导入门槛为累计活跃满 3 年，界面与源码去除「凭证」字样', () => {
  assert.equal(merit.CREDENTIAL_UNLOCK_ACTIVE_DAYS, 1095);
  const main = read('src/main.js');
  const renderer = read('src/renderer.js');
  assert.ok(main.includes('CREDENTIAL_UNLOCK_ACTIVE_DAYS'));
  assert.ok(renderer.includes('|| 1095'));
  for (const f of ['src/main.js', 'src/renderer.js', 'src/index.html', 'src/style.css', 'src/i18n.js', 'src/i18n-extra.js', 'src/i18n-extra-data.js', 'src/assets/CHANGELOG.txt']) {
    const s = read(f);
    assert.ok(!s.includes('凭证'), f + ' 不应包含“凭证”');
  }
});

test('V6.0.56 删除待对局扣费，赞助档位为 100/300/666/6666/66666/666666，投稿统一 300', () => {
  const renderer = read('src/renderer.js');
  assert.ok(!renderer.includes('待对局扣费'));
  assert.deepEqual(appearance.SPONSOR_TIERS.map((t) => t.amount), [100, 300, 666, 6666, 66666, 666666]);
  assert.equal(appearance.CONTRIBUTION_UNIFIED_AMOUNT, 300);
  for (const c of appearance.CONTRIBUTION_TIERS) assert.equal(c.amount, 300);
  // 仅检查页面文案，避免页脚官方 SVG 图标 path 中的数字造成误判
  assert.ok(!/188\s*功勋|¥\s*188/.test(read('src/index.html')));
  const data = read('src/i18n-extra-data.js');
  assert.ok(data.includes("'300 功勋值'"));
  assert.ok(data.includes('至尊金主'));
  assert.ok(read('src/style.css').includes('sponsor-666666'));
  assert.ok(!read('src/style.css').includes('sponsor-99999'));
});

test('V6.0.56 版本与四语言翻译数据完整', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.version, '6.0.101');
  const data = fs.readFileSync(path.join(root, 'src/i18n-extra-data.js'), 'utf8');
  const m = /'未检测到网络': \['([^']+)', '([^']+)'\]/.exec(data);
  assert.ok(m && m[1] === 'Network not detected' && m[2] === 'Сеть не обнаружена');
  assert.ok(data.includes('拉视野·拉远') && data.includes('拉视野·拉近'));
  assert.ok(data.includes('开始录制快捷键已设置为'));
});

