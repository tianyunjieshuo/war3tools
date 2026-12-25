// 快捷键（全局热键）公共定义与校验：主进程、渲染层和测试共用同一套规则。
// mod 位：1=Alt，2=Ctrl，4=Shift；key 为 Windows 虚拟键码（VK）。
const DEFAULT_HOTKEYS = {
  switchScheme: { mod: 1, key: 117 }, // Alt+F6：游戏内切换改键方案
  timer: { mod: 1, key: 80 },         // Alt+P：显示 / 隐藏计时器
  music: { mod: 1, key: 77 },         // Alt+M：游戏内暂停 / 继续音乐
  cameraOut: { mod: 1, key: 39 },     // Alt+→：拉远视野
  cameraIn: { mod: 1, key: 37 },      // Alt+←：拉近视野
  recordStart: { mod: 1, key: 82 },   // Alt+R：开始录制
  recordStop: { mod: 1, key: 84 },    // Alt+T：停止录制
};

const CAMERA_EXTRA_KEYS = new Set([37, 39]);

const FORBIDDEN_MAIN_KEYS = new Set([13, 37, 38, 39, 40, 46, 91, 92]);
const MODIFIER_KEYS = new Set([16, 17, 18, 91, 92]);
const VALID_MODS = new Set([1, 2, 3, 4, 5, 6, 7]);

const VK_LABELS = {
  8: 'Backspace', 9: 'Tab', 19: 'Pause', 20: 'CapsLock', 27: 'Esc', 32: 'Space',
  33: 'PageUp', 34: 'PageDown', 35: 'End', 36: 'Home', 45: 'Insert', 46: 'Delete',
  37: '←', 38: '↑', 39: '→', 40: '↓',
  106: 'Num*', 107: 'Num+', 109: 'Num-', 110: 'Num.', 111: 'Num/',
};

function vkLabel(key) {
  const k = Number(key);
  if ((k >= 48 && k <= 57) || (k >= 65 && k <= 90)) return String.fromCharCode(k);
  if (k >= 96 && k <= 105) return 'Num' + (k - 96);
  if (k >= 112 && k <= 123) return 'F' + (k - 111);
  return VK_LABELS[k] || ('VK' + k);
}

function hotkeyLabel(mod, key) {
  const m = Number(mod) || 0;
  let s = '';
  if (m & 2) s += 'Ctrl+';
  if (m & 1) s += 'Alt+';
  if (m & 4) s += 'Shift+';
  return s + vkLabel(key);
}

function isValidHotkey(mod, key) {
  const m = Number(mod);
  const k = Number(key);
  if (!VALID_MODS.has(m) && m !== 0) return false;
  if (!Number.isInteger(k) || k < 1 || k > 254) return false;
  if (FORBIDDEN_MAIN_KEYS.has(k) || MODIFIER_KEYS.has(k)) return false;
  // 和界面一致：要么带 Ctrl/Alt/Shift 修饰键，要么是 F1-F12 功能键
  if (m === 0 && !(k >= 112 && k <= 123)) return false;
  return true;
}

// 拉视野快捷键：方向键只允许与修饰键组合使用（默认 Alt+←/→）
function isValidCameraHotkey(mod, key) {
  const m = Number(mod);
  const k = Number(key);
  if (!VALID_MODS.has(m) && m !== 0) return false;
  if (!Number.isInteger(k) || k < 1 || k > 254) return false;
  if (MODIFIER_KEYS.has(k)) return false;
  if (FORBIDDEN_MAIN_KEYS.has(k) && !CAMERA_EXTRA_KEYS.has(k)) return false;
  if (m === 0 && !(k >= 112 && k <= 123)) return false;
  if (CAMERA_EXTRA_KEYS.has(k) && m === 0) return false;
  return true;
}

function normalizeCameraHotkey(mod, key, fallback) {
  const fb = fallback || DEFAULT_HOTKEYS.cameraOut;
  return isValidCameraHotkey(mod, key) ? { mod: Number(mod), key: Number(key) } : { mod: fb.mod, key: fb.key };
}

function parseHotkeyLabel(label) {
  const s = String(label || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!s) return null;
  const parts = s.split('+').filter(Boolean);
  if (!parts.length) return null;
  const keyTok = parts.pop();
  let mod = 0;
  for (const p of parts) {
    if (p === 'CTRL' || p === 'CONTROL') mod |= 2;
    else if (p === 'ALT') mod |= 1;
    else if (p === 'SHIFT') mod |= 4;
    else return null;
  }
  let key = 0;
  const mF = /^F([1-9]|1[0-2])$/.exec(keyTok);
  if (mF) key = 111 + parseInt(mF[1], 10);
  else if (keyTok.length === 1 && /[A-Z0-9]/.test(keyTok)) key = keyTok.charCodeAt(0);
  else {
    const fixed = { INSERT: 45, DELETE: 46, HOME: 36, END: 35, PAGEUP: 33, PAGEDOWN: 34, PGUP: 33, PGDN: 34, '←': 37, '→': 39, LEFT: 37, RIGHT: 39, UP: 38, DOWN: 40 };
    key = fixed[keyTok] || VK_LABELS_REV[keyTok] || 0;
  }
  return key ? { mod, key } : null;
}

const VK_LABELS_REV = Object.keys(VK_LABELS).reduce((acc, k) => { acc[String(VK_LABELS[k]).toUpperCase()] = Number(k); return acc; }, {});

function normalizeHotkey(mod, key, fallback) {
  const fb = fallback || DEFAULT_HOTKEYS.switchScheme;
  return isValidHotkey(mod, key) ? { mod: Number(mod), key: Number(key) } : { mod: fb.mod, key: fb.key };
}

// 判断 candidate 是否和 entries 里其它热键重复（mod 与 key 都相同）
function findHotkeyConflict(candidate, entries) {
  if (!candidate) return null;
  const m = Number(candidate.mod);
  const k = Number(candidate.key);
  for (const e of entries || []) {
    if (!e || !e.hotkey) continue;
    if (Number(e.hotkey.mod) === m && Number(e.hotkey.key) === k) {
      return { name: e.name, label: hotkeyLabel(m, k) };
    }
  }
  return null;
}

module.exports = {
  DEFAULT_HOTKEYS,
  FORBIDDEN_MAIN_KEYS,
  vkLabel,
  hotkeyLabel,
  isValidHotkey,
  isValidCameraHotkey,
  normalizeHotkey,
  normalizeCameraHotkey,
  parseHotkeyLabel,
  findHotkeyConflict,
};