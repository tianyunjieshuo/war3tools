const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.56 默认项：显蓝开、显血关、队友大招缩写、冲突检测开', () => {
  const defs = require(path.join(root, 'src/lib/config-defaults.js'));
  const d = defs.createDefaultConfig();
  assert.equal(d.manaEnabled, true);
  assert.equal(d.hpEnabled, false);
  assert.equal(d.allyUlt.label, 'abbr');
  assert.equal(d.manaConflictAutoClose, true);
  assert.equal(d.defaultsRev653, false);

  const main = read('src/main.js');
  assert.ok(main.includes('config.hpEnabled = config.hpEnabled === true;'));
  assert.ok(main.includes("label: (a.label === 'abbr' || a.label === 'off') ? a.label : 'abbr'"));
  assert.ok(main.includes('|label=\' + (a.label || \'abbr\')'));
  assert.ok(main.includes('V6.0.53 一次性默认项迁移'));
  assert.ok(main.includes('config.manaEnabled = true;'));
  assert.ok(main.includes('config.hpEnabled = false;'));
  assert.ok(main.includes("if (config.allyUlt.label === 'full') config.allyUlt.label = 'abbr';"));
  assert.ok(main.includes('config.manaConflictAutoClose = true;'));

  const js = read('src/renderer.js');
  assert.ok(js.includes('const hpOn = status.hpEnabled === true;'));
  assert.ok(js.includes('const cur = cfg && cfg.hpEnabled === true;'));
});

test('V6.0.56 尊享卡只显示剩余时间，删除尊享卡今日已用与冗余说明', () => {
  const js = read('src/renderer.js');
  assert.ok(js.includes("const tiles = passActive ? ["));
  assert.ok(js.includes("{ k: '尊享卡剩余时间', v: meritFmtPassRemain(m.passRemainMs), s: '' },"));
  assert.ok(!js.includes('尊享卡今日已用'));
  assert.ok(!js.includes('使用尊享卡之后，当天的可用时长不再展示'));
  assert.ok(!js.includes('有效期内不限时'));
  assert.ok(!js.includes('到期后自动恢复普通规则。</small>'));
  assert.ok(js.includes("el('meritTodayUsage').textContent = '剩余 ' + meritFmtPassRemain(m.passRemainMs)"));
  assert.ok(js.includes("grid.classList.toggle('is-pass-single', passActive)"));
  assert.ok(js.includes('尊享卡剩余时间：\' + meritFmtPassRemain(m.passRemainMs) + \'。'));
  const css = read('src/style.css');
  assert.ok(css.includes('.merit-usage-grid.is-pass-single { grid-template-columns: 1fr; }'));
  const extra = read('src/i18n-extra-data.js');
  for (const key of ['尊享卡剩余时间', '尊享卡剩余时间：', '显蓝已关闭，请退出并重新启动魔兽争霸3后生效']) {
    assert.ok(extra.includes(key), '翻译词典缺少：' + key);
  }
});

test('V6.0.56 显蓝污染根因修复：冲突检测常驻、默认开启并支持清理全部目录', () => {
  const main = read('src/main.js');
  assert.ok(main.includes('显蓝冲突检测与本软件显蓝开关解耦'));
  assert.ok(!main.includes('function startManaGuard() {\n  if (!config.manaEnabled) return;'));
  assert.ok(main.includes("const wanted = config.manaConflictAutoClose !== false ? 'kill' : 'detect';"));
  assert.ok(main.includes('// 显蓝冲突检测常驻开启（与本软件显蓝开关无关）'));
  assert.ok(/startManaGuard\(\);\s*\n\s*\/\/ 计时器使用独立进程/.test(main), '显蓝冲突检测要在启动阶段常驻拉起');
  assert.ok(!main.includes('if (config.manaEnabled) startManaGuard();'));
  assert.ok(main.includes('const roots = allWar3Roots();'));
  assert.ok(main.includes('for (const dir of allWar3Roots()) removed += removeManaFilesFromDir(dir);'));
  assert.ok(main.includes('needRestart: !on && running'));
  assert.ok(main.includes('检测到第三方显蓝「${ev.name}」正在运行'));
  assert.ok(main.includes('检测到第三方${tool}已经进入当前魔兽（不是本软件显蓝）'));
  assert.ok(main.includes('请退出并重新启动魔兽争霸3，蓝条才会消失'));

  const js = read('src/renderer.js');
  assert.ok(js.includes('显蓝已关闭，请退出并重新启动魔兽争霸3后生效'));
  assert.ok(js.includes('const cur = !(cfg && cfg.manaConflictAutoClose === false);'));
});

test('V6.0.56 版本号与更新日志同步', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.93');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.93'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  for (const word of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏', '计费', '购买']) {
    assert.ok(!cl.includes(word), 'CHANGELOG 不应包含：' + word);
  }
});

