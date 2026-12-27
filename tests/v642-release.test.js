const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const NEW_ASSETS = [
  'tianguangyunying1.exe', 'tianguangyunying2.exe', 'tianguangyunying3.exe',
  'tianguangyunying4.exe', 'tianguangyunying5.mix', 'tianguangyunying6.exe',
  'tianguangyunying7.mix', 'tianguangyunying8.exe', 'tianguangyunying9.exe',
];
const OLD_ASSETS = [
  'ffmpeg.exe', 'hp120.exe', 'injector.exe', 'keyagent.exe', 'ManaBar127.mix',
  'vmguard.exe', 'W3ManaBars.mix', 'war3ally.exe', 'war3timer.exe',
];

test('V6.0.56 运行时资源统一改名为 tianguangyunying1～9，旧文件名不再存在', () => {
  for (const name of NEW_ASSETS) {
    assert.ok(fs.existsSync(path.join(root, 'src', 'assets', name)), '缺少资源：' + name);
  }
  for (const name of OLD_ASSETS) {
    assert.ok(!fs.existsSync(path.join(root, 'src', 'assets', name)), '旧资源仍存在：' + name);
  }
  const main = read('src/main.js');
  for (const name of NEW_ASSETS) assert.ok(main.includes(name), 'main.js 应包含：' + name);
  assert.ok(main.includes("asset: 'tianguangyunying7.mix'"));
  assert.ok(main.includes("asset: 'tianguangyunying5.mix'"));
  assert.ok(main.includes("'tianguangyunying4.exe': '改键 / 音乐热键'"));
  assert.ok(main.includes("'tianguangyunying9.exe': '计时器'"));
  assert.ok(main.includes("'tianguangyunying8.exe': '队友大招'"));
});

test('V6.0.56 安装器与打包配置同步新文件名并清理旧残留', () => {
  const nsh = read('build/installer.nsh');
  for (const name of OLD_ASSETS) assert.ok(nsh.includes('Delete "$INSTDIR\\resources\\runtime\\' + name + '"') && nsh.includes('Delete "$APPDATA\\war3tools\\runtime\\' + name + '"'), '安装器应清理：' + name);
  // ffmpeg（1）与 vmguard（6）旧版也不复制到 AppData，运行时直接取安装目录 resources\runtime
  for (const name of NEW_ASSETS.filter((n) => !['tianguangyunying1.exe', 'tianguangyunying6.exe'].includes(n))) {
    assert.ok(nsh.includes(name), '安装器应复制：' + name);
  }
  const pkg = JSON.parse(read('package.json'));
  const flat = JSON.stringify(pkg.build);
  for (const name of NEW_ASSETS) assert.ok(flat.includes(name), 'package.json 应包含：' + name);
  for (const name of OLD_ASSETS) assert.ok(!flat.includes(name), 'package.json 不应包含旧文件：' + name);
  const build = read('tools/build_hardened.ps1');
  for (const name of NEW_ASSETS) assert.ok(build.includes(name), '构建脚本应包含：' + name);
});

test('V6.0.56 普通组件使用系统通用图标，仅计时与改键组件保留云朵图标', () => {
  const allyRc = read('src/csrc/war3ally.rc');
  assert.ok(!/^\s*1\s+ICON\b/m.test(allyRc), '队友大招组件不应再嵌入自定义图标');
  assert.ok(read('src/csrc/keyagent.rc').includes('1 ICON "keyagent.ico"'), '改键组件保留云朵图标');
  assert.ok(read('src/csrc/war3timer.rc').includes('1 ICON "keyagent.ico"'), '计时器组件保留云朵图标');
});

test('V6.0.93 安全中心说明不再点名组件、不写拦截原因的技术细节', () => {
  const html = read('src/index.html');
  assert.ok(!html.includes('代码签名证书'));
  for (const leak of ['tianguangyunying4.exe', 'tianguangyunying9.exe', 'tianguangyunying8.exe', '键盘监听', '进程注入', '显蓝注入']) {
    assert.ok(!html.includes(leak), '安全中心说明不应出现：' + leak);
  }
  assert.ok(html.includes('工具箱的运行文件'));
  const i18n = read('src/i18n.js');
  for (const old of ['keyagent.exe', 'war3timer.exe', 'war3ally.exe']) {
    assert.ok(!i18n.includes(old), 'i18n 不应残留旧组件名：' + old);
  }
});

test('V6.0.56 规则说明五个小标题颜色统一，不再单独使用绿色', () => {
  const css = read('src/style.css');
  assert.ok(!css.includes('.merit-ach.on .merit-ach-name'));
  assert.ok(!css.includes('html[data-theme="light"] .merit-ach.on .merit-ach-name'));
  assert.ok(css.includes('.merit-ach-name { font-size: 13px; font-weight: 800; color: #ffd987; }'));
  assert.ok(css.includes('html[data-theme="light"] .merit-ach-name'));
});

test('V6.0.100 更新日志只保留当前与早期版本', () => {
  const lines = read('src/assets/CHANGELOG.txt').split(/\r?\n/).map((l) => l.trim());
  for (let n = 4; n <= 39; n++) {
    assert.equal(lines.includes('V6.0.' + n), false, '更新日志不应保留 V6.0.' + n);
  }
  assert.ok(lines.includes('V6.0.3'));
  assert.equal(lines.includes('V6.0.41'), false);
  assert.equal(lines.includes('V6.0.40'), false);
  for (const old of ['V6.0.3', 'V6.0.2']) assert.ok(lines.includes(old), '应保留 ' + old);
  assert.ok(!/\b6\.0\.(?!2\b|3\b)\d+\b/.test(read('src/assets/CHANGELOG.txt')), '其余版本必须归档');
});

