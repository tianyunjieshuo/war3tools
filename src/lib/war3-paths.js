// 魔兽安装目录识别辅助：解析注册表 InstallPath、规范化目录、去重合并。
// 说明：Windows 中文系统下 reg.exe 输出为 GB18030/GBK 编码，直接按 UTF-8 解码会把带中文的路径变成乱码，
// 导致存在的中文目录识别失败，因此这里统一按 GB18030 解码后再解析。
const path = require('path');

let gbkDecoder = null;
function decodeRegText(buf) {
  if (typeof buf === 'string') return buf;
  try {
    const { TextDecoder } = require('util');
    if (!gbkDecoder) gbkDecoder = new TextDecoder('gb18030');
    return gbkDecoder.decode(buf || Buffer.alloc(0));
  } catch (e) {
    return Buffer.from(buf || '').toString('utf8');
  }
}

function parseRegValue(bufOrText, valueName) {
  const text = decodeRegText(bufOrText);
  const name = String(valueName || 'InstallPath').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = text.match(new RegExp(name + '\\s+REG_[A-Z_]+\\s+([^\\r\\n]+)', 'i'));
  if (!m) return '';
  return m[1].trim().replace(/^"|"$/g, '');
}

function normalizeWar3RootDir(input, existsSync) {
  let s = String(input || '').trim().replace(/^"|"$/g, '');
  if (!s) return '';
  if (/\.exe$/i.test(s)) s = path.dirname(s);
  let dir = '';
  try { dir = path.normalize(s).replace(/[\\/]+$/, ''); } catch (e) { return ''; }
  if (!dir) return '';
  if (path.basename(dir).toUpperCase() === 'YY') return '';
  const exists = typeof existsSync === 'function' ? existsSync : require('fs').existsSync;
  try {
    if (!exists(dir)) return '';
    if (!exists(path.join(dir, 'war3.exe'))) return '';
  } catch (e) { return ''; }
  return dir;
}

function mergeWar3Dirs(existing, candidates, existsSync) {
  const dirs = [];
  const seen = new Set();
  const add = (d) => {
    if (!d) return false;
    const key = d.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    dirs.push(d);
    return true;
  };
  for (const d of (Array.isArray(existing) ? existing : [])) add(d);
  const added = [];
  const list = Array.isArray(candidates) ? candidates : [candidates];
  for (const c of list) {
    const dir = normalizeWar3RootDir(c, existsSync);
    if (dir && add(dir)) added.push(dir);
  }
  return { dirs, added };
}

module.exports = { decodeRegText, parseRegValue, normalizeWar3RootDir, mergeWar3Dirs };