const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const updater = require(path.join(root, 'src', 'lib', 'updater.js'));

test('V6.0.93 两端都拉 release 列表并按版本号取最高，不信任 /releases/latest', () => {
  const src = fs.readFileSync(path.join(root, 'src', 'lib', 'updater.js'), 'utf8');
  const gitee = updater.SOURCES.find((s) => s.id === 'gitee');
  const github = updater.SOURCES.find((s) => s.id === 'github');

  assert.ok(gitee.listApi, 'Gitee 必须有列表接口');
  assert.ok(gitee.listApi.includes('/releases?'), 'Gitee 必须走 releases 列表');
  assert.ok(gitee.listApi.includes('direction=desc'), 'Gitee 列表要按时间倒序');
  assert.ok(github.listApi, 'GitHub 也走列表，避免 latest 语义差异');
  assert.ok(github.listApi.includes('per_page=10'), 'GitHub 列表要限制条数');

  assert.ok(src.includes('function pickLatestRelease'), '缺少 pickLatestRelease');
  assert.ok(src.includes('function releaseVersion'), '缺少 releaseVersion');
  assert.ok(src.includes('if (source.listApi)'), 'queryOne 必须优先用列表接口');
});

test('V6.0.93 列表排序：乱序输入也能取到最高版本', () => {
  const list = [
    { tag_name: 'v6.0.1', name: 'V6.0.1（历史版本）' },
    { tag_name: 'v6.0.2', name: 'V6.0.2 | 魔兽工具箱火速版 · War3Tools' },
  ];
  assert.equal(updater.pickLatestRelease(list).tag_name, 'v6.0.2', '必须取 6.0.2 而不是 6.0.1');

  const mixed = [{ tag_name: 'v6.0.2' }, { tag_name: 'v6.0.10' }, { tag_name: 'v6.0.1' }];
  assert.equal(updater.pickLatestRelease(mixed).tag_name, 'v6.0.10', '6.0.10 要大于 6.0.2');

  assert.equal(updater.pickLatestRelease([{ name: 'V6.0.9' }]).name, 'V6.0.9', '没有 tag 时回退用 name');
});

test('V6.0.93 列表过滤：预发行与草稿不参与比较，空列表报错', () => {
  const withPre = [{ tag_name: 'v6.0.101', prerelease: true }, { tag_name: 'v6.0.2' }];
  assert.equal(updater.pickLatestRelease(withPre).tag_name, 'v6.0.2');

  const withDraft = [{ tag_name: 'v6.2.0', draft: true }, { tag_name: 'v6.0.2' }];
  assert.equal(updater.pickLatestRelease(withDraft).tag_name, 'v6.0.2');

  assert.throws(() => updater.pickLatestRelease([]), /no-release/);
  assert.equal(updater.releaseVersion({ tag_name: 'v6.0.101' }), '6.0.101');
});

