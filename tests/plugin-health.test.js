'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { buildPluginHealth, pluginFilePresent } = require('../src/lib/plugin-health');

function existsFrom(files) {
  const set = new Set(files.map((f) => path.resolve(f)));
  return (p) => set.has(path.resolve(p));
}

const defs = [
  { key: 'mhcd', name: '消延迟', checkFile: 'strom80.mix', enabled: true },
  { key: 'skillcd', name: '技能CD', checkFile: 'ui/feedback/cooldown/ui-cooldown-indicator.mdx', enabled: true },
  { key: 'camera', name: '拉视野', checkFile: '', enabled: true },
];

test('插件文件存在判断：相对路径可用', () => {
  const exists = existsFrom(['C:\\war3\\strom80.mix']);
  assert.strictEqual(pluginFilePresent(defs[0], 'C:\\war3', exists), true);
  assert.strictEqual(pluginFilePresent(defs[1], 'C:\\war3', exists), false);
  assert.strictEqual(pluginFilePresent(defs[2], 'C:\\war3', exists), false); // 配置驱动插件不参与
});

test('所有目录都有文件：不报警', () => {
  const exists = existsFrom([
    'C:\\a\\strom80.mix',
    'C:\\a\\ui\\feedback\\cooldown\\ui-cooldown-indicator.mdx',
  ]);
  const r = buildPluginHealth({ plugins: defs, targets: ['C:\\a'], existsFn: exists, activeDir: 'C:\\a' });
  assert.strictEqual(r.hasProblem, false);
  assert.strictEqual(r.items.length, 2); // camera 被跳过
  assert.ok(r.items.every((i) => i.effective));
});

test('换了魔兽路径、新目录没部署：判定未生效', () => {
  const exists = existsFrom([
    'C:\\old\\strom80.mix',
    'C:\\old\\ui\\feedback\\cooldown\\ui-cooldown-indicator.mdx',
  ]);
  const r = buildPluginHealth({
    plugins: defs,
    targets: ['C:\\old', 'C:\\new'],
    existsFn: exists,
    activeDir: 'C:\\new',
  });
  assert.strictEqual(r.hasProblem, true);
  assert.deepStrictEqual(r.broken.map((i) => i.key).sort(), ['mhcd', 'skillcd']);
  assert.deepStrictEqual(r.broken[0].missingDirs, ['C:\\new']);
});

test('开关关闭的插件不参与报警', () => {
  const exists = existsFrom([]);
  const off = [{ key: 'mhcd', name: '消延迟', checkFile: 'strom80.mix', enabled: false }];
  const r = buildPluginHealth({ plugins: off, targets: ['C:\\new'], existsFn: exists, activeDir: 'C:\\new' });
  assert.strictEqual(r.hasProblem, false);
  assert.strictEqual(r.items[0].effective, false);
});

test('当前目录生效但其它旧目录缺文件：标记为部分未部署', () => {
  const exists = existsFrom(['C:\\new\\strom80.mix']);
  const r = buildPluginHealth({
    plugins: [defs[0]],
    targets: ['C:\\new', 'C:\\old'],
    existsFn: exists,
    activeDir: 'C:\\new',
  });
  assert.strictEqual(r.broken.length, 0);
  assert.strictEqual(r.partials.length, 1);
  assert.strictEqual(r.hasProblem, true);
  assert.deepStrictEqual(r.partials[0].missingDirs, ['C:\\old']);
});

test('路径大小写与尾部斜杠不影响判定', () => {
  const exists = (p) => String(p).toLowerCase().replace(/\\/g, '/').endsWith('/strom80.mix');
  const r = buildPluginHealth({
    plugins: [defs[0]],
    targets: ['c:\\new\\'],
    existsFn: exists,
    activeDir: 'C:\\NEW',
  });
  assert.strictEqual(r.items[0].effective, true);
  assert.deepStrictEqual(r.items[0].missingDirs, []);
});