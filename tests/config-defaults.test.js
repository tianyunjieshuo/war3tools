const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createDefaultConfig, DEFAULT_TAB_ORDER } = require('../src/lib/config-defaults');

test('默认配置字段完整且 videoAuthors 只声明一次', () => {
  const cfg = createDefaultConfig();
  assert.ok(Array.isArray(cfg.videoAuthors));
  assert.equal(cfg.war3ExePath, '');
  assert.equal(cfg.keybind.switchMod, 1);
  assert.equal(cfg.keybind.switchKey, 117);
  assert.equal(cfg.musicHotkey.mod, 1);
  assert.equal(cfg.musicHotkey.key, 77);
  assert.equal(cfg.detectionEnabled, false);
  assert.deepEqual(cfg.tabOrder, DEFAULT_TAB_ORDER);
});

test('默认配置文件源码里没有重复的视频作者字段（防止脏代码回归）', () => {
  const src = fs.readFileSync(path.join(__dirname, '../src/lib/config-defaults.js'), 'utf8');
  const matches = src.match(/^\s*videoAuthors\s*:/gm) || [];
  assert.equal(matches.length, 1);
  const mainSrc = fs.readFileSync(path.join(__dirname, '../src/main.js'), 'utf8');
  assert.equal((mainSrc.match(/^\s*videoAuthors\s*:/gm) || []).length, 0, '主入口不应再内联默认配置对象');
});

test('每次调用都返回独立对象（避免快照/运行配置互相污染）', () => {
  const a = createDefaultConfig();
  const b = createDefaultConfig();
  a.keybind.schemes = [];
  a.tabOrder.push('x');
  assert.equal(b.keybind.schemes, null);
  assert.notEqual(a.tabOrder, b.tabOrder);
});