const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.56 队友大招悬浮窗失焦立即隐藏并释放鼠标捕获，避免拦截桌面点击与输入', () => {
  const src = read('src/csrc/war3ally.c');

  // 前台判定助手 + 安全隐藏 + 捕获复位
  assert.ok(src.includes('static int ally_foreground_is_game(void)'));
  assert.ok(src.includes('static void reset_overlay_mouse_state(void)'));
  assert.ok(src.includes('if (g_overlay && GetCapture() == g_overlay) ReleaseCapture();'));
  assert.ok(src.includes('static void hide_overlay_safely(void)'));
  assert.ok(src.includes('reset_overlay_mouse_state();\n    set_overlay_passthrough(1);'));

  // 20ms 轮询里：非魔兽前台时立即隐藏、释放捕获、强制穿透，并同步隐藏小地图
  const passStart = src.indexOf('static void update_mouse_passthrough(void)');
  const passBody = src.slice(passStart, passStart + 1600);
  assert.ok(passBody.includes('if (!ally_foreground_is_game())'));
  assert.ok(passBody.includes('hide_overlay_safely();'));
  assert.ok(passBody.includes('set_overlay_passthrough(1);'));
  assert.ok(passBody.includes('hide_minimap_now();'));

  // 窗口过程：非魔兽前台 / 未开启显示时，命中测试透明且不进入点击捕获
  const wndStart = src.indexOf('static LRESULT CALLBACK overlay_wndproc');
  const wndBody = src.slice(wndStart, wndStart + 6500);
  assert.ok(wndBody.includes('if (!g_showOverlay || !ally_foreground_is_game()) return HTTRANSPARENT;'));
  assert.ok(wndBody.includes('if (!g_showOverlay || !ally_foreground_is_game()) return 0;'));
  assert.ok(wndBody.includes('case WM_CANCELMODE:'));
  assert.ok(wndBody.includes('case WM_MOUSEACTIVATE:'));

  // 450ms 绘制循环、小地图、主循环收尾都走统一的安全隐藏
  const overlayStart = src.lastIndexOf('static void update_overlay_window(void)');
  const overlayBody = src.slice(overlayStart, overlayStart + 1800);
  assert.ok(overlayBody.includes('foregroundOk = ally_foreground_is_game();'));
  assert.ok(overlayBody.includes('hide_overlay_safely(); return;'));
  const miniStart = src.lastIndexOf('static void update_minimap_overlay(void)');
  const miniBody = src.slice(miniStart, miniStart + 1400);
  assert.ok(miniBody.includes('fgOk = ally_foreground_is_game();'));
  assert.ok(!miniBody.includes('fg == g_overlay'));
  assert.ok(src.includes('hide_overlay_safely();\n        hide_minimap_now();'));
});

test('V6.0.56 版本号、更新日志与界面徽标统一', () => {
  assert.equal(JSON.parse(read('package.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('package-lock.json')).version, '6.0.93');
  assert.equal(JSON.parse(read('version.json')).version, '6.0.93');
  assert.ok(read('src/index.html').includes('当前版本：V6.0.93'));
  const cl = read('src/assets/CHANGELOG.txt');
  assert.ok(cl.includes('V6.0.93（当前版本）'));
  assert.ok(!cl.includes('V6.0.93（当前版本）\n\nV6.0.56'));
  for (const w of ['凭证', '机器码', '签名', '账本', '防作弊', 'Ed25519', '反截图', '截图隐藏']) {
    assert.ok(!cl.includes(w), '更新日志不应出现禁用词：' + w);
  }
});

