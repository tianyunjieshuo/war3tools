'use strict';
// 插件生效体检（纯函数，便于单元测试）
// 目的：把「开关显示已开启」和「磁盘上插件文件真的存在」对齐，
// 用来发现玩家换了魔兽路径 / 重装了魔兽之后，插件没跟着重新部署的情况。

const path = require('path');

function normalizeDir(dir) {
  if (!dir) return '';
  try {
    return path.resolve(String(dir)).replace(/[\\/]+$/, '');
  } catch (e) {
    return '';
  }
}

// 比较用的键：Windows 路径不区分大小写
function dirKey(dir) {
  const d = normalizeDir(dir);
  if (!d) return '';
  return process.platform === 'win32' ? d.toLowerCase() : d;
}

// 单个插件在单个目录里是否真的有部署文件
function pluginFilePresent(def, dir, existsFn) {
  if (!def || !def.checkFile || !dir || typeof existsFn !== 'function') return false;
  try {
    return !!existsFn(path.join(dir, def.checkFile));
  } catch (e) {
    return false;
  }
}

// plugins: [{ key, name, checkFile, enabled }]
// targets: 已知魔兽根目录列表
// activeDir: 当前游戏目录（正在运行的游戏目录，或用户配置的 war3.exe 所在目录）
function buildPluginHealth({ plugins, targets, existsFn, activeDir } = {}) {
  const dirs = [];
  const seen = new Set();
  for (const raw of targets || []) {
    const k = dirKey(raw);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    dirs.push({ dir: normalizeDir(raw), key: k });
  }
  const activeKey = dirKey(activeDir);
  const items = [];

  for (const def of plugins || []) {
    if (!def || !def.checkFile) continue; // 配置驱动插件（拉视野）不参与文件体检
    const presentKeys = new Set();
    for (const d of dirs) {
      if (pluginFilePresent(def, d.dir, existsFn)) presentKeys.add(d.key);
    }
    const missingDirs = dirs.filter((d) => !presentKeys.has(d.key)).map((d) => d.dir);
    const enabled = !!def.enabled;
    // 当前游戏目录优先；没有当前目录时，任意一个目录有文件就算生效
    const activeOk = activeKey ? presentKeys.has(activeKey) : presentKeys.size > 0;
    items.push({
      key: def.key,
      name: def.name,
      enabled,
      effective: enabled && activeOk,
      partial: enabled && missingDirs.length > 0,
      total: dirs.length,
      okCount: presentKeys.size,
      missingDirs,
    });
  }

  const broken = items.filter((i) => i.enabled && !i.effective);
  const partials = items.filter((i) => i.enabled && i.effective && i.partial);
  return {
    items,
    broken,
    partials,
    hasProblem: broken.length > 0 || partials.length > 0,
    activeDir: normalizeDir(activeDir),
    dirs: dirs.map((d) => d.dir),
  };
}

module.exports = { buildPluginHealth, pluginFilePresent, normalizeDir, dirKey };