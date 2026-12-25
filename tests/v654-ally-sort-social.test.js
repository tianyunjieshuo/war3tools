const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('V6.0.56 队友大招排序：默认自己置顶 + 手动顺序持久化', () => {
  const defs = require(path.join(root, 'src/lib/config-defaults.js'));
  const d = defs.createDefaultConfig();
  assert.equal(d.allyUlt.order, '');

  const main = read('src/main.js');
  assert.ok(main.includes("order: (typeof a.order === 'string'"));
  assert.ok(main.includes("|order=' + (a.order || '')"));
  assert.ok(main.includes("if ('order' in p &&"));
});

test('V6.0.56 火速版队友大招源码排序按钮、上移下移与自己置顶', () => {
  const c = read('src/csrc/war3ally.c');
  assert.ok(c.includes('#define BTN_COUNT 8'));
  assert.ok(c.includes('#define BTN_SORT_INDEX 7'));
  assert.ok(c.includes('if (a->isSelf != b->isSelf) return a->isSelf ? 1 : 0;'));
  assert.ok(c.includes('sort_heroes_in_place(nOut);'));
  assert.ok(c.includes('static void move_hero_in_order(int idx, int dir)'));
  assert.ok(c.includes('if (g_heroes[idx].isSelf || g_heroes[ni].isSelf) return;'));
  assert.ok(c.includes('hit_sort_arrow(pt, NULL)'));
  assert.ok(c.includes('L"上移"'));
  assert.ok(c.includes('L"下移"'));
  assert.ok(c.includes('labels[BTN_SORT_INDEX] = g_sortMode ? L"完成" : L"排序";'));
  assert.ok(c.includes('parse_order_ascii(v);'));
  assert.ok(c.includes('"CFG|show=%d|paused=%d|alpha=%d|locked=%d|pos=%d|scale=%d|x=%d|y=%d|label=%s|marker=%d|colors=%s|order=%s"'));
  assert.ok(c.includes('g_sortMode = 0;\n        g_nSortIds = 0;'));
});

test('V6.0.56 含一二三技能完整源码同步排序功能', () => {
  const c = read('docs/队友大招完整源码备份_含123技能/war3ally.c');
  assert.ok(c.includes('#define BTN_COUNT 8'));
  assert.ok(c.includes('#define BTN_SORT_INDEX 7'));
  assert.ok(c.includes('if (a->isSelf != b->isSelf) return a->isSelf ? 1 : 0;'));
  assert.ok(c.includes('sort_heroes_in_place(nOut);'));
  assert.ok(c.includes('static void move_hero_in_order(int idx, int dir)'));
  assert.ok(c.includes('hit_sort_arrow(pt, NULL)'));
  assert.ok(c.includes('L"上移"'));
  assert.ok(c.includes('L"下移"'));
  assert.ok(c.includes('L"完成" : L"排序"'));
  assert.ok(c.includes('parse_order_ascii(v);'));
  assert.ok(c.includes('|colors=%s|order=%s'));
});

test('V6.0.56 页脚作者主页：五大官方图标、直达与复制链接', () => {
  const html = read('src/index.html');
  assert.ok(html.includes('id="authorSocials"'));
  for (const key of ['github', 'gitee', 'douyin', 'wechat', 'x']) {
    assert.ok(html.includes(`data-author-open="${key}"`), '缺少直达入口：' + key);
    assert.ok(html.includes(`data-author-copy="${key}"`), '缺少复制入口：' + key);
  }
  // 官方品牌 SVG path 特征（GitHub / Gitee / 抖音 / 微信 / X）
  assert.ok(html.includes('M12 .297c-6.63 0-12 5.373-12 12'));
  assert.ok(html.includes('M11.984 0A12 12 0 0 0 0 12'));
  assert.ok(html.includes('M937.386667 423.850667'));
  assert.ok(html.includes('M8.691 2.188C3.891 2.188 0 5.476 0 9.53'));
  assert.ok(html.includes('M18.901 1.153h3.68l-8.04 9.19'));

  const css = read('src/style.css');
  assert.ok(css.includes('.footer-social-list'));
  assert.ok(css.includes('.social-chip'));
  assert.ok(css.includes('.social-open'));
  assert.ok(css.includes('.social-copy'));
  assert.ok(css.includes('html[data-theme="light"] .social-chip'));

  const js = read('src/renderer.js');
  assert.ok(js.includes("github: { label: 'GitHub', url: 'https://github.com/tianyunjieshuo' }"));
  assert.ok(js.includes("gitee: { label: 'Gitee', url: 'https://gitee.com/tianyunjieshuo' }"));
  assert.ok(js.includes('https://www.douyin.com/user/MS4wLjABAAAAenYFGWUV-2KRnrLetaRyg5VJLqnyJ927JkjJalOVOQXSAp9V_168Z-gKhCm9Kdr2?from_tab_name=main&vid=7719761819685883171'));
  assert.ok(js.includes("wechat: { label: '微信', wechatId: '天光云影解说' }"));
  assert.ok(js.includes("x: { label: 'X', url: 'https://x.com/tianguangyun' }"));
  assert.ok(js.includes('function initAuthorSocials()'));
  assert.ok(js.includes('initAuthorSocials();'));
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

