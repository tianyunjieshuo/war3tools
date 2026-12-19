'use strict';
// 加加改键 / 780显蓝的 KeyDim 目录扫描与读取（纯 Node，便于单元测试）
// 规则：
//  - 只认文件夹名称为 KeyDim 的目录（不区分大小写）；
//  - 只读取 KeyDim 第一层的 .ini 文件，子文件夹一律忽略；
//  - 本机搜索有深度/系统文件夹裁剪与超时，避免卡住界面。

const fs = require('fs');
const path = require('path');

const KEYDIM_DIR_NAME = 'KeyDim';
const SKIP_DIRS = new Set([
  'windows', '$recycle.bin', 'system volume information', 'program files',
  'program files (x86)', 'programdata', 'appdata', 'node_modules', '.git',
  'msocache', 'recovery', 'perflogs', 'boot', 'config.msi', 'documents and settings',
  '__pycache__', '.cache', 'temp', 'tmp',
]);

function isKeyDimDir(dirOrName) {
  try {
    const base = path.basename(String(dirOrName || '').replace(/[\\/]+$/, ''));
    return base.toLowerCase() === KEYDIM_DIR_NAME.toLowerCase();
  } catch (e) {
    return false;
  }
}

// 只取 KeyDim 第一层的 .ini 文件（文件夹、子目录一律忽略）
function listKeyDimIniFiles(dir) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    return entries
      .filter((e) => e && e.isFile() && /\.ini$/i.test(e.name))
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b, 'zh-CN', { numeric: true, sensitivity: 'base' }));
  } catch (e) {
    return [];
  }
}

// 给候选 KeyDim 目录打分：旁边有 780娱乐显蓝.exe / WH_Set.ini、路径带加加/780、ini 文件多者优先
function scoreKeyDimDir(dir) {
  let score = 0;
  const parent = path.dirname(dir);
  try {
    if (fs.existsSync(path.join(parent, '780娱乐显蓝.exe'))) score += 100;
    if (fs.existsSync(path.join(parent, 'WH_Set.ini'))) score += 60;
    if (fs.existsSync(path.join(parent, 'ManaBars.dll'))) score += 30;
  } catch (e) {}
  if (/加加|780/.test(dir)) score += 40;
  const files = listKeyDimIniFiles(dir);
  score += Math.min(files.length, 60) * 2;
  try { score += Math.min(20, Math.floor(fs.statSync(dir).mtimeMs / 1e10)); } catch (e) {}
  return score;
}

// 扫描给定根目录，找出所有名为 KeyDim 的目录（BFS，限制深度/时间）
function findKeyDimDirsInRoots(roots, opts = {}) {
  const maxDepth = typeof opts.maxDepth === 'number' ? opts.maxDepth : 5;
  const timeoutMs = typeof opts.timeoutMs === 'number' ? opts.timeoutMs : 8000;
  const deadline = Date.now() + timeoutMs;
  const found = [];
  const seen = new Set();
  const queue = [];
  const push = (dir, depth) => {
    if (!dir) return;
    let key;
    try { key = path.resolve(dir).toLowerCase(); } catch (e) { key = String(dir).toLowerCase(); }
    if (seen.has(key)) return;
    seen.add(key);
    queue.push({ dir, depth });
  };
  for (const r of roots || []) push(r, 0);

  while (queue.length) {
    if (Date.now() > deadline) break;
    const { dir, depth } = queue.shift();
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (e) {
      continue;
    }
    for (const e of entries) {
      if (!e || !e.isDirectory()) continue;
      const name = e.name;
      const low = name.toLowerCase();
      const full = path.join(dir, name);
      if (low === KEYDIM_DIR_NAME.toLowerCase()) {
        if (!found.includes(full)) found.push(full);
        continue; // 不往 KeyDim 里面继续找
      }
      if (depth >= maxDepth) continue;
      if (SKIP_DIRS.has(low)) continue;
      // 用户目录单独作为根扫描时，避免重复深入庞大的 Users 目录；但 C:\Users\xxx\Desktop 等已单独加入
      if (low === 'users' && depth === 0 && opts.skipUsersAtRoot) continue;
      queue.push({ dir: full, depth: depth + 1 });
    }
  }
  return found;
}

// 本机候选磁盘/用户常用目录
function defaultSearchRoots(userHome) {
  const roots = [];
  for (let c = 67; c <= 90; c++) { // C: - Z:
    const drive = String.fromCharCode(c) + ':\\';
    try { if (fs.existsSync(drive)) roots.push(drive); } catch (e) {}
  }
  if (userHome) {
    for (const sub of ['Desktop', 'Documents', 'Downloads']) {
      const fp = path.join(userHome, sub);
      try { if (fs.existsSync(fp)) roots.push(fp); } catch (e) {}
    }
  }
  return roots;
}

function findKeyDimDirs(opts = {}) {
  const roots = Array.isArray(opts.roots) ? opts.roots : defaultSearchRoots(opts.userHome);
  const found = findKeyDimDirsInRoots(roots, { ...opts, skipUsersAtRoot: true });
  return found
    .map((dir) => ({ dir, score: scoreKeyDimDir(dir), iniCount: listKeyDimIniFiles(dir).length }))
    .sort((a, b) => b.score - a.score || b.iniCount - a.iniCount || a.dir.length - b.dir.length);
}

module.exports = {
  KEYDIM_DIR_NAME,
  isKeyDimDir,
  listKeyDimIniFiles,
  scoreKeyDimDir,
  findKeyDimDirsInRoots,
  findKeyDimDirs,
};