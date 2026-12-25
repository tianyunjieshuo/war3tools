const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.56 队友大招代理退出按世代号隔离，旧代理迟到 exit 不再重启或断新连接', () => {
  const main = read('src/main.js');
  assert.ok(main.includes('let allyGeneration = 0;'));
  const stopStart = main.indexOf('function stopAllyAgent() {');
  const startStart = main.indexOf('function startAllyAgent() {');
  assert.ok(stopStart > 0 && startStart > stopStart);
  const stopBody = main.slice(stopStart, startStart);
  assert.ok(stopBody.includes('allyGeneration++;'), '停止代理时必须递增世代号，使旧进程的 exit 事件失效');
  const startBody = main.slice(startStart, main.indexOf('async function allyCommand', startStart));
  assert.ok(startBody.includes('const gen = ++allyGeneration;'));
  const exitIdx = startBody.indexOf("child.on('exit'");
  assert.ok(exitIdx > 0);
  const exitGuard = startBody.slice(exitIdx, exitIdx + 420);
  assert.ok(exitGuard.includes('if (gen !== allyGeneration || allyAgentProc !== child) return;'),
    '旧代理退出事件必须先做世代号与当前进程校验');
  assert.ok(exitGuard.indexOf('if (gen !== allyGeneration || allyAgentProc !== child) return;') < exitGuard.indexOf('allyStatus.connected = false;'),
    '必须在校验之前不得改动新连接状态');
  assert.ok(startBody.includes('if (gen !== allyGeneration) return;'), '延迟重启前还要再次确认世代号');
  assert.ok(startBody.includes('if (allyPipeSocket !== sock) return;'), '旧 socket 数据/关闭事件不得覆盖新连接状态');
});

test('V6.0.56 正式安装环境优先直接运行安装目录随包组件，AppData 仅作回退', () => {
  const main = read('src/main.js');
  const fnStart = main.indexOf('function extractRuntimeFile(name) {');
  const packagedIdx = main.indexOf('if (fs.existsSync(extPath)) {', fnStart);
  const appDataIdx = main.indexOf('if (fs.existsSync(dest)) {', fnStart);
  const devIdx = main.indexOf('const src = path.join(getRuntimeFileSource(), name);', fnStart);
  assert.ok(packagedIdx > fnStart && appDataIdx > packagedIdx && devIdx > appDataIdx,
    '应先在 resources\\runtime 查找随包组件，缺失时才回退 AppData 或开发态释放');
});

test('V6.0.56 版本号、更新日志与界面徽标统一', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.93');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.93'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  assert.ok(cl.includes('V6.0.42\n'));
  assert.ok(!cl.includes('V6.0.42（当前版本）'));
  for (const w of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!cl.includes(w), '更新日志不应出现禁用词：' + w);
  }
});

