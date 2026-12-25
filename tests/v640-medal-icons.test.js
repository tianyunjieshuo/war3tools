const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.56 挑战勋章 20 枚全部使用真实 PNG 图标且文件齐全', () => {
  const src = read('src/lib/merit.js');
  const start = src.indexOf('const TASK_MEDALS = [');
  const end = src.indexOf('];', start);
  assert.ok(start > 0 && end > start, '未找到 TASK_MEDALS 定义');
  const block = src.slice(start, end);
  const lines = block.split(/\r?\n/).filter((l) => l.includes("id: '"));
  assert.equal(lines.length, 20, '挑战勋章必须为 20 枚');
  const hashes = new Set();
  lines.forEach((line, i) => {
    const expected = 'assets/medals/medal-task-' + (i + 1) + '.png';
    assert.ok(line.includes("icon: '" + expected + "'"), '第 ' + (i + 1) + ' 枚勋章应使用 ' + expected + '，实际：' + line.trim());
    assert.equal(/icon: '[^a]/.test(line), false, '第 ' + (i + 1) + ' 枚勋章不得继续使用 emoji 图标');
    const file = path.join(root, 'src', expected);
    assert.ok(fs.existsSync(file), '缺少勋章图片：' + expected);
    const buf = fs.readFileSync(file);
    assert.ok(buf.length > 20000, expected + ' 图片体积过小');
    assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', expected + ' 不是有效 PNG');
    assert.equal(buf.readUInt32BE(16), 256, expected + ' 宽度应为 256');
    assert.equal(buf.readUInt32BE(20), 256, expected + ' 高度应为 256');
    hashes.add(crypto.createHash('sha256').update(buf).digest('hex'));
  });
  assert.equal(hashes.size, 20, '20 枚挑战勋章图标必须各不相同');
});

test('V6.0.56 勋章墙与点击大图均直接使用勋章图片路径', () => {
  const renderer = read('src/renderer.js');
  assert.ok(renderer.includes("if (typeof icon === 'string' && icon.indexOf('assets/') === 0)"));
  assert.ok(renderer.includes("image: x.icon, name: x.name"));
  assert.ok(renderer.includes("img.src = info.image; img.style.display = info.image ? '' : 'none';"));
});

test('V6.0.56 挑战勋章名称四语言翻译保留完整', () => {
  const extra = read('src/i18n-extra-data.js');
  for (const name of ['初露锋芒', '渐入佳境', '五十征程', '二百斩将', '五百战将', '千锤百炼', '两千豪杰', '至尊', '月度大满贯', '功勋新星', '功勋达人', '功勋豪杰', '功勋巨擘', '功勋王者', '功勋不朽', '大自在']) {
    assert.ok(extra.includes("'" + name + "': ["), '缺少勋章名称翻译：' + name);
  }
});