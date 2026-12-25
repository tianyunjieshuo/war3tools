// 加固运行期清单校验（V6.0.46）
// 开发态 RUNTIME_HASHES 为空、ENFORCED=false，不拦截；
// 正式加固构建由 tools/harden_app.mjs 在混淆加密前写入各运行时组件的规范化 SHA-256。
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RUNTIME_HASHES = /*__W3_RUNTIME_HASHES__*/{};
const ENFORCED = /*__W3_SEAL_ENFORCED__*/false;
const REQUIRED_FILES = ['tianguangyunying4.exe', 'tianguangyunying9.exe', 'tianguangyunying6.exe'];
const SKIP_STARTUP_HASH = new Set(['tianguangyunying1.exe']); // 223MB 录制组件按需首次使用时再校验
const ASAR_MAGIC = Buffer.from('W3SHIELD-ASAR-1!', 'ascii');
const ASAR_TRAIL = Buffer.from('W3SHIELD-ASAREND', 'ascii');
const cache = new Map();

// 与 tools/patch_asar_seal.cjs 的 canonicalRuntimeHash 保持一致：
// 若文件含 app.asar 摘要槽，则先清零槽内 32 字节摘要再做 SHA-256。
function canonicalDigest(buf) {
  let slot = -1;
  let from = 0;
  for (;;) {
    const p = buf.indexOf(ASAR_MAGIC, from);
    if (p < 0 || p + 80 > buf.length) break;
    if (buf.compare(ASAR_TRAIL, 0, 16, p + 64, p + 80) === 0) { slot = p; break; }
    from = p + 1;
  }
  const hash = crypto.createHash('sha256');
  if (slot >= 0) {
    hash.update(buf.subarray(0, slot + 16));
    hash.update(Buffer.alloc(32));
    hash.update(buf.subarray(slot + 48));
  } else {
    hash.update(buf);
  }
  return hash.digest('hex');
}

function verifyFile(name, filePath) {
  if (!ENFORCED) return { enforced: false, ok: true };
  const want = RUNTIME_HASHES[name];
  if (!want) return { enforced: true, ok: true };
  try {
    const st = fs.statSync(filePath);
    const key = name + '|' + filePath;
    const c = cache.get(key);
    if (c && c.size === st.size && c.mtimeMs === st.mtimeMs && c.ctimeMs === st.ctimeMs) {
      return { enforced: true, ok: c.ok };
    }
    const buf = fs.readFileSync(filePath);
    const ok = canonicalDigest(buf) === want;
    cache.set(key, { size: st.size, mtimeMs: st.mtimeMs, ctimeMs: st.ctimeMs, ok });
    return { enforced: true, ok };
  } catch (e) {
    return { enforced: true, ok: false, error: String((e && e.message) || e) };
  }
}

function verifyStartup(runtimeDir) {
  if (!ENFORCED) return { ok: true, enforced: false };
  if (!runtimeDir) return { ok: false, enforced: true, reason: 'missing_runtime_dir' };
  for (const name of REQUIRED_FILES) {
    const fp = path.join(runtimeDir, name);
    if (!fs.existsSync(fp)) return { ok: false, enforced: true, reason: 'missing', file: name };
  }
  for (const name of Object.keys(RUNTIME_HASHES)) {
    if (SKIP_STARTUP_HASH.has(name)) continue;
    const fp = path.join(runtimeDir, name);
    if (!fs.existsSync(fp)) continue; // 可选组件缺失仍走主界面拦截提示
    const r = verifyFile(name, fp);
    if (!r.ok) return { ok: false, enforced: true, reason: 'tampered', file: name };
  }
  return { ok: true, enforced: true };
}

module.exports = {
  RUNTIME_HASHES,
  ENFORCED,
  REQUIRED_FILES,
  canonicalDigest,
  verifyFile,
  verifyStartup,
};