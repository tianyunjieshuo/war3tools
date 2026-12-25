const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.93 后台组件起不来只停用功能，不再关掉整个软件', () => {
  const m = read('src/main.js');
  assert.ok(!m.includes('核心后台组件异常退出'), '不再出现“程序已停止”的致命提示');
  const keyFn = m.slice(m.indexOf('function keyAgentFatalExit()'), m.indexOf('function scheduleKeyAgentRestart()'));
  assert.ok(!keyFn.includes('app.exit('), '改键组件失败不再退出主程序');
  const tmFn = m.slice(m.indexOf('function timerFatalExit()'), m.indexOf('function scheduleTimerRestart()'));
  assert.ok(!tmFn.includes('app.exit('), '计时器失败不再退出主程序');
  assert.ok(keyFn.includes('reportRuntimeWarning'), '失败要提示到界面');
  assert.ok(keyFn.includes('}, 30000).unref?.();'), '失败 30 秒后要自动再试，环境恢复能自愈');
});

test('V6.0.93 组件正常退出（code=0）按残留实例处理，先清理再拉起', () => {
  const m = read('src/main.js');
  assert.ok(m.includes("if (code === 0 && keyAgentRestartCount < 2)"), '改键：正常退出走单独分支');
  assert.ok(m.includes("if (code === 0 && timerRestartCount < 2)"), '计时器：正常退出走单独分支');
  assert.ok(m.includes("killProcessImagesAsync(['tianguangyunying4.exe']).then"), '拉起前清残留改键进程');
  assert.ok(m.includes("killProcessImagesAsync(['tianguangyunying9.exe', 'war3timer.exe']).then"), '拉起前清残留计时器进程');
});

test('V6.0.93 托盘回调与未捕获异常都有兜底，不再弹主进程报错', () => {
  const m = read('src/main.js');
  assert.ok(m.includes("process.on('uncaughtException'"), '要收住未捕获异常');
  assert.ok(m.includes("process.on('unhandledRejection'"), '要收住未处理的 Promise 拒绝');
  assert.ok(m.includes('const showMain = () => {'), '托盘用统一的显示函数');
  assert.ok(m.includes('if (!mainWindow || mainWindow.isDestroyed()) { createWindow(); return; }'), '窗口被销毁时重建而不是直接 show');
  assert.ok(m.includes("tray.on('double-click', showMain)"), '双击走安全函数');
  assert.ok(m.includes("mainWindow.on('closed', () => { mainWindow = null; })"), '关闭后清空引用');
});

test('V6.0.93 安装前先结束运行中的程序，避免 resources 被占用', () => {
  const n = read('build/installer.nsh');
  assert.ok(n.includes('!macro customInit'), '要有安装前钩子');
  assert.ok(n.includes('taskkill /F /IM "魔兽工具箱火速版丨天光云影解说.exe"'), '结束主程序');
  assert.ok(n.includes('taskkill /F /IM tianguangyunying9.exe'), '结束计时器组件');
  assert.ok(n.includes('taskkill /F /IM tianguangyunying4.exe'), '结束改键组件');
});

test('V6.0.93 版本号与日志同步', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.93');
  assert.ok(read('src/index.html').includes('V6.0.93'));
  assert.ok(read('src/assets/CHANGELOG.txt').includes('V6.0.93（当前版本）'));
});

test('V6.0.93 组件单实例判重要看同名进程，残留内核对象不能把新进程顶掉', () => {
  for (const f of ['src/csrc/war3key.c', 'src/csrc/war3timer.c']) {
    const c = read(f);
    assert.ok(c.includes('self_instance_alive'), f + '：要有同名进程判重');
    assert.ok(/ERROR_ALREADY_EXISTS && self_instance_alive\(\)/.test(c), f + '：互斥体存在时还要确认真有实例');
  }
});

test('V6.0.93 组件恢复后首页提示条自动消失，且文案不再指认安全软件', () => {
  const m = read('src/main.js');
  assert.ok(m.includes('function clearRuntimeWarning(file)'), '要有清除提示的入口');
  assert.ok(m.includes("clearRuntimeWarning('tianguangyunying4.exe')"), '改键稳定运行后清提示');
  assert.ok(m.includes("clearRuntimeWarning('tianguangyunying9.exe')"), '计时器稳定运行后清提示');
  assert.ok(m.includes("clearRuntimeWarning('tianguangyunying8.exe')"), '队友大招连上后清提示');
  const r = read('src/renderer.js');
  assert.ok(!r.includes('安全软件拦截了后台组件'), '标题不再指认安全软件');
  assert.ok(r.includes("w.removed"), '支持单个组件恢复后局部移除提示');
  const h = read('src/index.html');
  assert.ok(!h.includes('安全软件拦截了后台组件'), '静态标题同样不指认安全软件');
});

