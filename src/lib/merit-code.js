// 功勋码：Ed25519 非对称签名校验（客户端只内置公钥，无法本地伪造）。
// 码格式：TGYM1.<base64url(JSON payload)>.<base64url(Ed25519 签名)>
// 私钥仅保存在 tools/merit-keygen/private-key.pem（不进入安装包），我可以无限生成。
const crypto = require('crypto');
const appearance = require('./appearance');

const CODE_PREFIX = 'TGYM1';
const MAX_CODE_CHARS = 4096;
const MAX_AMOUNT = 10000000;
// V6.0.48：尊享时长卡（天卡 1 天 / 周卡 7 天 / 月卡 30 天），同样绑定尊享印记（mid）
const PASS_TARGETS = Object.freeze({ day: 1, week: 7, month: 30 });

// 仅公钥。对应私钥由我离线保存。
const PUBLIC_KEY_PEM = [
  '-----BEGIN PUBLIC KEY-----',
  'MCowBQYDK2VwAyEA3miCXRs0Uhmyr0XuyWYf2WW5RDwBa+fJuGFeEeRnEyo=',
  '-----END PUBLIC KEY-----',
  '',
].join('\n');
const PUBLIC_KEY = crypto.createPublicKey(PUBLIC_KEY_PEM);

function b64urlEncode(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
function b64urlDecode(str) {
  const s = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
  return Buffer.from(s + pad, 'base64');
}

function normalizeCodeInput(text) {
  return String(text || '').replace(/[\s\u200B-\u200D\uFEFF]+/g, '');
}

// V6.0.47/V6.0.48：功勋码绑定尊享印记（界面展示名；内部字段 mid，每张码只能在一台电脑兑换一次）。
// 尊享印记 = TG-XXXX-XXXX-XXXX-XXXX，由 MachineGuid + 主板 + BIOS + CPU 型号单向哈希得到，
// 修改计算机名、网卡、磁盘卷标不会改变；重装系统/更换主板或 CPU 后需要重新向我申请。
function formatMachineId(hex) {
  const h = String(hex || '').toUpperCase().replace(/[^0-9A-F]/g, '');
  if (h.length < 16) return '';
  return 'TG-' + h.slice(0, 4) + '-' + h.slice(4, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16);
}
function normalizeMachineId(raw) {
  const compact = String(raw || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  const hex = compact.startsWith('TG') ? compact.slice(2) : compact;
  if (!/^[0-9A-F]{16}$/.test(hex)) return '';
  return formatMachineId(hex);
}
function computeMachineId(signals) {
  const s = signals || {};
  const raw = 'w3-redeem-machine-v1|mg=' + String(s.mg || '') + '|board=' + String(s.board || '') +
    '|bios=' + String(s.bios || '') + '|cpu=' + String(s.cpu || '');
  return formatMachineId(crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16));
}

function validatePayload(p) {
  if (!p || typeof p !== 'object') return { ok: false, error: '功勋码内容无效' };
  if (p.v !== 1) return { ok: false, error: '不支持的功勋码版本' };
  if (typeof p.id !== 'string' || !/^[A-Za-z0-9_-]{6,48}$/.test(p.id)) return { ok: false, error: '功勋码编号无效' };
  if (typeof p.kind !== 'string' || !p.kind) return { ok: false, error: '功勋码类型无效' };
  if (!normalizeMachineId(p.mid)) return { ok: false, error: '该功勋码未绑定尊享印记，已停用；请联系我用新工具重新签发' };
  if (p.kind === 'merit') {
    const amt = p.amount;
    if (!Number.isInteger(amt) || amt <= 0 || amt > MAX_AMOUNT) return { ok: false, error: '功勋码数值无效' };
  } else if (p.kind === 'skin') {
    const s = appearance.findSkin(p.target);
    if (!s || s.free) return { ok: false, error: '外观兑换码目标无效' };
  } else if (p.kind === 'title') {
    if (!appearance.findTitle(p.target)) return { ok: false, error: '称号兑换码目标无效' };
  } else if (p.kind === 'medal') {
    if (!appearance.findShopMedal(p.target)) return { ok: false, error: '奖牌兑换码目标无效' };
  } else if (p.kind === 'pass') {
    if (!Object.prototype.hasOwnProperty.call(PASS_TARGETS, p.target)) return { ok: false, error: '时长卡类型无效（仅支持 day / week / month）' };
    if (p.amount != null && p.amount !== 0) return { ok: false, error: '时长卡兑换码数值无效' };
  } else {
    return { ok: false, error: '功勋码类型无效' };
  }
  if (p.note != null && typeof p.note !== 'string') return { ok: false, error: '功勋码附言无效' };
  if (typeof p.note === 'string' && p.note.length > 80) return { ok: false, error: '功勋码附言过长' };
  return { ok: true };
}

function verifyMeritCode(text, publicKey) {
  try {
    const raw = normalizeCodeInput(text);
    if (!raw) return { ok: false, error: '请输入功勋码' };
    if (raw.length > MAX_CODE_CHARS) return { ok: false, error: '功勋码过长，不是有效功勋码' };
    const parts = raw.split('.');
    if (parts.length !== 3 || parts[0] !== CODE_PREFIX) {
      return { ok: false, error: '不是天光云影功勋码（格式应以 TGYM1. 开头）' };
    }
    const body = parts[1];
    const sig = b64urlDecode(parts[2]);
    if (!body || !sig || sig.length !== 64) return { ok: false, error: '功勋码签名无效' };
    const signingInput = Buffer.from(CODE_PREFIX + '.' + body, 'utf8');
    const key = publicKey || PUBLIC_KEY;
    if (!crypto.verify(null, signingInput, key, sig)) {
      return { ok: false, error: '功勋码校验失败：签名无效、已被修改，或并非由我签发' };
    }
    let payload;
    try { payload = JSON.parse(b64urlDecode(body).toString('utf8')); }
    catch (e) { return { ok: false, error: '功勋码内容解析失败' }; }
    const v = validatePayload(payload);
    if (!v.ok) return v;
    return { ok: true, payload };
  } catch (e) {
    return { ok: false, error: '功勋码校验失败：' + (e.message || '未知错误') };
  }
}

// 供我的签发工具与单元测试使用；客户端业务代码不会调用
function buildSignedCode(payload, privateKeyPem) {
  const v = validatePayload(payload);
  if (!v.ok) throw new Error(v.error);
  const body = b64urlEncode(Buffer.from(JSON.stringify(payload), 'utf8'));
  const signingInput = Buffer.from(CODE_PREFIX + '.' + body, 'utf8');
  const privateKey = crypto.createPrivateKey(privateKeyPem);
  const sig = crypto.sign(null, signingInput, privateKey);
  return CODE_PREFIX + '.' + body + '.' + b64urlEncode(sig);
}

module.exports = {
  CODE_PREFIX, PUBLIC_KEY_PEM, MAX_AMOUNT, PASS_TARGETS,
  formatMachineId, normalizeMachineId, computeMachineId,
  normalizeCodeInput, validatePayload, verifyMeritCode, buildSignedCode, b64urlEncode, b64urlDecode,
};