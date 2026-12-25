const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.56 W3ManaBars 支持 1.27a（build 52240）且尺寸复制仅限 1.24E', () => {
  const c = read('src/csrc/W3ManaBars.c');
  assert.ok(c.includes('{ 52240, 0x98F52C, 0x383F60, 0x120628, 0x9941A0, 0x0BD8A0, 0x0BD7C0, 0x03AE60, 0x0BFA30, 0x9714D0, 0x000000 }'), '缺少 1.27a 地址行');
  assert.ok(c.includes('if (A->build == 6387)'), '血条尺寸复制必须仅限 1.24E');
  assert.ok(c.includes('need 6074/6387/6401/52240/7085/7680'), '诊断信息应包含 52240');
});

test('V6.0.56 1.27a 统一走 legacy 显蓝并保留拉视野，1.27b 才走 v127', () => {
  const main = read('src/main.js');
  assert.ok(main.includes('const MANA_127_BUILDS = [7085];'), '1.27a 应改走 legacy 统一方案');
  assert.ok(main.includes("label: 'W3ManaBars（1.24e/1.26/1.27a/1.28.5）'"));
  assert.ok(main.includes("label: 'ManaBar127（1.27b）'"));
  const mix = path.join(root, 'src/assets/tianguangyunying7.mix');
  assert.ok(fs.existsSync(mix) && fs.statSync(mix).size > 30000, 'tianguangyunying7.mix 应已重新编译');
});

test('V6.0.56 版本号、更新日志与禁用词', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.93');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.93'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  assert.ok(!cl.includes('V6.0.93（当前版本）\n\nV6.0.56'));
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏', '计费', '购买']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});

