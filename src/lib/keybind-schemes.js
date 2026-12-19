// 改键方案数据与切换逻辑（60 套）。
// 前 13 套为常用英雄预设，14-60 为可自由自定义方案。
const { decryptVault } = require('./keybind-vault');
const { AR_VAULT_B64, V39D_VAULT_B64 } = require('./builtin-keybind-data');
const MAX_SCHEMES = 60;

const KEYBIND_PRESETS = [
  { name: '曹操',    m: { 27:'77', 32:'100', 70:'67', 81:'103', 82:'97', 87:'101' } },
  { name: '典韦',    m: { 27:'77', 32:'100', 69:'82', 70:'84', 81:'103', 87:'101' } },
  { name: '郭嘉',    m: { 27:'77', 32:'100', 67:'98', 68:'101', 69:'104', 70:'78', 81:'103', 82:'70', 84:'97', 87:'67' } },
  { name: '关羽',    m: { 32:'100', 68:'104', 69:'66', 70:'88', 81:'103', 82:'97', 87:'68' } },
  { name: '司马懿',  m: { 27:'77', 32:'100', 68:'78', 69:'104', 81:'103', 82:'97', 84:'101', 87:'69' } },
  { name: '魏延',    m: { 32:'100', 69:'82', 70:'84', 81:'103', 87:'101' } },
  { name: '荀彧',    m: { 27:'77', 32:'100', 67:'97', 68:'101', 70:'71', 81:'103', 82:'104' } },
  { name: '张飞1',   m: { 27:'77', 32:'100', 68:'66', 69:'86', 70:'84', 81:'103', 82:'72+86+84', 87:'101' } },
  { name: '张飞2',   m: { 32:'100', 68:'66', 69:'86', 70:'86+84', 71:'84', 81:'103', 82:'72+86+84', 87:'101' } },
  { name: '诸葛亮1', m: { 27:'67+87+88+88+88', 32:'100', 69:'101', 70:'71', 71:'88', 81:'103', 82:'77', 87:'69', 113:'67+82+88+88+88', 114:'67+82+88+88+88', 115:'67+69+-4+88', 118:'67+82+69+87+88' } },
  { name: '诸葛亮2', m: { 27:'67+87+88+88+88', 32:'100', 68:'71', 69:'104', 70:'69', 71:'88', 81:'103', 82:'97', 84:'98', 87:'101', 113:'67+82+88+88+88', 114:'67+82+88+88+88', 115:'67+69+-4+88', 118:'67+82+69+87+88' } },
  { name: '赵云1',   m: { 32:'100', 69:'66', 70:'67', 81:'103', 82:'77', 87:'101' } },
  { name: '赵云2',   m: { 27:'77', 32:'100', 68:'104', 69:'72+103+66', 70:'67', 81:'103', 82:'97', 87:'101' } },
];

function defaultKeybindSchemes() {
  const arr = KEYBIND_PRESETS.map((p, i) => ({
    id: i + 1,
    name: p.name,
    mappings: { ...p.m },
  }));
  for (let i = KEYBIND_PRESETS.length + 1; i <= MAX_SCHEMES; i++) {
    arr.push({ id: i, name: '自定义 ' + i, mappings: {} });
  }
  return arr;
}

// 空白 60 套（新建游戏目录 / 批量导入时使用，不带英雄预设）
function blankKeybindSchemes() {
  const arr = [];
  for (let i = 1; i <= MAX_SCHEMES; i++) arr.push({ id: i, name: '自定义 ' + i, mappings: {} });
  return arr;
}

// 游戏目录（每个目录对应一款游戏，最多 20 个，每个目录独立 60 套方案）
const MAX_GROUPS = 20;

function sanitizeGroupName(name, fallback) {
  const s = String(name == null ? '' : name).replace(/[\r\n\[\]]/g, '').trim().slice(0, 20);
  return s || fallback;
}

function makeKeybindGroup(id, name, schemes, current) {
  const safeId = Number.isInteger(Number(id)) ? Number(id) : 1;
  const list = ensureGroupSchemes(schemes);
  const cur = list.some((s) => s.id === Number(current)) ? Number(current) : 1;
  return {
    id: Math.min(MAX_GROUPS, Math.max(1, safeId)),
    name: sanitizeGroupName(name, '游戏 ' + safeId),
    current: cur,
    schemes: list,
  };
}

// 额外游戏目录：缺的槽位补空白，不带英雄预设（预设在第一个默认目录里）
function ensureGroupSchemes(existing) {
  const blanks = blankKeybindSchemes();
  const byId = new Map();
  if (Array.isArray(existing)) {
    for (const s of existing) {
      const c = cloneScheme(s);
      if (c && !byId.has(c.id)) byId.set(c.id, c);
    }
  }
  const out = [];
  for (let id = 1; id <= MAX_SCHEMES; id++) out.push(byId.get(id) || blanks[id - 1]);
  return out;
}

function defaultKeybindGroup() {
  return { id: 1, name: '默认', current: 1, schemes: defaultKeybindSchemes() };
}

