'use strict';
// 手动导入方案：一次选择多个文件（.ini / .json / 本软件加密 .w3kb）并合并为一个批次。
// - 只选 1 个普通方案文件：保持原有行为（只填当前方案槽位）
// - 只选 1 个 .w3kb 加密备份：保持原有行为（整目录 60 槽还原）
// - 选多个文件（可混合普通文件与加密文件）：按文件名自然排序，最多合并 60 套方案，铺入当前游戏目录 60 个槽位

const path = require('path');

function naturalSortFilePaths(paths) {
  return (paths || []).filter(Boolean).slice().sort((a, b) => {
    const na = path.basename(a);
    const nb = path.basename(b);
    return na.localeCompare(nb, 'zh-CN', { numeric: true, sensitivity: 'base' });
  });
}

function countMappings(s) {
  return s && s.mappings && typeof s.mappings === 'object' ? Object.keys(s.mappings).length : 0;
}

function buildManualImportResult(filePaths, deps) {
  deps = deps || {};
  const readFileSync = deps.readFileSync || require('fs').readFileSync;
  const maxSchemes = deps.maxSchemes || 60;
  const files = naturalSortFilePaths(filePaths);
  if (!files.length) return { ok: false, error: '没有选择文件' };

  // 单文件：保留原有“加密备份整目录还原 / 单个 ini 填当前方案”的行为
  if (files.length === 1) {
    const fp = files[0];
    let buf;
    try { buf = readFileSync(fp); } catch (e) { return { ok: false, error: '读取文件失败' }; }
    if (deps.isVaultFile(buf)) {
      const dec = deps.decryptVault(buf);
      if (!dec.ok) return dec;
      const p = dec.payload || {};
      const schemes = deps.ensureGroupSchemes(p.schemes);
      const nonEmpty = schemes.filter((s) => countMappings(s) > 0).length;
      if (!nonEmpty) return { ok: false, error: '方案文件里没有可用的改键方案' };
      return {
        ok: true,
        encrypted: true,
        bulk: true,
        schemes,
        groupName: String(p.groupName || '').slice(0, 20),
        count: nonEmpty,
        totalSlots: 60,
        totalFiles: 1,
        skipped: 0,
      };
    }
    const parsed = deps.parseKeybindFile(buf.toString('utf8'), fp);
    if (Array.isArray(parsed.schemes)) {
      const schemes = parsed.schemes
        .filter((s) => countMappings(s) > 0)
        .slice(0, maxSchemes)
        .map((s, i) => ({
          id: i + 1,
          name: String((s && s.name) || ('导入方案 ' + (i + 1))).slice(0, 60),
          mappings: { ...(s.mappings || {}) },
        }));
      if (!schemes.length) return { ok: false, error: '文件里没有可用的改键方案' };
      return { ok: true, bulk: true, encrypted: false, schemes, totalFiles: 1, skipped: parsed.schemes.length - schemes.length };
    }
    if (!countMappings(parsed)) return { ok: false, error: '文件里没有可用的改键映射' };
    return { ok: true, name: parsed.name, mappings: parsed.mappings };
  }

  // 多文件：自然排序后合并，最多 60 套
  const out = [];
  let skipped = 0;
  let encryptedUsed = false;
  const pushScheme = (name, mappings) => {
    if (out.length >= maxSchemes) return false;
    if (!mappings || !Object.keys(mappings).length) return false;
    out.push({
      id: out.length + 1,
      name: String(name || ('导入方案 ' + (out.length + 1))).slice(0, 60),
      mappings: { ...mappings },
    });
    return true;
  };

  for (const fp of files) {
    if (out.length >= maxSchemes) { skipped++; continue; }
    let buf;
    try { buf = readFileSync(fp); } catch (e) { skipped++; continue; }
    if (deps.isVaultFile(buf)) {
      const dec = deps.decryptVault(buf);
      if (!dec.ok) { skipped++; continue; }
      const p = dec.payload || {};
      const list = deps.ensureGroupSchemes(p.schemes);
      const before = out.length;
      for (const s of list) {
        if (out.length >= maxSchemes) break;
        pushScheme((s && s.name) || '', (s && s.mappings) || {});
      }
      if (out.length > before) encryptedUsed = true;
      else skipped++;
      continue;
    }
    try {
      const parsed = deps.parseKeybindFile(buf.toString('utf8'), fp);
      if (Array.isArray(parsed.schemes)) {
        const before = out.length;
        for (const s of parsed.schemes) {
          if (out.length >= maxSchemes) break;
          pushScheme((s && s.name) || '', (s && s.mappings) || {});
        }
        if (out.length === before) skipped++;
      } else {
        const base = path.basename(fp, path.extname(fp));
        if (!pushScheme((parsed && parsed.name) || base, (parsed && parsed.mappings) || {})) skipped++;
      }
    } catch (e) {
      skipped++;
    }
  }

  if (!out.length) return { ok: false, error: '所选文件里没有可用的改键方案' };
  return {
    ok: true,
    bulk: true,
    encrypted: false,
    encryptedMixed: encryptedUsed,
    schemes: out,
    count: out.length,
    totalFiles: files.length,
    skipped,
  };
}

module.exports = { buildManualImportResult, naturalSortFilePaths };