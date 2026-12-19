const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { isKeyDimDir, listKeyDimIniFiles, findKeyDimDirsInRoots, scoreKeyDimDir } = require('../src/lib/keydim-import');

function mkTmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'war3-keydim-'));
}

test('只认 KeyDim 文件夹，且只读取第一层 .ini（忽略子文件夹/其它扩展名）', () => {
  const root = mkTmp();
  try {
    const keydim = path.join(root, '780显蓝', 'KeyDim');
    fs.mkdirSync(path.join(keydim, '子文件夹'), { recursive: true });
    fs.writeFileSync(path.join(keydim, '曹操.ini'), '[DimHotKey]\n65=66\n');
    fs.writeFileSync(path.join(keydim, '赵云.ini'), '[DimHotKey]\n81=87\n');
    fs.writeFileSync(path.join(keydim, '说明.txt'), 'x');
    fs.writeFileSync(path.join(keydim, '子文件夹', '嵌套.ini'), '[DimHotKey]\n65=67\n');

    assert.equal(isKeyDimDir(keydim), true);
    assert.equal(isKeyDimDir(keydim + path.sep), true);
    assert.equal(isKeyDimDir(path.join(root, '780显蓝')), false);

    const files = listKeyDimIniFiles(keydim);
    assert.deepEqual(files.sort(), ['曹操.ini', '赵云.ini'].sort());
    assert.equal(files.length, 2); // 子文件夹里的嵌套.ini 不算
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('本机扫描能找到多层目录里的 KeyDim，且不深入 KeyDim 内部', () => {
  const root = mkTmp();
  try {
    const keydim = path.join(root, '加加改键', '780显蓝', 'KeyDim');
    fs.mkdirSync(keydim, { recursive: true });
    fs.writeFileSync(path.join(keydim, '曹操.ini'), '[DimHotKey]\n65=66\n');
    // KeyDim 里的子文件夹即使也叫 KeyDim 也不应重复当成候选
    fs.mkdirSync(path.join(keydim, 'KeyDim'), { recursive: true });

    const found = findKeyDimDirsInRoots([root], { maxDepth: 5, timeoutMs: 3000 });
    assert.equal(found.length, 1);
    assert.equal(found[0].toLowerCase(), keydim.toLowerCase());
    assert.ok(scoreKeyDimDir(keydim) > 0);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});