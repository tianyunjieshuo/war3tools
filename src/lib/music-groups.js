// 音乐目录分组（最多 20 组，每组独立保存本地音乐列表）
// 与改键游戏目录逻辑保持一致：一个组 = 一个分类目录，可新建/重命名/删除/切换。
const MUSIC_MAX_GROUPS = 20;
const MUSIC_NAME_MAX = 24;

function cleanMusicGroupName(name) {
  return String(name == null ? '' : name).replace(/[\r\n\t]+/g, ' ').trim().slice(0, MUSIC_NAME_MAX);
}

function sanitizeMusicFiles(files) {
  const out = [];
  const seen = new Set();
  for (const f of Array.isArray(files) ? files : []) {
    if (!f || typeof f.name !== 'string' || typeof f.path !== 'string') continue;
    const p = f.path.trim();
    const n = f.name.trim();
    if (!p || !n || seen.has(p)) continue;
    seen.add(p);
    out.push({ name: n, path: p });
  }
  return out;
}

function normalizeMusicState(groups, activeMusicGroupId, legacyFiles) {
  const list = [];
  const used = new Set();
  for (const g of Array.isArray(groups) ? groups : []) {
    if (list.length >= MUSIC_MAX_GROUPS) break;
    if (!g || typeof g !== 'object') continue;
    let id = Number(g.id);
    if (!Number.isInteger(id) || id < 1 || id > MUSIC_MAX_GROUPS || used.has(id)) {
      id = 1;
      while (id <= MUSIC_MAX_GROUPS && used.has(id)) id++;
    }
    if (id > MUSIC_MAX_GROUPS) break;
    used.add(id);
    const name = cleanMusicGroupName(g.name) || ('目录 ' + id);
    list.push({ id, name, files: sanitizeMusicFiles(g.files) });
  }
  if (!list.length) {
    list.push({ id: 1, name: '默认', files: sanitizeMusicFiles(legacyFiles) });
  }
  let active = Number(activeMusicGroupId);
  if (!list.some((g) => g.id === active)) active = list[0].id;
  return { groups: list, activeMusicGroupId: active };
}

module.exports = { MUSIC_MAX_GROUPS, MUSIC_NAME_MAX, cleanMusicGroupName, sanitizeMusicFiles, normalizeMusicState };