let builtinExtraGroupsCache = null;
function decodeBuiltinSchemes(b64) {
  try {
    const r = decryptVault(Buffer.from(b64 || '', 'base64'));
    if (r && r.ok && r.payload && Array.isArray(r.payload.schemes)) return r.payload.schemes;
  } catch (e) {}
  return null;
}
function getBuiltinExtraGroups() {
  if (!builtinExtraGroupsCache) {
    builtinExtraGroupsCache = [
      makeKeybindGroup(2, '真三V3.9D', decodeBuiltinSchemes(V39D_VAULT_B64), 1),
      makeKeybindGroup(3, '真三AR', decodeBuiltinSchemes(AR_VAULT_B64), 1),
    ];
  }
  return builtinExtraGroupsCache;
}
// 首次安装 / 恢复出厂后的三套完整游戏目录：默认 13 套 + 真三V3.9D 13 套 + 真三AR 52 套
function defaultKeybindGroups() {
  const extra = getBuiltinExtraGroups();
  return [
    defaultKeybindGroup(),
    JSON.parse(JSON.stringify(extra[0])),
    JSON.parse(JSON.stringify(extra[1])),
  ];
}

// 把当前激活游戏目录的方案/当前项同步到顶层兼容字段（旧代码/旧测试兼容）
function syncActiveKeybindMirror(kb) {
  if (!kb || !Array.isArray(kb.groups) || !kb.groups.length) return kb;
  const active = kb.groups.find((g) => g.id === kb.activeGroupId) || kb.groups[0];
  kb.activeGroupId = active.id;
  kb.current = active.current;
  kb.schemes = active.schemes;
  return kb;
}

// 规范化游戏目录列表：老配置（只有 schemes/current）自动迁移成第一个「默认」目录
function ensureKeybindGroups(kb) {
  const state = (kb && typeof kb === 'object') ? kb : {};
  const groups = [];
  const seen = new Set();
  if (Array.isArray(state.groups)) {
    for (const raw of state.groups) {
      if (!raw || typeof raw !== 'object') continue;
      let id = Number(raw.id);
      if (!Number.isInteger(id) || id < 1 || id > MAX_GROUPS || seen.has(id)) continue;
      seen.add(id);
      groups.push(makeKeybindGroup(id, raw.name, raw.schemes, raw.current));
      if (groups.length >= MAX_GROUPS) break;
    }
  }
  if (!groups.length) {
    const legacySchemes = ensureKeybindSchemes(state.schemes);
    const cur = legacySchemes.some((s) => s.id === Number(state.current)) ? Number(state.current) : 1;
    groups.push({ id: 1, name: '默认', current: cur, schemes: legacySchemes });
  }
  state.groups = groups;
  if (!groups.some((g) => g.id === Number(state.activeGroupId))) state.activeGroupId = groups[0].id;
  state.activeGroupId = Number(state.activeGroupId);
  syncActiveKeybindMirror(state);
  return state;
}

function activeKeybindGroup(kb) {
  if (!kb || !Array.isArray(kb.groups)) return null;
  return kb.groups.find((g) => g.id === kb.activeGroupId) || kb.groups[0] || null;
}

function cloneScheme(s, fallbackId) {
  if (!s || typeof s !== 'object') return null;
  const id = Number(s.id);
  if (!Number.isInteger(id) || id < 1 || id > MAX_SCHEMES) return null;
  const raw = (s.mappings && typeof s.mappings === 'object') ? s.mappings : {};
  const mappings = {};
  for (const k of Object.keys(raw)) {
    if (raw[k] != null && String(raw[k]) !== '') mappings[String(k)] = String(raw[k]);
  }
  return {
    id,
    name: String(s.name || ('自定义 ' + (fallbackId || id))).slice(0, 60),
    mappings,
  };
}

// 兼容旧配置：保留用户已有方案内容，把缺少的槽位补齐到 60 套（不覆盖已有自定义）
function ensureKeybindSchemes(existing) {
  const defaults = defaultKeybindSchemes();
  const byId = new Map();
  if (Array.isArray(existing)) {
    for (const s of existing) {
      const c = cloneScheme(s);
      if (c && !byId.has(c.id)) byId.set(c.id, c);
    }
  }
  const out = [];
  for (let id = 1; id <= MAX_SCHEMES; id++) {
    out.push(byId.get(id) || defaults[id - 1]);
  }
  return out;
}

function schemeHasMappings(scheme) {
  if (!scheme || !scheme.mappings || typeof scheme.mappings !== 'object') return false;
  return Object.keys(scheme.mappings).some((k) => String(scheme.mappings[k] == null ? '' : scheme.mappings[k]).trim() !== '');
}

// 按当前 id 向后循环查找下一个非空方案（跳过空方案）；找不到其它非空方案时返回 null
function nextNonEmptySchemeId(schemes, currentId) {
  if (!Array.isArray(schemes) || !schemes.length) return null;
  const idx = schemes.findIndex((s) => s && Number(s.id) === Number(currentId));
  const start = idx >= 0 ? idx : -1;
  for (let step = 1; step <= schemes.length; step++) {
    const cand = schemes[(start + step + schemes.length) % schemes.length];
    if (cand && Number(cand.id) !== Number(currentId) && schemeHasMappings(cand)) {
      return Number(cand.id);
    }
  }
  return null;
}

module.exports = {
  MAX_SCHEMES,
  MAX_GROUPS,
  KEYBIND_PRESETS,
  defaultKeybindSchemes,
  blankKeybindSchemes,
  ensureKeybindSchemes,
  ensureGroupSchemes,
  makeKeybindGroup,
  defaultKeybindGroup,
  defaultKeybindGroups,
  ensureKeybindGroups,
  activeKeybindGroup,
  syncActiveKeybindMirror,
  sanitizeGroupName,
  schemeHasMappings,
  nextNonEmptySchemeId,
};