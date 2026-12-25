const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.93 更新进度条：状态文字带百分比，四语言齐全', () => {
  const i18n = read('src/i18n.js');
  for (const key of ['updatePage.dlStart', 'updatePage.dlBusy', 'updatePage.dlDone', 'updatePage.dlFail']) {
    const n = (i18n.match(new RegExp("'" + key.replace('.', '\\.') + "':", 'g')) || []).length;
    assert.equal(n, 4, key + ' 必须有简/繁/英/俄四套');
  }

  const r = read('src/renderer.js');
  assert.ok(r.includes("setUpdStatus(window.__t('updatePage.dlBusy', { pct })"), '下载进度要写进状态文字，不能只有右侧百分比');
  assert.ok(r.includes("setUpdStatus(window.__t('updatePage.dlStart'), 'busy')"), '开始下载要有提示');
  assert.ok(r.includes("setUpdStatus(window.__t('updatePage.dlDone'), 'ok')"), '下载完成要有提示');
  assert.ok(r.includes("window.__t('updatePage.dlFail', { err:"), '失败要有提示');
  assert.ok(r.includes('setUpdProgress(pct, pct + \'%\')'), '进度条百分比要同步');
});

test('V6.0.93 更新进度条：结构存在且金色渐变，浅色主题单独兜底', () => {
  const html = read('src/index.html');
  assert.ok(html.includes('id="updProgressWrap"'), '缺少进度条容器');
  assert.ok(html.includes('id="updProgressFill"'), '缺少进度条填充');
  assert.ok(html.includes('id="updProgressText"'), '缺少百分比文字');

  const css = read('src/style.css');
  assert.ok(css.includes('.upd-progress-fill'), '缺少进度条样式');
  assert.ok(css.includes('linear-gradient(90deg, #e8620f'), '进度条要用主题金色渐变');
  assert.ok(css.includes('html[data-theme="light"] .upd-progress-bar'), '浅色主题要单独给进度条底色');

  const main = read('src/main.js');
  assert.ok(main.includes("'update-progress'"), '主进程要推送下载进度');
  const preload = read('src/preload.js');
  assert.ok(preload.includes('onUpdateProgress'), 'preload 要暴露进度回调');
});

