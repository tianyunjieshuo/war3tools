const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const FORBIDDEN = /\b6\.0\.(?!(?:2|3)\b)\d+\b/;

test('V6.0.100 安装包内的更新日志只保留 V6.0.3 / V6.0.2', () => {
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.3'), '必须保留 V6.0.3');
  assert.ok(cl.includes('V6.0.2'), '必须保留 V6.0.2');
  assert.ok(!FORBIDDEN.test(cl), '安装包更新日志不得出现 V6.0.3 / V6.0.2 以外的版本号');
  assert.ok(!cl.includes('（当前版本）'), '不再标记当前版本条目');
  assert.ok(!fs.existsSync(path.join(root, 'src/assets/CHANGELOG.txt.bak-20261225')), '旧日志备份不能留在安装目录');
});

test('V6.0.100 对外 CHANGELOG 同样只保留 V6.0.3 / V6.0.2', () => {
  const cl = read('CHANGELOG.md');
  assert.ok(cl.includes('## V6.0.3'));
  assert.ok(cl.includes('## V6.0.2'));
  assert.ok(!FORBIDDEN.test(cl), '公开更新记录不得出现 V6.0.3 / V6.0.2 以外的版本号');
});

test('V6.0.100 删除的日志已内部归档，不会随安装包发布', () => {
  const archive = 'docs/内部资料/更新日志归档_V6.0.40-V6.0.96_20261226.txt';
  assert.ok(fs.existsSync(path.join(root, archive)), '内部归档必须存在');
  const text = read(archive);
  assert.ok(text.includes('V6.0.96') && text.includes('V6.0.40'), '归档应保留完整范围');
  const pkg = JSON.parse(read('package.json'));
  assert.ok(!(pkg.build.files || []).some((p) => p.includes('docs')), 'docs 不能进入安装包');
});

test('V6.0.100 版本号在界面、组件与发布文件中保持一致', () => {
  const pkg = JSON.parse(read('package.json'));
  const lock = JSON.parse(read('package-lock.json'));
  const ver = JSON.parse(read('version.json'));
  assert.equal(pkg.version, '6.0.100');
  assert.equal(lock.version, '6.0.100');
  assert.equal(lock.packages[''].version, '6.0.100');
  assert.equal(ver.version, '6.0.100');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.100'));
  assert.ok(read('src/csrc/war3ally.c').includes('#define APP_VER   L"6.0.100"'));
});

test('V6.0.100 启动时覆盖用户目录里的旧更新日志', () => {
  const main = read('src/main.js');
  assert.ok(main.includes('function syncChangelogToUserData()'));
  assert.ok(main.includes("const dest = path.join(app.getPath('userData'), '更新日志.txt')"));
  assert.ok(main.includes('syncChangelogToUserData();'));
  assert.ok(main.includes('cleanupLegacyRuntime();\n    syncChangelogToUserData();'), '启动流程必须覆盖旧日志');
});

test('V6.0.100 正式构建仍走全量加固链路', () => {
  const build = read('tools/build_hardened.ps1');
  for (const marker of ['patch_pe_hash.mjs', 'harden_app.mjs', 'after_pack.cjs', 'vmguard.exe', 'electron-builder', '只允许 V6.0.2 与 V6.0.3']) {
    assert.ok(build.includes(marker), '加固构建缺少 ' + marker);
  }
  const harden = read('tools/harden_app.mjs');
  for (const marker of ['chachaBlock', 'createHmac', 'timingSafeEqual', 'runtime-seal.js', 'selfDefending: heavy']) {
    assert.ok(harden.includes(marker), '应用加固缺少 ' + marker);
  }
  const after = read('tools/after_pack.cjs');
  for (const marker of ['flipFuses', 'EnableNodeCliInspectArguments', 'OnlyLoadAppFromAsar', 'patchAsarSeal']) {
    assert.ok(after.includes(marker), 'Electron 安全熔断缺少 ' + marker);
  }
});