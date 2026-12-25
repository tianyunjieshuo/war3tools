const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function startupBody() {
  const src = read('src/main.js');
  const start = src.indexOf('async function runStartupStages(');
  assert.ok(start > 0, '缺少启动阶段编排函数');
  const end = src.indexOf('const gotLock = app.requestSingleInstanceLock();', start);
  assert.ok(end > start, '启动阶段编排函数范围异常');
  return src.slice(start, end);
}

test('V6.0.93 启动优化：读 Game.dll 版本不再启动 PowerShell', () => {
  const src = read('src/main.js');
  assert.ok(src.includes('function readPeFilePrivatePart('), '缺少内置 PE 版本号解析');
  const start = src.indexOf('function readGameBuild(');
  const nextFn = src.indexOf('\nfunction ', start + 10);
  const fn = src.slice(start, nextFn > start ? nextFn : start + 1600);
  assert.ok(!/powershell/i.test(fn), '读版本号不能再用 PowerShell（每次启动会阻塞主进程）');
  assert.ok(!/execFileSync|spawnSync/.test(fn), '读版本号不能有同步子进程调用');
  assert.ok(fn.includes('loadGameBuildDisk()'), '版本号要能从磁盘缓存复用');
  assert.ok(src.includes('gamebuild-cache.json'), '缺少跨启动版本号缓存文件');
});

test('V6.0.93 启动优化：后台任务改为分片异步执行', () => {
  const body = startupBody();
  assert.ok(body.includes('const gap = () => new Promise((r) => setTimeout(r, 0));'), '阶段之间必须让出事件循环');
  const marks = (body.match(/await gap\(\);/g) || []).length;
  assert.ok(marks >= 8, '至少要拆成 8 个时间片');
  for (const label of ['显血设置', '技能文件部署', '后台组件', '功勋计时', '显蓝同步', '状态刷新', '轮询与热键', '预置列表']) {
    assert.ok(body.includes(`mark('${label}')`), '缺少阶段耗时记录：' + label);
  }
  // 阶段里不能再用同步版本，否则仍会堵住主进程
  for (const bad of ['ensureHealthbarsOn();', 'cleanupSkillcdAll();', 'deploySkillcdToAll();', 'deployToAll();', 'ensureAllowLocalFiles();']) {
    assert.ok(!body.includes(bad), '启动阶段仍存在同步调用：' + bad);
  }
  assert.ok(body.includes('ensureHealthbarsOnAsync()'), '显血要走异步实现');
  assert.ok(body.includes('cleanupSkillcdAllAsync()') && body.includes('deploySkillcdToAllAsync()'), '技能文件要走异步实现');
  assert.ok(body.includes('deployToAllAsync()'), '显蓝同步要走异步实现');
  // 拉起后台组件要等系统结束旧进程，必须放到独立异步链路，不能占启动时间片
  assert.ok(body.includes('startBackgroundAgentsAsync();'), '拉起组件的链路缺失');
  assert.ok(!body.includes('await killProcessImagesAsync('), '结束残留进程不能占用启动时间片');
  assert.ok(read('src/main.js').includes('async function startBackgroundAgentsAsync()'), '缺少异步拉起组件的实现');
});

test('V6.0.93 启动优化：关键节点有耗时日志，方便以后定位变慢的原因', () => {
  const src = read('src/main.js');
  for (const label of ['运行时校验', '环境检查', '读取设置', '运行许可', '准备界面', '窗口与托盘']) {
    assert.ok(src.includes(`bootMark('${label}')`), '缺少启动节点记录：' + label);
  }
  // 平台目录枚举做短缓存，避免每次都扫上万条目的临时目录
  assert.ok(src.includes('const yyDirCache = new Map();'), '缺少平台目录短缓存');
  assert.ok(/yyDirCache\.get\(baseDir\)[\s\S]{0,80}now - hit\.at < 3000/.test(src), '平台目录缓存必须有 3 秒有效期');
});

test('V6.0.93 启动优化：日志里的阶段名不会被敏感词过滤吞掉', () => {
  const src = read('src/main.js');
  const m = src.match(/const LOG_SENSITIVE_RE = \/(.*)\/i;/);
  assert.ok(m, '缺少日志敏感词正则');
  const re = new RegExp(m[1], 'i');
  const body = startupBody();
  const labels = [...body.matchAll(/mark\('([^']+)'\)/g)].map((x) => x[1]);
  assert.ok(labels.length >= 8, '阶段标签数量不足');
  for (const label of labels) {
    assert.ok(!re.test(label), '阶段标签会被日志过滤吞掉：' + label);
  }
});

test('V6.0.93 启动优化：文件相同就不再重复写入', () => {
  const src = read('src/main.js');
  for (const fn of ['copyFileIfChangedAsync', 'deployToAllAsync', 'deploySkillcdToAllAsync', 'cleanupSkillcdAllAsync', 'ensureAllowLocalFilesAsync', 'ensureHealthbarsOnAsync', 'runPool']) {
    assert.ok(src.includes('async function ' + fn + '(') || src.includes('function ' + fn + '('), '缺少异步实现：' + fn);
  }
  const start = src.indexOf('async function deployToAllAsync(');
  const end = src.indexOf('async function ensureAllowLocalFilesAsync(');
  const body = src.slice(start, end);
  assert.ok(body.includes('fs.promises'), '显蓝同步必须走异步文件接口');
  assert.ok(body.includes('mixSame') && body.includes('iniSame'), '内容一致时必须跳过写入');
  assert.ok(!/writeFileSync|copyFileSync/.test(body), '异步版本里不能混入同步写文件');
});

test('V6.0.93 启动优化：联网类任务延后，不和首屏抢资源', () => {
  const body = startupBody();
  const live = body.indexOf('startLivePolling()');
  const up = body.indexOf('maybeAutoCheckUpdate()');
  assert.ok(live > 0 && up > 0, '联网任务缺失');
  assert.ok(/setTimeout\(\(\) => \{ try \{ startLivePolling\(\); \} catch \(e\) \{\} \}, 2000\)/.test(body), '直播巡检要延后 2 秒');
  assert.ok(/setTimeout\(\(\) => \{ try \{ maybeAutoCheckUpdate\(\); \} catch \(e\) \{\} \}, 4000\)/.test(body), '更新检查要延后 4 秒');
});

test('V6.0.93 版本号与更新日志同步', () => {
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'), '更新日志缺少当前版本块');
  assert.equal((cl.match(/（当前版本）/g) || []).length, 1, '只能有一个“（当前版本）”');
  assert.ok(read('src/csrc/war3ally.c').includes('#define APP_VER   L"6.0.93"'), '组件版本号未升级');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.93'), '界面版本徽标未升级');
  assert.ok(read('package.json').includes('"version": "6.0.93"'), 'package.json 版本号未升级');
});

