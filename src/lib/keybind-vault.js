'use strict';
// 改键方案加密备份（只有本软件可识别）
// 格式：自定义二进制头 + AES-256-GCM 认证加密 + zlib 压缩
// 说明：导出的是「当前游戏目录的全部 60 套方案」；文件被改动任何 1 个字节都会校验失败。

const crypto = require('crypto');
const zlib = require('zlib');

// 外层魔数（非明文英文，降低被其它软件直接识别的概率）
const MAGIC = Buffer.from([0xA7, 0x5C, 0x13, 0xE9]);
const FORMAT_VERSION = 2;
const HEADER_LEN = 8;          // 4 magic + 1 version + 1 alg + 2 reserved
const SALT_LEN = 16;
const IV_LEN = 12;
const TAG_LEN = 16;
const LEN_LEN = 4;
const INTERNAL_FMT = 'WTKB-INTERNAL-V2';

// 把内置密钥拆成多段并做变换，避免在源码里出现完整明文口令
function buildMaterial(salt) {
  const a = [0x4b, 0x33, 0x79, 0x51, 0x6d, 0x72, 0x39, 0x58, 0x62, 0x47, 0x70, 0x77];
  const b = [0x7a, 0x44, 0x68, 0x36, 0x4e, 0x73, 0x55, 0x66, 0x32, 0x43, 0x71, 0x38];
  const c = [0x39, 0x56, 0x65, 0x61, 0x78, 0x21, 0x4a, 0x6f, 0x58, 0x37, 0x48, 0x65];
  const parts = [];
  for (let i = 0; i < a.length; i++) {
    parts.push((a[i] ^ 0x1d) & 0xff, (b[i] ^ 0x6a) & 0xff, (c[(i * 5 + 3) % c.length] ^ 0x3f) & 0xff);
  }
  // 再加固定上下文，防止通用口令字典直接猜
  const ctx = Buffer.from([0x57, 0x61, 0x72, 0x33, 0x2d, 0x54, 0x6f, 0x6f, 0x6c, 0x2d, 0x4b, 0x42, 0x2d, 0x56, 0x32, 0x2d, 0x61, 0x75, 0x74, 0x68]);
  return Buffer.concat([Buffer.from(parts), ctx, salt]);
}

function deriveKey(salt) {
  return crypto.scryptSync(buildMaterial(salt), salt, 32, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
}

function encryptVault(payload) {
  const json = JSON.stringify(payload);
  const inner = {
    fmt: INTERNAL_FMT,
    sha256: crypto.createHash('sha256').update(json, 'utf8').digest('hex'),
    payload: payload,
  };
  const compressed = zlib.deflateSync(Buffer.from(JSON.stringify(inner), 'utf8'), { level: 9 });
  const salt = crypto.randomBytes(SALT_LEN);
  const iv = crypto.randomBytes(IV_LEN);
  const key = deriveKey(salt);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const header = Buffer.alloc(HEADER_LEN);
  MAGIC.copy(header, 0);
  header[4] = FORMAT_VERSION;
  header[5] = 1; // alg: AES-256-GCM
  header[6] = 0;
  header[7] = 0;
  // 头部 + salt + iv 作为附加认证数据，任何头部/盐/IV 被改都会失败
  cipher.setAAD(Buffer.concat([header, salt, iv]));
  const ciphertext = Buffer.concat([cipher.update(compressed), cipher.final()]);
  const tag = cipher.getAuthTag();
  const lenBuf = Buffer.alloc(LEN_LEN);
  lenBuf.writeUInt32BE(ciphertext.length, 0);
  return Buffer.concat([header, salt, iv, tag, lenBuf, ciphertext]);
}

function isVaultFile(buf) {
  return Buffer.isBuffer(buf) && buf.length >= HEADER_LEN && buf.subarray(0, 4).equals(MAGIC);
}

function decryptVault(buf) {
  try {
    if (!isVaultFile(buf)) return { ok: false, error: '不是本软件导出的加密方案文件' };
    if (buf.length < HEADER_LEN + SALT_LEN + IV_LEN + TAG_LEN + LEN_LEN) return { ok: false, error: '方案文件不完整或已损坏' };
    if (buf[4] !== FORMAT_VERSION || buf[5] !== 1) return { ok: false, error: '方案文件版本不兼容，请升级到最新版本软件' };
    let off = HEADER_LEN;
    const salt = buf.subarray(off, off + SALT_LEN); off += SALT_LEN;
    const iv = buf.subarray(off, off + IV_LEN); off += IV_LEN;
    const tag = buf.subarray(off, off + TAG_LEN); off += TAG_LEN;
    const len = buf.readUInt32BE(off); off += LEN_LEN;
    if (len <= 0 || off + len !== buf.length) return { ok: false, error: '方案文件已损坏或被修改' };
    const ciphertext = buf.subarray(off);
    const key = deriveKey(salt);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAAD(Buffer.concat([buf.subarray(0, HEADER_LEN), salt, iv]));
    decipher.setAuthTag(tag);
    const compressed = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    const raw = zlib.inflateSync(compressed).toString('utf8');
    const inner = JSON.parse(raw);
    if (!inner || inner.fmt !== INTERNAL_FMT || !inner.payload) return { ok: false, error: '方案文件校验失败' };
    const json = JSON.stringify(inner.payload);
    const sum = crypto.createHash('sha256').update(json, 'utf8').digest('hex');
    if (sum !== inner.sha256) return { ok: false, error: '方案文件完整性校验失败' };
    const payload = inner.payload;
    if (!payload || payload.kind !== 'keybind-group' || !Array.isArray(payload.schemes)) {
      return { ok: false, error: '方案文件内容不正确' };
    }
    return { ok: true, payload };
  } catch (e) {
    return { ok: false, error: '方案文件已损坏、被修改，或不是本软件导出的加密方案' };
  }
}

module.exports = {
  MAGIC,
  FORMAT_VERSION,
  encryptVault,
  decryptVault,
  isVaultFile,
};