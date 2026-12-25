// War3Tools 显蓝 - 渲染进程交互逻辑
// 逻辑（对齐零度助手）：显蓝常驻无开关；颜色/高度可调；魔兽运行中禁止修改。

let api = window.war3api;
if (!api) {
  api = {
    getConfig: async () => ({ manaColor: '2F6BFF', manaHeight: 100, manaEnabled: true }),
    getStatus: async () => ({ war3: null, war3Dirs: [], manaColor: '2F6BFF', manaHeight: 100, manaEnabled: true }),
    setColor: async () => ({ ok: false }),
    setHeight: async () => ({ ok: false }),
    setManaEnabled: async () => ({ ok: false }),
    setManaConflictAutoClose: async () => ({ ok: false }),
    ackManaConflict: async () => ({ ok: false }),
    setHpEnabled: async () => ({ ok: false }),
    copyText: async () => ({ ok: false }),
    readText: async () => ({ ok: false, text: '' }),
    killWar3: async () => ({ ok: false }),
    enablePlugin: async () => ({ ok: false }),
    removePlugin: async () => ({ ok: false }),
    repairPlugins: async () => ({ ok: false }),
    ackPluginAlert: async () => ({ ok: false }),
    getAiInfo: async () => ({ ok: false, war3ExePath: '', war3Dirs: [], versionConverter: '', resTool: '' }),
    browseWar3Exe: async () => ({ ok: false }),
    setWar3Exe: async () => ({ ok: false }),
    autoDetectWar3: async () => ({ ok: false }),
    fixAiMap: async () => ({ ok: false }),
    openWar3Tool: async () => ({ ok: false }),
    launchWar3: async () => ({ ok: false }),
    injectAiMaps: async () => ({ ok: false }),
    openExternal: async () => ({ ok: false }),
    setDetection: async () => ({ ok: false }),
    getPerfStats: async () => ({ ok: false, stats: {}, detectionEnabled: false }),
    getDisclaimerAgreed: async () => ({ ok: true, agreed: false }),
    agreeDisclaimer: async () => ({ ok: false }),
    getHpBarStatus: async () => ({ ok: true, enabled: false }),
    getKeybindActive: async () => ({ ok: true, id: 0 }),
    getTimer: async () => ({ ok: true, timer: { enabled: false, mod: 1, key: 80 } }),
    setTimer: async () => ({ ok: false }),
    getAutoStart: async () => ({ ok: false, enabled: false }),
    setAutoStart: async () => ({ ok: false }),
    getLiveRooms: async () => ({ ok: false, rooms: [] }),
    addLiveRoom: async () => ({ ok: false }),
    removeLiveRoom: async () => ({ ok: false }),
    getLiveTrash: async () => ({ ok: true, rooms: [] }),
    restoreLiveRoom: async () => ({ ok: false }),
    purgeLiveRoom: async () => ({ ok: false }),
    checkLiveRooms: async () => ({ ok: false, results: [] }),
    setLiveNotify: async () => ({ ok: false }),
    setLiveMilestone: async () => ({ ok: false }),
    setShowLiveViewers: async () => ({ ok: false }),
    setHideLiveUrl: async () => ({ ok: false }),
    getTabOrder: async () => ({ ok: false, order: [] }),
    saveTabOrder: async () => ({ ok: false }),
    openQQ: async () => ({ ok: false }),
    confirmDialog: async () => ({ ok: false }),
    resetKeybindSchemes: async () => ({ ok: false, error: '当前环境不支持' }),
    importKeybindScheme: async () => ({ ok: false, error: '当前环境不支持导入' }),
    importKeybindBatch: async () => ({ ok: false, error: '当前环境不支持导入' }),
    importKeybindLocal: async () => ({ ok: false, error: '当前环境不支持导入' }),
    exportKeybindScheme: async () => ({ ok: false, error: '当前环境不支持导出' }),
    getVideoAuthors: async () => ({ ok: false, authors: [] }),
    addVideoAuthor: async () => ({ ok: false }),
    removeVideoAuthor: async () => ({ ok: false }),
    renameVideoAuthor: async () => ({ ok: false }),
    renameLiveRoom: async () => ({ ok: false }),
    addCategory: async () => ({ ok: false }),
    renameCategory: async () => ({ ok: false }),
    deleteCategory: async () => ({ ok: false }),
    setCategoryPassword: async () => ({ ok: false }),
    verifyCategoryPassword: async () => ({ ok: false, match: false }),
    addLivePlatform: async () => ({ ok: false }),
    renameLivePlatform: async () => ({ ok: false }),
    deleteLivePlatform: async () => ({ ok: false }),
    chooseSavePath: async () => ({ ok: false, path: '' }),
    getAudioDevices: async () => ({ ok: false, devices: [] }),
    startRecording: async () => ({ ok: false, error: '环境不支持' }),
    stopRecording: async () => ({ ok: false }),
    openFolder: async () => ({ ok: false }),
    getRecordSettings: async () => null,
    saveRecordSettings: async () => ({ ok: false }),
    chooseRecordDir: async () => ({ ok: false, canceled: true }),
    onRecordStopped: () => {},
    onStatusUpdate: () => {},
    getAppInfo: async () => ({ version: '6.0.10', language: 'zh-CN', minimizeToTray: true, musicMode: 'order', musicVolume: 80, musicFiles: [], builtinMusic: '' }),
    setLanguage: async () => ({ ok: false }),
    setMinimizeToTray: async () => ({ ok: false }),
    checkUpdate: async () => ({ ok: false, hasUpdate: false }),
    checkForceUpdate: async () => ({ ok: false, forceUpdate: false }),
    updateCheckFull: async () => ({ ok: false, current: '0.0.0', needProxy: true }),
    updateSaveProxy: async () => ({ ok: false }),
    updateDownload: async () => ({ ok: false, error: '环境不支持' }),
    onUpdateProgress: () => {},
    quitApp: async () => ({ ok: false }),
    viewChangelog: async () => ({ ok: false }),
    chooseMusic: async () => ({ ok: false, files: [] }),
    saveMusicSettings: async () => ({ ok: false }),
    setMusicAutoPlayed: async () => ({ ok: false }),
    getMusicHotkey: async () => ({ ok: true, hotkey: { mod: 1, key: 77 } }),
    setMusicHotkey: async () => ({ ok: false }),
    onMusicHotkey: () => {},
    onLanguageChanged: () => {},
    probeNetwork: async () => ({ ok: false, online: false }),
    getAllyUlt: async () => ({ ok: true, config: { enabled: false }, status: { connected: false, netOnline: false } }),
    setAllyUlt: async () => ({ ok: false }),
    allyUltCommand: async () => ({ ok: false }),
    onAllyUltUpdate: () => {},
    getMerit: async () => ({ ok: false }),
    onMeritUpdate: () => {},
    reportActivity: () => {},
    exportMeritCredential: async () => ({ ok: false, error: '环境不支持' }),
    importMeritCredential: async () => ({ ok: false, error: '环境不支持' }),
    meritShopBuy: async () => ({ ok: false, error: '环境不支持' }),
    meritEquipSkin: async () => ({ ok: false, error: '环境不支持' }),
    meritUnequipSkin: async () => ({ ok: false, error: '环境不支持' }),
    meritSetTheme: async () => ({ ok: false, error: '环境不支持' }),
    meritSetAutoRedeem: async () => ({ ok: false, error: '环境不支持' }),
    meritEquipTitle: async () => ({ ok: false, error: '环境不支持' }),
    meritRedeemCode: async () => ({ ok: false, error: '环境不支持' }),
    getRuntimeWarnings: async () => [],
    onRuntimeWarning: () => {},
    openRuntimeFolder: async () => ({ ok: false }),
    retryRuntime: async () => ({ ok: false }),
  };
}

const $ = (id) => document.getElementById(id);

// 插件操作冷却：防止用户无限次删除/启用，保护魔兽稳定运行（每个插件 30 秒只能操作一次）
const COOLDOWN_MS = 30000;
const cooldownUntil = {};   // key -> 到期时间戳
function cooldownLeft(key) {
  return Math.max(0, Math.ceil(((cooldownUntil[key] || 0) - Date.now()) / 1000));
}
// 开始冷却：禁用按钮 + 倒计时显示，结束后调用 restoreFn 恢复
function startCooldown(key, btns, restoreFn) {
  cooldownUntil[key] = Date.now() + COOLDOWN_MS;
  btns.forEach((b) => { if (b) { b.disabled = true; b.dataset.cooling = '1'; } });
  const tick = () => {
    const left = cooldownLeft(key);
    if (left <= 0) {
      btns.forEach((b) => { if (b) { b.disabled = false; delete b.dataset.cooling; } });
      if (restoreFn) restoreFn();
      return;
    }
    btns.forEach((b) => { if (b) b.textContent = `为了魔兽争霸3稳定运行，${left}秒后可操作`; });
    setTimeout(tick, 500);
  };
  tick();
}

// 预设颜色（红/天蓝/浅蓝/绿/紫/黄/白等）
const PRESET_COLORS = [
  { name: '浅蓝', hex: '2F6BFF' },
  { name: '天蓝', hex: '00BFFF' },
  { name: '纯蓝', hex: '0000FF' },
  { name: '红色', hex: 'FF3B30' },
  { name: '绿色', hex: '34C759' },
  { name: '紫色', hex: 'AF52DE' },
  { name: '黄色', hex: 'FFD60A' },
  { name: '白色', hex: 'FFFFFF' },
];

let currentColor = '2F6BFF';
let war3Running = false;
let lastStatus = null;   // 最近一次状态，用于语言切换后重绘
let appVersion = '6.0.61';
let currentLang = 'zh-CN';

// 渲染预设颜色按钮
function renderPresets() {
  const wrap = $('colorPresets');
  wrap.innerHTML = '';
  for (const c of PRESET_COLORS) {
    const btn = document.createElement('button');
    btn.className = 'color-swatch';
    btn.title = c.name;
    btn.style.background = '#' + c.hex;
    btn.dataset.hex = c.hex;
    btn.addEventListener('click', () => applyColor(c.hex));
    wrap.appendChild(btn);
  }
}

// 应用颜色
async function applyColor(hex) {
  if (war3Running) { showBlocked(); return; }
  const r = await api.setColor(hex);
  if (r && r.ok) {
    currentColor = hex;
    updateColorUI();
  } else if (r && r.error) {
    showError(r.error);
  }
}

function updateColorUI() {
  const hex = '#' + currentColor;
  $('colorPreview').style.background = hex;
  $('colorPicker').value = hex;
  // 高亮选中的预设色
  document.querySelectorAll('.color-swatch').forEach((b) => {
    b.classList.toggle('active', b.dataset.hex.toUpperCase() === currentColor.toUpperCase());
  });
}

// 更新运行状态 UI
function renderStatus(status) {
  war3Running = !!status.war3;
  lastStatus = status;

  // 魔兽状态
  const war3Dot = $('war3Status');
  if (status.war3) {
    war3Dot.textContent = window.__t('common.running');
    war3Dot.className = 'status-dot status-on';
  } else {
    war3Dot.textContent = window.__t('common.notRunning');
    war3Dot.className = 'status-dot status-off';
  }

  // 显蓝状态
  const deployDot = $('deployStatus');
  const dirCount = (status.war3Dirs && status.war3Dirs.length) || 0;
  const manaOn = status.manaEnabled !== false;
  if (manaOn) {
    deployDot.textContent = window.__t('common.enabled');
    deployDot.className = 'status-dot status-on';
  } else {
    deployDot.textContent = window.__t('common.disabled');
    deployDot.className = 'status-dot status-off';
  }

  // 显蓝开关
  const manaSw = $('manaSwitch');
  if (manaSw) {
    manaSw.classList.toggle('on', manaOn);
    manaSw.setAttribute('aria-checked', manaOn ? 'true' : 'false');
  }

  // 显血状态与开关
  const hpOn = status.hpEnabled === true;
  const hpDot = $('hpStatus');
  if (hpDot) {
    hpDot.textContent = hpOn ? window.__t('common.enabled') : window.__t('common.disabled');
    hpDot.className = 'status-dot ' + (hpOn ? 'status-on' : 'status-off');
  }
  const hpSw = $('hpSwitch');
  if (hpSw) {
    hpSw.classList.toggle('on', hpOn);
    hpSw.setAttribute('aria-checked', hpOn ? 'true' : 'false');
  }

  // 显蓝冲突检测按钮（默认开启）
  const conflictOn = status.manaConflictAutoClose !== false;
  const conflictBtn = $('manaConflictBtn');
  if (conflictBtn) {
    conflictBtn.textContent = conflictOn ? '已开启' : '已关闭';
    conflictBtn.className = 'status-dot mana-conflict-btn ' + (conflictOn ? 'status-on' : 'status-off');
    conflictBtn.setAttribute('aria-pressed', conflictOn ? 'true' : 'false');
  }

  // 显蓝冲突提醒弹窗（检测到加加显蓝 / 零度助手显蓝时出现）
  if (status.manaConflict && status.manaConflict.key) {
    showManaConflictModal(status.manaConflict);
  }

  // 提示信息
  const info = $('statusInfo');
  info.style.display = '';
  if (!manaOn) {
    info.textContent = '';
    info.className = 'muted';
    info.style.display = 'none';
  } else if (war3Running) {
    info.textContent = '⚠ 游戏运行中，已锁定颜色和高度设置（请退出游戏后修改）';
    info.className = 'result-warn';
  } else if (dirCount > 0) {
    info.textContent = '✓ 显蓝已就绪（启动魔兽争霸3后自动生效）';
    info.className = 'result-ok';
  } else {
    info.textContent = '请先启动一次魔兽争霸3，让软件自动开启显蓝';
    info.className = 'muted';
  }

  // 禁用/启用设置面板（游戏运行中 或 显蓝已关闭 时锁定）
  const panel = $('settingsPanel');
  const disabled = war3Running || !manaOn;
  $('colorPicker').disabled = disabled;
  $('heightSlider').disabled = disabled;
  document.querySelectorAll('.color-swatch').forEach((b) => { b.disabled = disabled; });
  panel.classList.toggle('panel-locked', disabled);

  // 插件状态
  const plugins = status.plugins || {};
  const healthItems = (status.health && status.health.items) || [];
  const healthMap = {};
  for (const it of healthItems) healthMap[it.key] = it;
  const pluginIds = ['mhcd', 'skillcd', 'anticrash', 'camera', 'healthbar'];
  for (const id of pluginIds) {
    const dot = $(id + 'Status');
    const on = !!plugins[id];
    const h = healthMap[id];
    // 开关是开的，但当前魔兽目录里没有插件文件：提示"已开启（未生效）"，避免玩家误以为在生效
    const notEffective = on && h && !h.effective;
    if (dot) {
      if (notEffective) {
        dot.textContent = window.__t('health.notEffective');
        dot.className = 'status-dot status-warn';
      } else {
        dot.textContent = on ? window.__t('common.enabled') : window.__t('common.disabled');
        dot.className = 'status-dot ' + (on ? 'status-on' : 'status-off');
      }
    }
    const sw = $(id + 'Switch');
    if (sw) {
      sw.classList.toggle('on', on);
      sw.setAttribute('aria-checked', on ? 'true' : 'false');
    }
  }

  // 换路径 / 重装魔兽的提醒（插件没跟着重新部署时出现）
  renderPluginAlert(status.pluginAlert);
}

// 插件生效提醒条
let lastPluginAlertKey = '';
function renderPluginAlert(alert) {
  const box = $('pluginAlert');
  const title = $('pluginAlertTitle');
  const detail = $('pluginAlertDetail');
  if (!box || !title || !detail) return;
  if (!alert || !alert.show) {
    box.style.display = 'none';
    lastPluginAlertKey = '';
    return;
  }
  const names = alert.plugins || [];
  let text;
  if (alert.pathChanged) {
    text = window.__t('health.detailPath');
  } else {
    text = window.__t('health.detailMissing', { plugins: names.join('、') });
  }
  if (alert.activeDir) text += '　' + window.__t('health.detailActive', { dir: alert.activeDir });
  if (alert.missingDirs && alert.missingDirs.length) {
    text += '　' + window.__t('health.detailDirs', { dirs: alert.missingDirs.join('；') });
  }
  title.textContent = '⚠ ' + window.__t(alert.pathChanged ? 'health.titlePath' : 'health.title');
  detail.textContent = text;
  box.style.display = 'flex';

  // 同一状态只弹一次提示
  const key = (alert.fingerprint || '') + '|' + names.join(',');
  if (key !== lastPluginAlertKey) {
    lastPluginAlertKey = key;
    showToast(window.__t(alert.pathChanged ? 'health.titlePath' : 'health.title'));
  }
}

function showBlocked() {
  const info = $('statusInfo');
  info.textContent = '⚠ 游戏运行中，无法修改。请先退出游戏再调整。';
  info.className = 'result-warn';
}

function showError(msg) {
  const info = $('statusInfo');
  info.textContent = '✗ ' + msg;
  info.className = 'result-err';
}

const BOOT_START = Date.now();
function hideBootSplash() {
  const s = $('bootSplash');
  if (!s || s.dataset.hiding) return;
  s.dataset.hiding = '1';
  s.classList.add('fade-out');
  setTimeout(() => { if (s && s.parentNode) s.parentNode.removeChild(s); }, 360);
}

// ======================= 队友大招监控 UI（内嵌于工具箱） =======================
let allyCurrent = { config: null, status: null };
let allyUiBound = false;
let allyUiBusy = false;
let allyHotkeyCapturing = false;

function allySetSwitch(el, on) {
  if (!el) return;
  el.setAttribute('aria-checked', on ? 'true' : 'false');
  el.classList.toggle('on', !!on);
}
function allyStateInfo(cfg, st) {
  const T = window.__t;
  // V6.0.33：未检测到真实联网时，队友大招整体不可用
  if (!st || st.netOnline !== true) return { dot: 'warn', text: T('net.requiredAlly') };
  if (!cfg || !cfg.enabled) return { dot: 'off', text: T('ally.disabled') };
  if (!st.connected) return { dot: 'warn', text: T('ally.disconnected') };
  if (st.meritBlocked) {
    let reasonText = '今日 3 小时及已购档位已用完，功勋值不足 60，队友大招已暂停；积攒到 60 点功勋值后自动恢复';
    if (st.meritBlockReason === 'machine_tamper' || st.meritBlockReason === 'credential_switch') reasonText = '今日队友大招与截图功能已暂停，次日 0 点自动恢复。';
    else if (st.meritBlockReason === 'low_merit') reasonText = '当前功勋值低于5，不可直接使用3个小时，队友大招已暂停；达到 5 点功勋值后自动恢复';
    else if (st.meritBlockReason === 'auto_redeem_off') reasonText = '今日 3 小时及已购档位已用完，且已关闭「每天自动兑换 3 小时」，队友大招暂停中且不再扣功勋值；需要继续使用请在功勋殿堂重新开启';
    else if (st.meritBlockReason === 'daily_limit') reasonText = '今日 6 小时（每日 3 小时 + 兑换 3 小时）已全部用完，次日 0 点重置';
    else if (st.meritBlockReason === 'sandbox') reasonText = '当前运行环境受限，队友大招与截图功能已暂停；请关闭多余工具后重新启动。';
    return { dot: 'warn', text: reasonText };
  }
  const state = st.state | 0;
  if (state === 7) {
    if (st.paused) return { dot: 'warn', text: T('ally.pausedText') };
    if (!st.show) return { dot: 'warn', text: T('ally.hiddenText') };
    return { dot: 'on', text: T('common.running') };
  }
  const map = { 0: 'ally.noGame', 1: 'ally.denied', 2: 'ally.waitDll', 3: 'ally.unsupported', 4: 'ally.unsupported', 5: 'ally.noWindow', 6: 'ally.waitHeroes' };
  return { dot: state === 0 ? 'off' : 'warn', text: T(map[state] || 'ally.noGame') };
}
function allyRenderBattery(ready, total) {
  const body = $('allyBatteryBody');
  const bat = $('allyBattery');
  if (!body || !bat) return;
  const n = (total >= 5 && total <= 10) ? total : 6;
  const r = Math.min(n, Math.max(0, ready | 0));
  const key = n + ':' + r;
  if (body.dataset.renderKey !== key) {
    body.dataset.renderKey = key;
    let html = '';
    for (let i = 0; i < n; i++) html += '<span class="ally-cell' + (i < r ? ' on' : '') + '"></span>';
    body.innerHTML = html;
  }
  bat.classList.toggle('full', r >= n && n > 0);
  bat.classList.toggle('partial', r > 0 && r < n);
  bat.classList.toggle('empty', r === 0);
  const pct = n > 0 ? Math.round(r * 100 / n) : 0;
  const et = $('allyEnergyText');
  if (et) et.textContent = pct + '%';
}
function renderAllyUlt(r) {
  if (!r || !r.ok) return;
  const cfg = r.config || {};
  const st = r.status || {};
  allyCurrent = { config: cfg, status: st };
  const T = window.__t;
  const online = st.netOnline === true;
  const netChecked = st.netChecked === true;
  const gate = $('allyNetGate');
  if (gate) gate.setAttribute('aria-hidden', (netChecked && !online) ? 'false' : 'true');
  document.body.classList.toggle('net-offline', netChecked && !online);
  const allyTabBtn = document.querySelector('#tabNav .tab-btn[data-tab="allyult"]');
  if (allyTabBtn) allyTabBtn.classList.toggle('net-locked', netChecked && !online);
  const swEl = $('allyEnableSwitch');
  if (swEl) swEl.setAttribute('aria-disabled', online ? 'false' : 'true');
  allySetSwitch($('allyEnableSwitch'), cfg.enabled !== false && online);
  const info = allyStateInfo(cfg, st);
  const dot = $('allyConnDot');
  if (dot) dot.className = 'ally-dot ' + info.dot;
  const ct = $('allyConnText');
  if (ct) ct.textContent = info.text;
  const gt = $('allyGameText');
  if (gt) {
    if (!online) gt.textContent = info.text;
    else if (!cfg.enabled) gt.textContent = '—';
    else if (st.connected && st.state === 7) gt.textContent = T('common.running') + (st.pid ? ' · PID ' + st.pid : '');
    else gt.textContent = info.text;
  }
  const heroes = (online && st.connected) ? (st.heroes | 0) : 0;
  const ready = (online && st.connected) ? (st.ready | 0) : 0;
  const tt = $('allyTeamText');
  if (tt) tt.textContent = (online && cfg.enabled && heroes > 0) ? T('ally.teamCount', { n: heroes }) : '—';
  const ut = $('allyUltText');
  if (ut) ut.textContent = (online && cfg.enabled && heroes > 0) ? T('ally.readyCount', { ready, total: heroes }) : '—';
  allyRenderBattery((online && cfg.enabled) ? ready : 0, heroes);
  if (!online || !cfg.enabled || !st.connected) allyRenderBattery(0, 6);

  // 游戏内面板已可调节透明/缩放/锁定/名字/位置，工具箱只保留显示/隐藏热键设置
  const hkBtn = $('allyHotkeyBtn');
  if (hkBtn && !allyHotkeyCapturing) hkBtn.textContent = cfg.hotkey || 'F8';
  const hkReset = $('allyHotkeyResetBtn');
  const dis = cfg.enabled === false || !online;
  if (hkBtn) hkBtn.disabled = dis;
  if (hkReset) hkReset.disabled = dis;

  // V6.0.19：截图隐藏/反截图勾选项（100功勋值/小时，后端校验；余额不足自动关闭且拒绝强行开启）
  const shotChk = $('allyScreenshotHideCheck');
  const shotState = $('allyScreenshotHideState');
  const shotPref = cfg.screenshotHide === true;
  const shotHard = st.screenshotHideHardLocked === true;
  const shotRemain = Math.max(0, Number(st.screenshotHideRemainMs) || 0);
  const shotBalance = Number(st.screenshotHideBalance) || 0;
  const shotCost = Number(st.screenshotHideBlockCost) || 100;
  const shotCode = st.screenshotHideCode || 'off';
  // V6.0.49：尊享时长卡生效期内截图隐藏不扣功勋值
  const shotPass = st.screenshotHidePassActive === true || shotCode === 'pass';
  const shotBadge = $('allyScreenshotHideBadge');
  if (shotBadge) {
    shotBadge.textContent = shotPass ? '尊享时长卡生效中 · 不扣功勋值' : '100功勋值/小时';
    shotBadge.classList.toggle('is-pass', shotPass);
  }
  if (shotChk) {
    shotChk.checked = shotPref;
    // 保持可点击：未开启队友大招时点击会弹出提示，其余状态由点击处理和后端统一校验
    shotChk.disabled = false;
    shotChk.setAttribute('aria-checked', shotPref ? 'true' : 'false');
  }
  if (shotState) {
    let cls = 'ally-shot-state', txt = '未开启';
    if (!online) { cls += ' warn'; txt = T('net.offlineAllyTitle'); }
    else if (shotPref) {
      if (shotCode === 'insufficient_merit') { cls += ' warn'; txt = '余额不足，已关闭'; }
      else if (shotHard) { cls += ' warn'; txt = '今日已禁用'; }
      else if (shotPass) { cls += ' on'; txt = '已开启 · 尊享卡生效中'; }
      else if (shotRemain > 1000) { cls += ' on'; txt = '已开启 · 剩余 ' + meritFmtMin(shotRemain); }
      else if (shotCode === 'armed') { cls += ' on'; txt = '已开启'; }
      else { cls += ' warn'; txt = '已开启'; }
    } else if (shotHard && cfg.enabled !== false) { cls += ' warn'; txt = '今日已禁用'; }
    shotState.className = cls;
    shotState.textContent = txt;
  }

  // 自动连按 6 次 F1：开关 + 延迟秒数（50–160 整数，默认 50）
  const af1Chk = $('allyAutoF1Check');
  const af1Delay = $('allyAutoF1Delay');
  const af1State = $('allyAutoF1State');
  const af1On = cfg.autoF1 === true;
  const af1Sec = Math.min(160, Math.max(50, parseInt(cfg.autoF1Delay, 10) || 50));
  if (af1Chk) {
    af1Chk.checked = af1On;
    af1Chk.disabled = cfg.enabled === false || !online;
    af1Chk.setAttribute('aria-checked', af1On ? 'true' : 'false');
  }
  if (af1Delay) {
    if (document.activeElement !== af1Delay) af1Delay.value = String(af1Sec);
    af1Delay.disabled = cfg.enabled === false || !online || !af1On;
  }
  if (af1State) {
    let cls = 'ally-shot-state', txt = '未开启';
    if (cfg.enabled === false) txt = '需先开启队友大招';
    else if (!online) { cls += ' warn'; txt = T('net.offlineAllyTitle'); }
    else if (af1On) { cls += ' on'; txt = '已开启 · 第 ' + af1Sec + ' 秒触发'; }
    af1State.className = cls;
    af1State.textContent = txt;
  }
}
// ======================= 功勋值与成就 UI =======================
let meritCurrent = null;
function meritFmtHour(ms) {
  const totalMin = Math.floor((ms || 0) / 60000);
  if (totalMin <= 0) return '0 小时';
  const h = Math.floor(totalMin / 60), m = totalMin % 60;
  if (h <= 0) return m + ' 分钟';
  return h + ' 小时' + (m ? ' ' + m + ' 分钟' : '');
}
function meritFmtBlock(mins) {
  const mm = Number(mins) || 0;
  if (mm > 0 && mm % 60 === 0) return (mm / 60) + ' 小时';
  return mm + ' 分钟';
}
function meritFmtMin(ms) {
  const m = Math.floor((ms || 0) / 60000);
  if (m >= 60) return Math.floor(m / 60) + ' 小时 ' + (m % 60) + ' 分';
  return m + ' 分';
}
function meritFmtSec(ms) {
  const s = Math.max(0, Math.floor((ms || 0) / 1000));
  return s < 60 ? (s + ' 秒') : (Math.floor(s / 60) + ' 分 ' + (s % 60) + ' 秒');
}
function meritFmtPassRemain(ms) {
  const totalMin = Math.ceil((Number(ms) || 0) / 60000);
  if (totalMin <= 0) return '已到期';
  const d = Math.floor(totalMin / 1440), h = Math.floor((totalMin % 1440) / 60), m = totalMin % 60;
  if (d > 0) return d + ' 天 ' + h + ' 小时';
  if (h > 0) return h + ' 小时' + (m ? ' ' + m + ' 分钟' : '');
  return m + ' 分钟';
}
function meritFmtClock(ts) {
  const d = new Date((Number(ts) || 0) + 8 * 3600 * 1000);
  const hh = d.getUTCHours(), mm = d.getUTCMinutes();
  return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
}
function meritIconHtml(icon, cls) {
  if (typeof icon === 'string' && icon.indexOf('assets/') === 0) {
    return '<img class="' + (cls || '') + '" src="' + icon + '" alt="" draggable="false">';
  }
  return '<span class="' + (cls || '') + '">' + (icon || '') + '</span>';
}
let meritSystemThemeBound = false;
let meritThemeMedia = null;
function meritApplyAppearance(m) {
  const root = document.documentElement;
  if (!m) return;
  root.dataset.skin = m.equippedSkin || 'classic';
  let mode = m.themeMode || 'light';
  root.dataset.themeMode = mode;
  let theme = mode;
  if (mode === 'system') {
    theme = (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  }
  root.dataset.theme = theme === 'light' ? 'light' : 'dark';
  // 主题切换 / 跟随系统变化后，自定义文字颜色需要按新主题重新适配对比度
  try { applyCustomColors(); } catch (e) {}
  if (!meritSystemThemeBound && window.matchMedia) {
    meritSystemThemeBound = true;
    try {
      meritThemeMedia = window.matchMedia('(prefers-color-scheme: light)');
      const onSys = () => {
        if (meritCurrent && (meritCurrent.themeMode || 'light') === 'system') meritApplyAppearance(meritCurrent);
      };
      if (meritThemeMedia.addEventListener) meritThemeMedia.addEventListener('change', onSys);
      else if (meritThemeMedia.addListener) meritThemeMedia.addListener(onSys);
    } catch (e) {}
  }
}
function meritLogRowHtml(e, blockMin, blockCost) {
  return '<div class="merit-usage-log-row"><span class="merit-usage-log-time">' + meritFmtClock(e.at) + '</span>' +
    '<span>兑换 ' + meritFmtBlock(e.minutes || blockMin) + '档位</span>' +
    '<b class="merit-usage-log-cost">-' + (e.cost || blockCost) + ' 功勋值</b>' +
    '<span class="merit-usage-log-bal">扣后功勋值 ' + Math.floor((Number(e.balanceAfter) || 0) + 1e-6) + '</span></div>';
}
function meritSpendRowHtml(e) {
  return '<div class="merit-usage-log-row"><span class="merit-usage-log-time">' + meritFmtClock(e.at) + '</span>' +
    '<span>兑换「' + (e.itemName || '商品') + '」</span>' +
    '<b class="merit-usage-log-cost">-' + (e.cost || 0) + ' 功勋值</b>' +
    '<span class="merit-usage-log-bal">扣后功勋值 ' + Math.floor((Number(e.balanceAfter) || 0) + 1e-6) + '</span></div>';
}
let meritHistoryHidden = true;
function renderMeritUsageDetail(m) {
  const grid = $('meritUsageGrid');
  const rule = $('meritUsageRule');
  const logBox = $('meritUsageLog');
  const histBox = $('meritUsageHistory');
  const warnBox = $('meritUsageWarn');
  if (!grid || !rule || !logBox) return;
  const blockMin = m.billingBlockMin || 60;
  const blockMs = m.billingBlockMs || blockMin * 60000;
  const blockCost = m.billingBlockCost || 60;
  const freeCap = m.freeUsageCapMs || 180 * 60000;
  const paidCap = m.paidUsageCapMs || 180 * 60000;
  const freeUsed = Math.max(0, m.todayFreeUsedMs || 0);
  const freeRemain = Math.max(0, m.todayFreeRemainMs != null ? m.todayFreeRemainMs : freeCap - freeUsed);
  const paidUsed = Math.max(0, m.todayPaidUsedMs || 0);
  const paidRemain = Math.max(0, m.todayPaidRemainMs != null ? m.todayPaidRemainMs : paidCap - paidUsed);
  const charged = Math.max(0, Number(m.todayUsageCharged) || 0);
  const prepaidBlocks = Math.max(0, Number(m.todayPrepaidBlocks) || 0);
  const coveredRemain = Math.max(0, Number(m.paidCoveredRemainMs) || 0);
  const balance = Math.max(0, Number(m.balance) || 0);
  const todayRemain = Math.max(0, Number(m.todayRemainMs != null ? m.todayRemainMs : (m.dailyUsageCapMs || 360 * 60000) - (m.todayUsageMs || 0)));
  const autoOn = m.autoRedeemAlly !== false;
  const passActive = !!m.passActive;
  const passLabel = m.passName || '尊享时长卡';
  const balanceBlocks = Math.floor((balance + 1e-6) / blockCost);
  const balanceCanBuyMs = autoOn ? Math.min(balanceBlocks * blockMs, Math.max(0, paidRemain - coveredRemain)) : 0;
  // 功勋值不足提醒（按需求统一使用“功勋值不足 / 可用功勋值”措辞）
  const lowMeritFree = m.lowMeritFreeThreshold || 5;
  const lowMeritBlocked = balance + 1e-6 < lowMeritFree;
  if (warnBox) {
    const warns = [];
    if (m.netOnline === false || m.blockReason === 'offline') warns.push('⚠ 未检测到网络');
    if (m.machineTamperLocked || m.credentialSwitchLocked) warns.push('⚠ 今日队友大招与截图功能已暂停，次日 0 点自动恢复。');
    if (m.sandboxBlocked) warns.push('⚠ 当前运行环境受限，队友大招与截图功能已暂停；请关闭多余工具后重新启动。');
    if (m.clockTamper) warns.push('⚠ 系统时间发生变化，今日额度保持不变。');
    if (!passActive && lowMeritBlocked && freeRemain > 1) {
      warns.push('⚠ 当前功勋值低于5，不可直接使用3个小时（当前可用功勋值 ' + Math.floor(balance + 1e-6) + '）：保持工具箱运行且不使用队友大招可积攒功勋值，达到 ' + lowMeritFree + ' 点后自动恢复，也可在兑换中心输入功勋码补充。');
    } else if (!passActive && autoOn && balance + 1e-6 < blockCost) {
      warns.push('⚠ 功勋值不足 ' + blockCost + '（当前可用功勋值 ' + Math.floor(balance + 1e-6) + '）：每日 3 小时用完后将无法自动兑换额外 3 小时，队友大招会暂停；可完成每日挑战积攒功勋值，或在兑换中心输入功勋码补充。');
    }
    const warnHtml = warns.length ? warns.map((w) => '<div class="merit-usage-warn-line">' + w + '</div>').join('') : '';
    if (warnBox.dataset.sig !== warnHtml) {
      warnBox.dataset.sig = warnHtml;
      warnBox.innerHTML = warnHtml;
      warnBox.style.display = warns.length ? '' : 'none';
    }
  }
  const freePlayable = (lowMeritBlocked && freeRemain > 1) ? 0 : freeRemain;
  const playableRemain = Math.min(todayRemain, freePlayable + coveredRemain + balanceCanBuyMs);
  const balanceBuyHours = Math.round(balanceCanBuyMs / 3600000);
  const tiles = passActive ? [
    { k: '尊享卡剩余时间', v: meritFmtPassRemain(m.passRemainMs), s: '' },
  ] : [
    { k: '可用时长', v: '已用 ' + meritFmtHour(freeUsed) + ' / 3 小时', s: (lowMeritBlocked && freeRemain > 1) ? '当前功勋值低于5，不可直接使用3个小时' : ('剩余 ' + meritFmtHour(freeRemain) + '（不扣功勋值）') },
    { k: '兑换时长', v: '已用 ' + meritFmtHour(paidUsed) + ' / 3 小时', s: '已扣 ' + charged + ' 功勋值 · 已购 ' + prepaidBlocks + ' 档（每档 ' + meritFmtBlock(blockMin) + '）' },
    { k: '今日剩余可用', v: meritFmtHour(playableRemain), s: meritFmtHour(freePlayable) + ' + 可以用功勋值兑换' + balanceBuyHours + '个小时' },
  ];
  const gridSig = JSON.stringify(tiles);
  if (grid.dataset.sig !== gridSig) {
    grid.dataset.sig = gridSig;
    grid.innerHTML = tiles.map((t) => '<div class="merit-usage-tile"><span class="merit-usage-k">' + t.k + '</span><b class="merit-usage-v">' + t.v + '</b>' + (t.s ? '<small class="merit-usage-s">' + t.s + '</small>' : '') + '</div>').join('');
  }
  grid.classList.toggle('is-pass-single', passActive);
  const log = Array.isArray(m.todayUsageLog) ? m.todayUsageLog : [];
  const shown = log.slice(0, 6);
  const logHtml = shown.map((e) => meritLogRowHtml(e, blockMin, blockCost)).join('');
  const blockLabel = meritFmtBlock(blockMin);
  const shotRule = '「截图」为独立功能：100功勋值/小时，按 1 小时整点预付（不足 1 小时按 1 小时计），只在队友大招实际显示时消耗；尊享时长卡有效期内不扣功勋值，原有的已预付剩余时长继续保留；非尊享卡期间可用功勋值不足 100 自动关闭，已预付的剩余时长保留。开启后，队友大招面板与魔兽工具箱火速版窗口在截图、录屏、直播中均不可见。';
  const passRule = '尊享时长卡（按连续时间计算）：天卡 = 连续 24 小时，周卡 = 连续 168 小时（7 天），月卡 = 连续 720 小时（30 天），用绑定尊享印记的功勋码兑换；兑换后立即开始倒计时（不使用也照常计时，有效期内再次兑换会从当前到期时间顺延）；有效期内使用队友大招与「截图隐藏」均不扣功勋值、不限时长，到期后自动恢复普通规则。';
  const ruleText = passActive
    ? '尊享卡剩余时间：' + meritFmtPassRemain(m.passRemainMs) + '。'
    : '普通规则：每天 3 个小时，不扣功勋值；超出后按 ' + blockLabel + '一档预扣 ' + blockCost +
      ' 功勋值（不足 ' + blockLabel + '按 ' + blockLabel + '计，只要超出就算下一档：1 小时 1 秒=2 小时扣 120 功勋值，2 小时 1 秒=3 小时扣 180 功勋值，以此类推，当天合计最多 6 小时）。' + passRule + shotRule;
  const tzEl = document.querySelector('.merit-usage-tz');
  if (tzEl) {
    tzEl.textContent = passActive ? '' : '每天都会重置，未生效就重启本软件';
    tzEl.style.display = passActive ? 'none' : '';
  }
  const ruleSig = ruleText;
  if (rule.dataset.sig !== ruleSig) {
    rule.dataset.sig = ruleSig;
    rule.innerHTML = ruleText;
  }
  const logHtmlFinal = log.length
    ? '<div class="merit-usage-log-title">今日扣费记录（今日共扣 ' + charged + ' 功勋值，' + log.length + ' 笔）</div>' + logHtml +
      (log.length > shown.length ? '<div class="merit-usage-log-more">仅显示最近 ' + shown.length + ' 笔，完整记录见下方最近 30 天历史</div>' : '')
    : '';
  if (logBox.dataset.sig !== logHtmlFinal) {
    logBox.dataset.sig = logHtmlFinal;
    logBox.innerHTML = logHtmlFinal;
  }
  logBox.style.display = log.length ? '' : 'none';
  // 最近 30 天历史记录（按北京时间日期归档，最多保留 30 天；今日记录实时显示，兑换中心消费也计入）
  if (histBox) {
    const todayKey = m.todayKey || '';
    const historyDaysLimit = m.historyDays || 30;
    const todayLogs = Array.isArray(m.todayUsageLog) ? m.todayUsageLog : [];
    const todaySpends = Array.isArray(m.todayShopLog) ? m.todayShopLog : [];
    const todayLive = {
      date: todayKey,
      isToday: true,
      usageMs: Math.max(0, Number(m.todayUsageMs) || 0),
      freeUsedMs: m.todayFreeUsedMs != null ? Math.max(0, Number(m.todayFreeUsedMs) || 0) : Math.min(Math.max(0, Number(m.todayUsageMs) || 0), 180 * 60000),
      paidUsedMs: m.todayPaidUsedMs != null ? Math.max(0, Number(m.todayPaidUsedMs) || 0) : Math.max(0, (Number(m.todayUsageMs) || 0) - 180 * 60000),
      charged: Math.max(0, Number(m.todayUsageCharged) || 0),
      logs: todayLogs,
      spends: todaySpends,
    };
    const hasTodayRecord = !!todayKey && (todayLive.usageMs > 0 || todayLive.charged > 0 || todayLogs.length > 0 || todaySpends.length > 0);
    const days = (hasTodayRecord ? [todayLive] : []).concat(
      (Array.isArray(m.usageHistory) ? m.usageHistory : [])
        .filter((d) => d && d.date && d.date !== todayKey)
        .map((d) => ({ ...d, isToday: false, logs: Array.isArray(d.logs) ? d.logs : [], spends: Array.isArray(d.spends) ? d.spends : [] }))
    ).slice(0, historyDaysLimit);
    const histToggleLabel = meritHistoryHidden ? window.__t('merit.historyShow') : window.__t('merit.historyHide');
    const histHead = (title) => '<div class="merit-history-head"><div class="merit-usage-log-title">' + title + '</div>' +
      '<button type="button" class="btn-mini merit-history-toggle" id="meritHistoryToggleBtn" aria-expanded="' + (meritHistoryHidden ? 'false' : 'true') + '">' + histToggleLabel + '</button></div>';
    const histBodyOpen = '<div class="merit-history-body" id="meritHistoryBody"' + (meritHistoryHidden ? ' style="display:none"' : '') + '>';
    let histHtml;
    if (!days.length) {
      histHtml = histHead('最近 ' + historyDaysLimit + ' 天消耗历史') +
        histBodyOpen + '<div class="merit-usage-log-empty">最近 ' + historyDaysLimit + ' 天暂无消耗记录（每天的使用与兑换记录最多保留 30 天）</div></div>';
    } else {
      histHtml = histHead('最近 ' + historyDaysLimit + ' 天消耗历史（共 ' + days.length + ' 天有记录 · 最多保留 30 天）') +
        histBodyOpen + '<div class="merit-history-list">' + days.map((d) => {
          const logs = Array.isArray(d.logs) ? d.logs : [];
          const spends = Array.isArray(d.spends) ? d.spends : [];
          const spendTotal = spends.reduce((sum, e) => sum + (Number(e.cost) || 0), 0);
          const totalCost = Math.round(((Number(d.charged) || 0) + spendTotal) * 1000) / 1000;
          const mainParts = [];
          if ((Number(d.usageMs) || 0) > 0 || logs.length) {
            mainParts.push('用时 ' + meritFmtHour(d.usageMs) + '（每日 ' + meritFmtHour(d.freeUsedMs) + ' / 兑换 ' + meritFmtHour(d.paidUsedMs) + '）');
          }
          if (spends.length) {
            if (spends.length === 1) mainParts.push('兑换「' + (spends[0].itemName || '商品') + '」');
            else {
              const names = spends.slice(0, 2).map((e) => '「' + (e.itemName || '商品') + '」').join('、');
              mainParts.push('兑换 ' + spends.length + ' 件（' + names + (spends.length > 2 ? ' 等' : '') + '）');
            }
          }
          const dateLabel = d.date + (d.isToday ? '（今天）' : '');
          const summary = '<span class="merit-history-date">' + dateLabel + '</span>' +
            '<span class="merit-history-main">' + mainParts.join(' · ') + '</span>' +
            '<b class="merit-history-cost">-' + totalCost + ' 功勋值</b>';
          const details = [
            ...logs.map((e) => ({ type: 'usage', e })),
            ...spends.map((e) => ({ type: 'spend', e })),
          ].sort((a, b) => (Number(b.e.at) || 0) - (Number(a.e.at) || 0));
          if (!details.length) return '<div class="merit-history-row">' + summary + '</div>';
          return '<details class="merit-history-day"' + (d.isToday && spends.length ? ' open' : '') + '><summary class="merit-history-row">' + summary + '<span class="merit-history-arrow">▾</span></summary>' +
            '<div class="merit-history-logs">' + details.map((x) => x.type === 'usage' ? meritLogRowHtml(x.e, blockMin, blockCost) : meritSpendRowHtml(x.e)).join('') + '</div></details>';
        }).join('') + '</div></div>';
    }
    if (histBox.dataset.sig !== histHtml) {
      histBox.dataset.sig = histHtml;
      histBox.innerHTML = histHtml;
    }
  }
}
// V6.0.23：功勋数据导出/导入按钮按累计活跃年限解锁；未解锁统一显示 ********，不暴露功能与真实门槛
function renderMeritCredentialButtons(m) {
  const exp = $('meritExportBtn');
  const imp = $('meritImportBtn');
  const activeDays = Math.max(0, Number(m && m.activeDays) || 0);
  const unlockDays = Math.max(1, Number(m && m.credentialUnlockDays) || 1095);
  const unlocked = !!(m && (m.credentialUnlocked != null ? m.credentialUnlocked : activeDays >= unlockDays));
  if (exp) {
    exp.textContent = unlocked ? '📜 导出功勋数据' : '********';
    exp.disabled = !unlocked;
    exp.title = unlocked ? '导出 .tgym 功勋数据备份' : '';
    exp.classList.toggle('credential-masked', !unlocked);
    exp.setAttribute('aria-label', unlocked ? '导出功勋数据' : '********');
  }
  if (imp) {
    imp.textContent = unlocked ? '📥 导入功勋数据' : '********';
    imp.disabled = !unlocked;
    imp.title = unlocked ? '导入 .tgym 功勋数据' : '';
    imp.classList.toggle('credential-masked', !unlocked);
    imp.setAttribute('aria-label', unlocked ? '导入功勋数据' : '********');
  }
}
function renderMerit(m) {
  if (!m || !m.ok) return;
  meritCurrent = m;
  meritApplyAppearance(m);
  renderMeritCredentialButtons(m);
  const lv = m.level || {};
  const el = (id) => $(id);
  if (el('meritLevel')) el('meritLevel').textContent = 'Lv.' + (lv.level || 1) + ' ' + (lv.title || '');
  const eqTitle = (Array.isArray(m.titles) ? m.titles : []).find((t) => t.equipped) || null;
  if (el('meritTitleBadge')) {
    if (eqTitle) { el('meritTitleBadge').style.display = ''; el('meritTitleBadge').textContent = eqTitle.icon + ' ' + eqTitle.name; }
    else { el('meritTitleBadge').style.display = 'none'; el('meritTitleBadge').textContent = ''; }
  }
  if (el('meritBonus')) {
    const bd = m.bonusBreakdown || {};
    const maxBonus = bd.maxBonus || m.maxBonusPercent || 300;
    el('meritBonus').textContent = '功勋加成 +' + (m.bonusPercent || 0) + '%' +
      (m.bonusPercent >= maxBonus ? '（已封顶）' : '');
    el('meritBonus').title = (bd.achievementOverridesLevel
      ? '年限成就加成 +' + (bd.achievementBonus || 0) + '%（覆盖等级加成 +' + (bd.levelBonus || 0) + '%，不叠加）'
      : '等级加成 +' + (bd.levelBonus || 0) + '%' + (bd.achievementBonus ? ' · 年限成就加成 +' + bd.achievementBonus + '%' : ' · 暂未解锁年限成就')) +
      ' · 最高封顶 +' + maxBonus + '%';
  }
  if (el('meritLevelNext')) {
    if (lv.nextAt != null) el('meritLevelNext').textContent = '等级进度 ' + Math.floor((lv.points || 0) + 1e-6) + ' / ' + lv.nextAt + ' 功勋（下一等级 ' + lv.nextTitle + ' +' + lv.nextBonus + '%）';
    else el('meritLevelNext').textContent = '已达到最高等级「' + (lv.title || '') + '」';
  }
  if (el('meritLevelBar')) el('meritLevelBar').style.width = ((lv.progress || 0) * 100).toFixed(1) + '%';
  if (el('meritActiveDays')) el('meritActiveDays').textContent = '累计活跃 ' + (m.activeDays || 0) + ' 天 · 连续 ' + (m.streakDays || 0) + ' 天';
  if (el('meritBalance')) el('meritBalance').textContent = String(Math.floor((m.balance || 0) + 1e-6));
  if (el('meritTodayEarned')) el('meritTodayEarned').textContent = Math.floor((m.todayEarned || 0) + 1e-6) + ' / ' + (m.dailyEarnCap || 180);
  if (el('meritTodayUsage')) {
    if (m.passActive) {
      el('meritTodayUsage').textContent = '剩余 ' + meritFmtPassRemain(m.passRemainMs);
      el('meritTodayUsage').title = '尊享卡剩余时间：' + meritFmtPassRemain(m.passRemainMs);
    } else {
      el('meritTodayUsage').textContent = meritFmtHour(m.todayUsageMs) + ' / ' + meritFmtHour(m.dailyUsageCapMs);
      const freeUsed = m.todayFreeUsedMs != null ? m.todayFreeUsedMs : Math.min(m.todayUsageMs || 0, 180 * 60000);
      const paidUsed = m.todayPaidUsedMs != null ? m.todayPaidUsedMs : Math.max(0, (m.todayUsageMs || 0) - 180 * 60000);
      el('meritTodayUsage').title = '每天 3 小时（每天都会重置，未生效就重启本软件，不累计）\n今日已用：' + meritFmtHour(freeUsed) +
        ' / 3 小时\n今日功勋兑换已用：' + meritFmtHour(paidUsed) + ' / 3 小时\n今日已扣功勋：' + Math.floor((m.todayUsageCharged || 0) + 1e-6) +
        '（按 1 小时一档，不足 1 小时按 1 小时计，只要超出就算下一档）\n全天合计上限：6 小时';
    }
  }
  renderMeritUsageDetail(m);
  // 每天 3 小时 + 每日时长用完后按 1 小时一档自动兑换额外 3 小时
  // V6.0.50：尊享时长卡生效时自动关闭每天自动兑换 3 小时，并禁用开关，避免再出现无意义的 3+3 小时说明
  const passActive = !!m.passActive;
  const autoOnRaw = m.autoRedeemAlly !== false;
  const autoOn = passActive ? false : autoOnRaw;
  const freeCapMs = m.freeUsageCapMs != null ? m.freeUsageCapMs : 180 * 60000;
  const paidCapMs = m.paidUsageCapMs != null ? m.paidUsageCapMs : 180 * 60000;
  const freeUsedMs = m.todayFreeUsedMs != null ? m.todayFreeUsedMs : Math.min(m.todayUsageMs || 0, freeCapMs);
  const paidUsedMs = m.todayPaidUsedMs != null ? m.todayPaidUsedMs : Math.max(0, (m.todayUsageMs || 0) - freeCapMs);
  const blockCost = m.billingBlockCost || 60;
  const autoToggle = el('meritAutoRedeemToggle');
  if (autoToggle) {
    autoToggle.disabled = passActive;
    autoToggle.setAttribute('aria-checked', autoOn ? 'true' : 'false');
    autoToggle.classList.toggle('on', autoOn);
    autoToggle.title = passActive
      ? '尊享时长卡生效中，每天自动兑换 3 小时已自动关闭'
      : (autoOn ? '点击关闭额外 3 小时自动兑换' : '点击开启额外 3 小时自动兑换');
  }
  if (el('meritAutoRedeemLabel')) el('meritAutoRedeemLabel').textContent = passActive ? '已自动关闭' : (autoOn ? '已开启' : '已关闭');
  if (el('meritAutoRedeemDesc')) {
    el('meritAutoRedeemDesc').textContent = passActive
      ? '尊享时长卡生效中，每天自动兑换 3 小时已自动关闭，到期后可自行重新开启。'
      : (autoOn
        ? '每日 3 小时用完后，开启本开关会按每 1 小时 ' + blockCost + ' 功勋值预扣兑换额外最多 3 小时（不足 1 小时按 1 小时计，只要超出就算下一档：1 小时 1 秒扣 120、2 小时 1 秒扣 180）；今日已用 ' + meritFmtHour(freeUsedMs) + '，兑换已用 ' + meritFmtHour(paidUsedMs) + '。不需要可关闭，关闭后不再扣功勋值。'
        : '已关闭：每天仍可直接使用 3 小时；每日时长和已预扣档位用完后不会扣除功勋值，队友大招将暂停。需要继续使用时点击右侧开关重新开启，按每 1 小时 ' + blockCost + ' 功勋值兑换额外最多 3 小时（全天合计最多 6 小时）。');
  }
  const autoBox = el('meritAutoRedeemBox');
  if (autoBox) {
    autoBox.classList.toggle('is-off', !autoOn);
    autoBox.classList.toggle('is-pass', passActive);
  }
  const tasks = Array.isArray(m.tasks) ? m.tasks : [];
  const tasksDone = tasks.filter((t) => t.done).length;
  if (el('meritTaskProgress')) el('meritTaskProgress').textContent = tasksDone + ' / ' + tasks.length + ' · ' + (m.perfectDays || 0) + ' 天';
  if (el('meritTaskSummary')) el('meritTaskSummary').textContent = '今日已完成 ' + tasksDone + ' / ' + tasks.length + (tasksDone >= tasks.length && tasks.length ? ' · 今日大满贯' : '');
  const pct = m.passActive ? 100 : (m.dailyUsageCapMs > 0 ? Math.min(100, (m.todayUsageMs || 0) * 100 / m.dailyUsageCapMs) : 0);
  const bar = el('meritUsageBar');
  if (bar) bar.style.width = pct.toFixed(1) + '%';
  const prog = bar ? bar.parentElement : null;
  if (prog) prog.classList.toggle('full', pct >= 99.9);
  const st = el('meritStatusText');
  if (st) {
    const hardWarn = !!(m.machineTamperLocked || m.credentialSwitchLocked || m.sandboxBlocked ||
      m.netOffline === true || m.netOnline === false || m.blockReason === 'offline' ||
      m.blockReason === 'machine_tamper' || m.blockReason === 'credential_switch' || m.blockReason === 'sandbox');
    const blockWarn = !!m.blockReason && ['low_merit', 'auto_redeem_off', 'daily_limit', 'no_merit'].indexOf(m.blockReason) >= 0;
    const showWarn = hardWarn || blockWarn;
    st.style.display = showWarn ? '' : 'none';
    st.classList.toggle('warn', showWarn);
    if (!showWarn) {
      st.textContent = ''; // 正常状态不展示长规则文字，界面更紧凑；仅异常/受限时提示
    } else if (m.blockReason === 'offline' || m.netOffline || m.netOnline === false) {
      st.textContent = '未检测到网络';
    } else if (m.blockReason === 'machine_tamper' || m.machineTamperLocked || m.blockReason === 'credential_switch' || m.credentialSwitchLocked) {
      st.textContent = '今日队友大招与截图功能已暂停，次日 0 点自动恢复；今日 6 小时上限保持不变。';
    } else if (m.blockReason === 'sandbox' || m.sandboxBlocked) {
      st.textContent = '当前运行环境受限，队友大招与截图功能已暂停；请关闭多余工具并只保留一份工具箱后重试。';
    } else if (m.blockReason === 'low_merit') {
      st.textContent = '当前功勋值低于5，不可直接使用3个小时：队友大招已暂停。保持工具箱运行且不使用队友大招可积攒功勋值（当前加成 +' + m.bonusPercent + '%），达到 ' + (m.lowMeritFreeThreshold || 5) + ' 点后自动恢复，也可在兑换中心输入功勋码补充。';
    } else if (m.blockReason === 'auto_redeem_off') {
      st.textContent = '今日 3 小时及已预扣档位已用完，且已关闭「每天自动兑换 3 小时」：队友大招已暂停，不会扣除任何功勋值；运行工具箱仍可正常积攒功勋值。想继续使用时，点击上方开关重新开启「自动兑换」即可。';
    } else if (m.blockReason === 'daily_limit') {
      st.textContent = '今日 6 小时上限（每日 3 小时 + 功勋兑换 3 小时）已全部用完，队友大招当天不可再使用；次日 0 点自动重置，期间运行工具箱仍可积攒功勋值。';
    } else if (m.blockReason === 'no_merit') {
      st.textContent = '今日 3 小时及已预扣档位已用完，且功勋值不足 ' + blockCost + '（无法兑换下一档 1 小时）：队友大招已暂停。保持工具箱运行且不使用队友大招可积攒功勋值（当前加成 +' + m.bonusPercent + '%），积攒到 ' + blockCost + ' 点后自动恢复，也可在兑换中心输入功勋码补充。';
    }
  }
  // 每日挑战列表
  const list = el('meritTaskList');
  if (list) {
    const sig = tasks.map((t) => t.id + ':' + (t.done ? 1 : 0) + ':' + Math.floor((t.progressMs || 0) / 1000)).join(',');
    if (list.dataset.sig !== sig) {
      list.dataset.sig = sig;
      list.innerHTML = tasks.map((t) => {
        const p = Math.max(0, Math.min(1, t.progress || 0));
        const status = t.done ? '已完成' : ('进度 ' + meritFmtSec(t.progressMs) + ' / ' + Math.round(t.targetMs / 1000) + ' 秒');
        return '<div class="merit-task' + (t.done ? ' done' : '') + '">' +
          '<span class="merit-task-icon">' + t.icon + '</span>' +
          '<div class="merit-task-body">' +
          '<div class="merit-task-top"><b>' + t.name + '</b><span class="merit-task-reward">+' + t.reward + ' 功勋</span></div>' +
          '<div class="merit-task-desc">' + t.desc + '</div>' +
          '<div class="merit-task-bar"><i style="width:' + (p * 100).toFixed(1) + '%"></i></div>' +
          '<div class="merit-task-meta"><span>' + status + '</span><span>' + (t.done ? '✓ 已完成' : '') + '</span></div>' +
          '</div></div>';
      }).join('');
    }
  }
  // 年限成就勋章
  const ach = Array.isArray(m.achievements) ? m.achievements : [];
  const unlocked = ach.filter((a) => a.unlocked).length;
  const sum = el('meritAchSummary');
  if (sum) sum.textContent = '已获得 ' + unlocked + ' / ' + ach.length + ' 枚';
  const grid = el('meritMedalGrid');
  if (grid) {
    const sig = ach.map((a) => a.id + ':' + (a.unlocked ? 1 : 0) + ':' + (a.activeDays || 0) + ':' + Math.floor((a.progress || 0) * 100)).join(',');
    if (grid.dataset.sig !== sig) {
      grid.dataset.sig = sig;
      grid.innerHTML = ach.map((a) => {
        const p = Math.max(0, Math.min(1, a.progress || 0));
        return '<div class="merit-medal' + (a.unlocked ? ' on' : '') + '" data-medal-kind="ach" data-medal-id="' + a.id + '" tabindex="0" role="button" aria-label="' + a.name + '，' + a.period + '，点击预览获得样式" title="' + a.desc + '">' +
          '<div class="merit-medal-art"><img src="' + a.image + '" alt="" draggable="false"><span class="merit-medal-tier">' + a.tier + '</span></div>' +
          '<div class="merit-medal-name">' + a.name + '</div>' +
          '<div class="merit-medal-years">' + a.period + ' · 功勋加成 +' + a.cumulativeBonus + '%</div>' +
          '<div class="merit-medal-desc">' + a.desc + '</div>' +
          '<div class="merit-medal-bar"><i style="width:' + (p * 100).toFixed(1) + '%"></i></div>' +
          '<div class="merit-medal-progress">' + (a.unlocked ? '★ 已达成' : ('活跃 ' + (a.activeDays || 0) + ' / ' + a.days + ' 天 · 还差 ' + a.remainDays + ' 天')) + '</div>' +
          '</div>';
      }).join('');
    }
  }
  // 挑战勋章墙
  const wall = el('meritTaskMedalWall');
  if (wall) {
    const tm = (Array.isArray(m.medals) ? m.medals : []).filter((x) => x.kind === 'task');
    const sig = tm.map((x) => x.id + ':' + (x.unlocked ? 1 : 0)).join(',');
    if (wall.dataset.sig !== sig) {
      wall.dataset.sig = sig;
      wall.innerHTML = tm.map((x) => '<div class="merit-tmedal' + (x.unlocked ? ' on' : '') + '" data-medal-kind="task" data-medal-id="' + x.id + '" tabindex="0" role="button" title="' + x.desc + '">' +
        meritIconHtml(x.icon, 'merit-tmedal-icon') +
        '<span class="merit-tmedal-body"><b>' + x.name + '</b><small>' + x.tier + ' · ' + x.desc + '</small></span></div>').join('');
    }
  }
  // 荣耀奖牌（兑换中心获得）
  const shopWall = el('meritShopMedalWall');
  if (shopWall) {
    const sm = Array.isArray(m.shopMedals) ? m.shopMedals : [];
    const sig = sm.map((x) => x.id + ':' + (x.owned ? 1 : 0)).join(',');
    if (shopWall.dataset.sig !== sig) {
      shopWall.dataset.sig = sig;
      shopWall.innerHTML = sm.map((x) => '<div class="merit-shopmedal' + (x.owned ? ' on' : '') + '" data-medal-kind="shop" data-medal-id="' + x.id + '" tabindex="0" role="button" title="' + x.desc + '">' +
        '<div class="merit-shopmedal-art"><img src="' + x.image + '" alt="" draggable="false"></div>' +
        '<div class="merit-shopmedal-name">' + x.name + '</div>' +
        '<div class="merit-shopmedal-meta">' + x.tier + ' · ' + (x.owned ? '★ 已拥有' : x.price + ' 功勋') + '</div></div>').join('');
    }
  }
  // 规则说明（V6.0.50：尊享卡生效时精简队友大招规则，不再堆叠 3 小时 + 3 小时说明）
  const ruleBox = el('meritAchList');
  const passRuleBrief = '尊享时长卡（按连续时间计算）：天卡 = 连续 24 小时，周卡 = 连续 168 小时（7 天），月卡 = 连续 720 小时（30 天），用绑定尊享印记的功勋码兑换；兑换后立即开始倒计时（不使用也照常计时，有效期内再次兑换从当前到期时间顺延）；有效期内使用队友大招与「截图隐藏」均不扣功勋值、不限时长，到期后自动恢复普通规则。';
  const allyTimeRuleDesc = passActive
    ? passRuleBrief
    : '每天 3 个小时，不扣功勋值（每天都会重置，未生效就重启本软件，不累计、不预支）；超出后开启「每天自动兑换 3 小时」按 1 小时一档预扣 60 功勋值兑换额外最多 3 小时（不足 1 小时按 1 小时计，只要超出就算下一档：1 小时 1 秒=2 小时扣 120 功勋值，2 小时 1 秒=3 小时扣 180 功勋值），全天合计上限 6 小时（360 分钟），用完当天不可再用。当前功勋值低于 5 时不可直接使用3个小时（达到 5 点自动恢复）；关闭自动兑换后不再自动兑换新档位，已预扣的剩余时长仍可用完；功勋值不足 60 时无法开始下一档，积攒到 60 点后自动恢复；队友大招显示期间不再同时获得运行功勋。每天最多获得 180 功勋值（每日任务奖励也计入，次日 0 点重置）；每天的使用与消耗记录最多保留最近 30 天。' + passRuleBrief;
  const ruleSig = passActive ? 'pass' : 'normal';
  if (ruleBox && ruleBox.dataset.ruleSig !== ruleSig) {
    ruleBox.dataset.ruleSig = ruleSig;
    ruleBox.innerHTML =
      '<div class="merit-ach on"><div class="merit-ach-body"><span class="merit-ach-name">功勋获取</span><span class="merit-ach-desc">运行工具箱且未使用队友大招时每分钟 +1 功勋值（乘以当前功勋加成）；完成每日挑战额外获得功勋；每日最多获得 180 功勋值。</span></div></div>' +
      '<div class="merit-ach' + (passActive ? ' on' : '') + '"><div class="merit-ach-body"><span class="merit-ach-name">队友大招时长</span><span class="merit-ach-desc">' + allyTimeRuleDesc + '</span></div></div>' +
      '<div class="merit-ach on"><div class="merit-ach-body"><span class="merit-ach-name">年限成就（累计活跃天数）</span><span class="merit-ach-desc">1 个月 = 30 天、6 个月 = 180 天、1 年 = 365 天：初次显威（1 个月）+50%、持之以恒（6 个月）+70%、干就完了（1 年）+90%、越来越好（5 年）+160%、运筹帷幄（6 年）+200%、知行合一（8 年）+300%。解锁年限成就后，功勋加成取「已解锁最高年限成就加成」与「等级加成」中的最高值，年限成就覆盖等级加成、绝不叠加（例如等级 +4% 与初次显威 +50% 只生效 +50%），最高 +300%。</span></div></div>' +
      '<div class="merit-ach"><div class="merit-ach-body"><span class="merit-ach-name">兑换中心与功勋码</span><span class="merit-ach-desc">功勋值可兑换 10 款外观（普通/史诗/传说/至尊）、专属称号与荣耀奖牌；投稿搞笑镜头、高光时刻、神级操作、其他精彩，采纳后统一发放 300 功勋值功勋码，兑换后直接到账。每张功勋码只绑定一台电脑的尊享印记并只能兑换一次；兑换页可直接展示尊享印记二维码，扫码即可获得正确印记；也可兑换尊享时长卡（天卡 1 天 / 周卡 7 天 / 月卡 30 天），兑换后立即计时。</span><span class="merit-ach-secret-actions" id="meritSecretActions"></span></div></div>' +
      '<div class="merit-ach on"><div class="merit-ach-body"><span class="merit-ach-name">等级与功勋加成</span><span class="merit-ach-desc">等级 Lv.2～Lv.10 额外 +2%～+20%，但解锁年限成就后以年限成就加成为准（不叠加），最高封顶 +300%。</span></div></div>';
    // V6.0.41：队友大招页按钮栏不再显示两个隐藏按钮，运行时移入规则说明卡片底部
    const secretSlot = el('meritSecretActions');
    if (secretSlot) {
      const expBtn = el('meritExportBtn');
      const impBtn = el('meritImportBtn');
      if (expBtn) secretSlot.appendChild(expBtn);
      if (impBtn) secretSlot.appendChild(impBtn);
    }
  }
  // 兑换中心（即使弹窗未打开也同步数据，打开即最新）
  renderMeritShop(m);
}

// ---------- 兑换中心弹窗 ----------
let meritQrRenderedId = '';
function renderMeritQr(mid) {
  const canvas = $('meritQrCanvas');
  if (!canvas) return;
  const id = String(mid || '').trim();
  if (!id || id === '—') {
    meritQrRenderedId = '';
    try { const ctx = canvas.getContext('2d'); if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height); } catch (e) {}
    return;
  }
  if (id === meritQrRenderedId) return;
  try {
    const qr = qrcode(0, 'M');
    qr.addData(id, 'Byte');
    qr.make();
    const count = qr.getModuleCount();
    const quiet = 4;
    const total = count + quiet * 2;
    const scale = Math.max(2, Math.floor(148 / total));
    const size = total * scale;
    canvas.width = size;
    canvas.height = size;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#000000';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
    meritQrRenderedId = id;
  } catch (e) {
    meritQrRenderedId = '';
  }
}
function renderMeritShop(m) {
  if (!m || !m.ok) return;
  const el = (id) => $(id);
  const balance = Math.floor((m.balance || 0) + 1e-6);
  if (el('shopBalance')) el('shopBalance').textContent = String(balance);
  if (el('meritRedeemedCount')) el('meritRedeemedCount').textContent = String(m.redeemedCount || 0);
  if (el('meritMachineId')) el('meritMachineId').textContent = m.machineId || '—';
  renderMeritQr(m.machineId);
  // V6.0.48：尊享时长卡状态（每次刷新都更新时间，打开弹窗即最新）
  {
    const passBox = el('meritPassBox');
    const passState = el('meritPassState');
    if (passBox) passBox.classList.toggle('is-active', !!m.passActive);
    if (passState) {
      passState.textContent = m.passActive
        ? ((m.passName || '尊享时长卡') + '生效中 · 剩余 ' + meritFmtPassRemain(m.passRemainMs))
        : (m.passExpiresAt > 0 ? '已到期（' + (m.passName || '尊享时长卡') + '）' : '未开通');
      passState.title = m.passActive ? ('到期时间：' + meritFmtClock(m.passExpiresAt)) : '用绑定尊享印记的功勋码兑换天卡 / 周卡 / 月卡';
    }
  }
  // 兑换中心内容未变化时不重建 DOM：避免每 2 秒刷新时打断点击（按下的瞬间按钮被替换会丢 click）
  // V6.0.23：签名不再包含精确余额，只记录“是否买得起”的布尔值，避免运行中功勋自然增长导致卡片被反复重建
  const skins = Array.isArray(m.skins) ? m.skins : [];
  const titles = Array.isArray(m.titles) ? m.titles : [];
  const shopMedals = Array.isArray(m.shopMedals) ? m.shopMedals : [];
  const shopSig = JSON.stringify([
    m.redeemedCount || 0, m.themeMode || '', m.themeModes || [],
    skins.map((s) => [s.id, !!s.owned, !!s.equipped, !!s.free, !s.owned && !s.free && balance >= s.price]),
    titles.map((t) => [t.id, !!t.owned, !!t.equipped, !t.owned && balance >= t.price]),
    shopMedals.map((x) => [x.id, !!x.owned, !x.owned && balance >= x.price]),
    m.sponsors || [], m.contributions || []
  ]);
  if (shopSig === meritShopRenderedSig) return;
  meritShopRenderedSig = shopSig;
  const themeBox = el('shopThemeModes');
  if (themeBox) {
    const modes = Array.isArray(m.themeModes) ? m.themeModes : [];
    themeBox.innerHTML = modes.map((x) => '<button type="button" class="theme-mode-btn' + (m.themeMode === x.id ? ' active' : '') + '" data-theme-mode="' + x.id + '">' + x.icon + ' ' + x.name + '</button>').join('');
  }
  const skinGrid = el('shopSkinGrid');
  if (skinGrid) {
    skinGrid.innerHTML = skins.map((sk) => {
      const c = sk.colors || ['#1c0d07', '#b8340a', '#ff9d4d'];
      const canBuy = !sk.owned && !sk.free && (m.balance || 0) >= sk.price;
      let action = '';
      if (sk.equipped) action = (!sk.free && sk.id !== 'classic')
        ? '<button type="button" class="btn-mini shop-buy-btn shop-unequip-btn" data-shop-act="unequip-skin" data-id="' + sk.id + '">卸下</button>'
        : '<span class="skin-owned">✓ 使用中</span>';
      else if (sk.owned) action = '<button type="button" class="btn-mini shop-buy-btn" data-shop-act="equip-skin" data-id="' + sk.id + '">使用</button>';
      else action = '<button type="button" class="btn-mini shop-buy-btn' + (canBuy ? '' : ' poor') + '" data-shop-act="buy" data-id="' + sk.id + '"' + (canBuy ? '' : ' disabled') + '>兑换</button>';
      return '<div class="skin-card skin-theme-' + sk.id + (sk.equipped ? ' equipped' : '') + (sk.owned ? ' owned' : '') + ' tier-' + sk.tier + '">' +
        '<div class="skin-preview" style="--s1:' + c[0] + ';--s2:' + c[1] + ';--s3:' + c[2] + ';--sa:' + (sk.accent || c[2]) + '">' +
          '<div class="skin-pv-aurora"></div><div class="skin-pv-rays"></div><div class="skin-pv-mountains"></div><div class="skin-pv-grid"></div>' +
          '<div class="skin-series">' + (sk.series || sk.tierName) + '</div>' +
          '<div class="skin-pv-emblem"><span class="skin-glyph">' + (sk.glyph || '') + '</span><span class="skin-emoji">' + (sk.emblem || '') + '</span></div>' +
          '<div class="skin-pv-ui"><div class="skin-pv-bar"></div><div class="skin-pv-card"><span class="skin-pv-dot"></span><span class="skin-pv-lines"><i></i><i></i><i></i></span></div><div class="skin-pv-btn"></div></div>' +
          '<div class="skin-pv-shine"></div>' +
          (sk.equipped ? '<div class="skin-equipped-flag">使用中</div>' : '') +
        '</div>' +
        '<div class="skin-info">' +
          '<div class="skin-top"><b>' + sk.name + '</b><span class="skin-tier tier-' + sk.tier + '">' + sk.tierName + '</span></div>' +
          '<div class="skin-desc">' + sk.desc + '</div>' +
          '<div class="skin-bottom"><span class="skin-price">' + (sk.free ? '默认' : sk.price + ' 功勋') + '</span>' + action + '</div>' +
        '</div></div>';
    }).join('');
  }
  const titleGrid = el('shopTitleGrid');
  if (titleGrid) {
    titleGrid.innerHTML = titles.map((t) => {
      const canBuy = !t.owned && (m.balance || 0) >= t.price;
      const action = t.equipped
        ? '<button type="button" class="btn-mini" data-shop-act="equip-title" data-id="">已佩戴</button>'
        : t.owned
          ? '<button type="button" class="btn-mini" data-shop-act="equip-title" data-id="' + t.id + '">佩戴</button>'
          : '<button type="button" class="btn-mini shop-buy-btn' + (canBuy ? '' : ' poor') + '" data-shop-act="buy" data-id="' + t.id + '"' + (canBuy ? '' : ' disabled') + '>' + t.price + ' 功勋兑换</button>';
      return '<div class="title-item' + (t.owned ? ' owned' : '') + (t.equipped ? ' equipped' : '') + '">' +
        '<span class="title-item-icon">' + t.icon + '</span>' +
        '<div class="title-item-body"><b>' + t.name + '</b><small>' + t.tier + ' · ' + t.icon + ' 专属称号</small></div>' + action + '</div>';
    }).join('');
  }
  const medalGrid = el('shopMedalGrid');
  if (medalGrid) {
    medalGrid.innerHTML = shopMedals.map((x) => {
      const canBuy = !x.owned && (m.balance || 0) >= x.price;
      const action = x.owned
        ? '<span class="skin-owned">✓ 已拥有</span>'
        : '<button type="button" class="btn-mini shop-buy-btn' + (canBuy ? '' : ' poor') + '" data-shop-act="buy" data-id="' + x.id + '"' + (canBuy ? '' : ' disabled') + '>' + x.price + ' 功勋兑换</button>';
      return '<div class="shop-medal-card' + (x.owned ? ' owned' : '') + '">' +
        '<div class="shop-medal-img"><img src="' + x.image + '" alt="" draggable="false"></div>' +
        '<div class="shop-medal-name">' + x.name + '</div>' +
        '<div class="shop-medal-tier">' + x.tier + '</div>' +
        '<div class="shop-medal-desc">' + x.desc + '</div>' + action + '</div>';
    }).join('');
  }
  const sponsor = el('shopSponsorTiers');
  if (sponsor) {
    const tiers = Array.isArray(m.sponsors) ? m.sponsors : [];
    sponsor.innerHTML = tiers.map((t) => {
      const amount = Number(t.amount) || 0;
      return '<div class="sponsor-card' + (amount === 666666 ? ' sponsor-666666' : '') + '">' +
        '<div class="sponsor-icon">' + t.icon + '</div>' +
        '<div class="sponsor-name">' + t.name + '</div>' +
        '<div class="sponsor-amount">' + amount.toLocaleString('en-US') + ' <small>功勋值</small></div>' +
        '<button type="button" class="btn-mini sponsor-buy-btn" data-sponsor-amount="' + amount + '">💬 联系微信赞助</button>' +
        '</div>';
    }).join('');
    sponsor.querySelectorAll('[data-sponsor-amount]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        handleSponsorBuy(btn.getAttribute('data-sponsor-amount') || '');
      });
    });
  }
  const contrib = el('shopContributionList');
  if (contrib) {
    const list = Array.isArray(m.contributions) ? m.contributions : [];
    if (!list.length) contrib.innerHTML = '';
    else {
      const unified = list[0].amount || 300;
      contrib.innerHTML = '<div class="contrib-merged">' +
        '<div class="contrib-merged-reward"><b>采纳即得</b><span>+' + unified + ' 功勋值</span></div>' +
        '<div class="contrib-merged-cats">' + list.map((c) => '<span class="contrib-cat"><i>' + c.icon + '</i>' + c.name + '</span>').join('') + '</div>' +
        '</div>';
    }
  }
}
function switchMeritShopTab(tab) {
  document.querySelectorAll('.merit-shop-tabs .shop-tab').forEach((b) => b.classList.toggle('active', b.dataset.shoptab === tab));
  const map = { skins: 'shopPanelSkins', items: 'shopPanelItems', codes: 'shopPanelCodes' };
  Object.keys(map).forEach((k) => { const p = $(map[k]); if (p) p.classList.toggle('active', k === tab); });
}
function openMeritShop(tab) {
  hideMedalShowcase(true);
  const modal = $('meritShopModal');
  if (!modal) return;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  switchMeritShopTab(tab || 'skins');
  if (meritCurrent) renderMeritShop(meritCurrent);
}
function closeMeritShop() {
  const modal = $('meritShopModal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}
let meritShopBound = false;
let meritShopRenderedSig = '';
function openWechatBuyModal(amount) {
  const modal = $('wechatBuyModal');
  if (!modal) return;
  const tier = (meritCurrent && Array.isArray(meritCurrent.sponsors) ? meritCurrent.sponsors : [])
    .find((t) => Number(t.amount) === Number(amount));
  if ($('wechatBuyAmount')) {
    $('wechatBuyAmount').textContent = tier
      ? '赞助 ' + tier.amount.toLocaleString('en-US') + ' 功勋值（添加后备注「' + tier.amount + '」）'
      : '赞助可以获得功勋值';
  }
  const tip = modal.querySelector('.wechat-buy-tip');
  if (tip) {
    tip.textContent = tier
      ? '添加后备注「' + tier.amount + '」，赞助后我会签发对应功勋码，回到「兑换功勋与时长卡」输入即可到账。'
      : '添加后备注「赞助」，赞助后我会签发对应功勋码，回到「兑换功勋与时长卡」输入即可到账。';
  }
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  // 点击“联系微信赞助”后，页面上的微信号变为醒目颜色
  const sid = $('shopWechatId');
  if (sid) sid.classList.add('is-hot');
  const bid = $('wechatBuyId');
  if (bid) bid.classList.add('is-hot');
}
function closeWechatBuyModal() {
  const modal = $('wechatBuyModal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}
function handleSponsorBuy(amt) {
  // 先打开二维码弹窗并高亮微信号，剪贴板复制放到后台执行，避免复制失败/无响应导致弹窗打不开
  openWechatBuyModal(amt || '');
  const tier = (meritCurrent && Array.isArray(meritCurrent.sponsors) ? meritCurrent.sponsors : [])
    .find((t) => Number(t.amount) === Number(amt));
  showToast(tier
    ? '请扫描弹出的二维码添加微信 zhensan688（赞助 ' + tier.amount + ' 功勋值，添加后备注「' + tier.amount + '」）'
    : '请扫描弹出的二维码添加微信 zhensan688（赞助可以获得功勋值）');
  try {
    const p = api.copyText('zhensan688');
    if (p && typeof p.then === 'function') {
      p.then((r) => {
        if (r && r.ok) showToast('已复制微信 zhensan688，也可直接扫弹出的二维码添加（赞助可以获得功勋值）');
      }).catch(() => {});
    }
  } catch (err) {}
}
function initMeritShopUI() {
  if (meritShopBound) return;
  meritShopBound = true;
  const autoRedeemBtn = $('meritAutoRedeemToggle');
  if (autoRedeemBtn) autoRedeemBtn.addEventListener('click', async () => {
    if (autoRedeemBtn.dataset.busy === '1') return;
    if (meritCurrent && meritCurrent.passActive) {
      showToast('尊享时长卡生效中，每天自动兑换 3 小时已自动关闭；到期后可重新开启');
      return;
    }
    autoRedeemBtn.dataset.busy = '1';
    const next = !(meritCurrent && meritCurrent.autoRedeemAlly !== false);
    try {
      const r = await api.meritSetAutoRedeem(next);
      if (r && r.ok) {
        if (r.merit) renderMerit(r.merit);
        showToast(next
          ? '已开启每天自动兑换 3 小时：每日 3 小时用完后，每 1 小时 60 功勋值（不足 1 小时按 1 小时计，只要超出就算下一档）'
          : '已关闭每天自动兑换 3 小时：每日 3 小时仍可用，用完后不再扣功勋并暂停队友大招');
        allyRefresh();
      } else showToast((r && r.error) || '设置失败');
    } catch (err) { showToast('设置失败，请重试'); }
    delete autoRedeemBtn.dataset.busy;
  });
  const openBtn = $('meritShopBtn');
  if (openBtn) openBtn.addEventListener('click', () => openMeritShop('skins'));
  // V6.0.23：兑换功勋码页「赞助/投稿」整块一键隐藏/显示
  const extraToggleBtn = $('shopCodeExtraToggleBtn');
  const extraBlock = $('shopCodeExtraBlock');
  if (extraToggleBtn && extraBlock) extraToggleBtn.addEventListener('click', () => {
    const hidden = extraBlock.classList.toggle('is-hidden');
    extraToggleBtn.textContent = hidden ? '显示说明' : '隐藏说明';
    extraToggleBtn.setAttribute('aria-pressed', hidden ? 'true' : 'false');
  });
  // V6.0.35：最近 30 天消耗历史一键隐藏/显示
  const histBoxEl = $('meritUsageHistory');
  if (histBoxEl) histBoxEl.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('#meritHistoryToggleBtn');
    if (!toggleBtn) return;
    meritHistoryHidden = !meritHistoryHidden;
    const histBody = $('meritHistoryBody');
    if (histBody) histBody.style.display = meritHistoryHidden ? 'none' : '';
    toggleBtn.textContent = meritHistoryHidden ? window.__t('merit.historyShow') : window.__t('merit.historyHide');
    toggleBtn.setAttribute('aria-expanded', meritHistoryHidden ? 'false' : 'true');
    histBoxEl.dataset.sig = '';
  });
  const creatorMsgClose = $('creatorMessageClose');
  if (creatorMsgClose) creatorMsgClose.addEventListener('click', hideCreatorMessage);
  const codeBtn = $('meritCodeBtn');
  if (codeBtn) codeBtn.addEventListener('click', () => {
    openMeritShop('codes');
    setTimeout(() => { const inp = $('meritCodeInput'); if (inp) inp.focus(); }, 80);
  });
  const closeBtn = $('meritShopClose');
  if (closeBtn) closeBtn.addEventListener('click', closeMeritShop);
  const backdrop = $('meritShopBackdrop');
  if (backdrop) backdrop.addEventListener('click', closeMeritShop);
  document.querySelectorAll('.merit-shop-tabs .shop-tab').forEach((b) => {
    b.addEventListener('click', () => switchMeritShopTab(b.dataset.shoptab));
  });
  // V6.0.28：界面显示模式（浅色 / 深色 / 跟随系统）迁移到顶栏“外观”弹窗
  const appearanceBtn = $('appearanceBtn');
  const appearanceModal = $('appearanceModal');
  const appearanceCloseBtn = $('appearanceCloseBtn');
  if (appearanceBtn && appearanceModal) appearanceBtn.addEventListener('click', () => { appearanceModal.style.display = 'flex'; });
  if (appearanceCloseBtn && appearanceModal) appearanceCloseBtn.addEventListener('click', () => { appearanceModal.style.display = 'none'; });
  if (appearanceModal) appearanceModal.addEventListener('click', async (e) => {
    if (e.target === appearanceModal) { appearanceModal.style.display = 'none'; return; }
    const themeBtn = e.target.closest('#shopThemeModes [data-theme-mode]');
    if (!themeBtn) return;
    const r = await api.meritSetTheme(themeBtn.dataset.themeMode);
    if (r && r.ok) { if (r.merit) renderMerit(r.merit); showToast('界面显示模式已切换'); }
    else showToast((r && r.error) || '切换失败');
  });
  // V6.0.52：自绘标题栏窗口控制按钮
  const winMinBtn = $('winMinBtn');
  const winMaxBtn = $('winMaxBtn');
  const winCloseBtn = $('winCloseBtn');
  const setWinMaximized = (on) => {
    const max = !!on;
    document.body.classList.toggle('window-maximized', max);
    if (winMaxBtn) {
      winMaxBtn.title = max ? '还原' : '最大化';
      winMaxBtn.setAttribute('aria-label', max ? '还原' : '最大化');
    }
  };
  if (winMinBtn) winMinBtn.addEventListener('click', () => { api.winMinimize(); });
  if (winMaxBtn) winMaxBtn.addEventListener('click', async () => {
    const max = await api.winToggleMaximize();
    setWinMaximized(max);
  });
  if (winCloseBtn) winCloseBtn.addEventListener('click', () => { api.winClose(); });
  if (api.onWinMaximizedChange) api.onWinMaximizedChange(setWinMaximized);
  if (api.winIsMaximized) api.winIsMaximized().then(setWinMaximized).catch(() => {});
  const modal = $('meritShopModal');
  if (modal) modal.addEventListener('click', async (e) => {
    const sponsorBtn = e.target.closest('[data-sponsor-amount]');
    if (sponsorBtn) {
      handleSponsorBuy(sponsorBtn.dataset.sponsorAmount || '');
      return;
    }
    const actBtn = e.target.closest('[data-shop-act]');
    if (actBtn) {
      const act = actBtn.dataset.shopAct;
      const id = actBtn.dataset.id || '';
      actBtn.disabled = true;
      try {
        let r;
        if (act === 'buy') {
          const nameEl = actBtn.closest('.skin-card, .title-item, .shop-medal-card');
          r = await api.meritShopBuy(id);
        } else if (act === 'equip-skin') r = await api.meritEquipSkin(id);
        else if (act === 'unequip-skin') r = await api.meritUnequipSkin(id);
        else if (act === 'equip-title') r = await api.meritEquipTitle(id);
        if (r && r.ok) {
          if (r.merit) renderMerit(r.merit);
          if (act === 'buy') showToast('兑换成功！' + (r.item ? '「' + r.item.name + '」已解锁' : ''));
          else if (act === 'equip-skin') showToast('外观已切换');
          else if (act === 'unequip-skin') showToast('已卸下外观');
          else if (act === 'equip-title') showToast(id ? '称号已佩戴' : '已取消佩戴称号');
        } else showToast((r && r.error) || '操作失败');
      } catch (err) { showToast('操作失败，请重试'); }
      actBtn.disabled = false;
      return;
    }
    if (e.target.closest('#meritMachineCopyBtn')) {
      const midEl = $('meritMachineId');
      const mid = midEl ? String(midEl.textContent || '').trim() : '';
      if (!mid || mid === '—') { showToast(window.__t('merit.machineIdWaiting')); return; }
      try {
        await api.copyText(mid);
        showToast(window.__t('merit.machineIdCopied'));
      } catch (err) { showToast(window.__t('merit.machineIdCopyFailed')); }
      return;
    }
    if (e.target.closest('#meritCodeRedeemBtn')) {
      const input = $('meritCodeInput');
      const code = input ? input.value.trim() : '';
      if (!code) { showToast('请先粘贴功勋码'); return; }
      const btn = $('meritCodeRedeemBtn');
      if (btn) btn.disabled = true;
      try {
        const r = await api.meritRedeemCode(code);
        if (r && r.ok) {
          if (r.merit) renderMerit(r.merit);
          if (input) input.value = '';
          let msg = '功勋码兑换成功！';
          if (r.kind === 'merit') msg = '功勋码兑换成功：功勋值 +' + r.amount;
          else if (r.itemName) msg = '功勋码兑换成功：已解锁「' + r.itemName + '」';
          showToast(msg);
          const note = r.note != null ? String(r.note).trim() : '';
          if (note) showCreatorMessage(note, 10000);
        } else showToast((r && r.error) || '功勋码无效');
      } catch (err) { showToast('兑换失败，请重试'); }
      if (btn) btn.disabled = false;
    }
  });
  const codeInput = $('meritCodeInput');
  if (codeInput) codeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); const b = $('meritCodeRedeemBtn'); if (b) b.click(); }
  });
  // 联系微信赞助二维码弹窗
  const wxClose = $('wechatBuyClose');
  if (wxClose) wxClose.addEventListener('click', closeWechatBuyModal);
  const wxBackdrop = $('wechatBuyBackdrop');
  if (wxBackdrop) wxBackdrop.addEventListener('click', closeWechatBuyModal);
  const shopWxId = $('shopWechatId');
  if (shopWxId) shopWxId.addEventListener('click', () => openWechatBuyModal(''));
  const contribWxId = $('shopContributeWechat');
  if (contribWxId) contribWxId.addEventListener('click', () => openWechatBuyModal(''));
}

// ---------- 勋章“获得样式”展示 ----------
let medalPinned = false;
let medalHideTimer = null;
function findMedalShowcase(kind, id) {
  if (!meritCurrent) return null;
  if (kind === 'ach') {
    const a = (meritCurrent.achievements || []).find((x) => x.id === id);
    if (!a) return null;
    return {
      image: a.image, name: a.name, tier: a.tier + ' · ' + a.period + '勋章', desc: a.desc, unlocked: !!a.unlocked,
      state: a.unlocked ? ('★ 已获得 · 功勋加成 +' + a.cumulativeBonus + '%') : ('尚未解锁 · 累计活跃 ' + (a.activeDays || 0) + ' / ' + a.days + ' 天，还差 ' + a.remainDays + ' 天'),
    };
  }
  if (kind === 'task') {
    const x = (meritCurrent.medals || []).find((y) => y.kind === 'task' && y.id === id);
    if (!x) return null;
    return {
      image: x.icon, name: x.name, tier: x.tier + ' · 挑战勋章', desc: x.desc, unlocked: !!x.unlocked,
      state: x.unlocked ? '★ 已获得 · 完成每日挑战的荣誉见证' : ('尚未解锁 · ' + x.desc),
    };
  }
  if (kind === 'shop') {
    const x = (meritCurrent.shopMedals || []).find((y) => y.id === id);
    if (!x) return null;
    return {
      image: x.image, name: x.name, tier: x.tier + ' · 荣耀奖牌', desc: x.desc, unlocked: !!x.owned,
      state: x.owned ? '★ 已拥有 · 展示在荣耀奖牌墙' : ('尚未拥有 · 兑换中心 ' + x.price + ' 功勋值兑换'),
    };
  }
  return null;
}
function showMedalShowcase(kind, id, pin) {
  const info = findMedalShowcase(kind, id);
  if (!info) return;
  const box = $('medalShowcase');
  const card = $('medalShowcaseCard');
  if (!box || !card) return;
  if (medalHideTimer) { clearTimeout(medalHideTimer); medalHideTimer = null; }
  if (pin) medalPinned = true;
  const img = $('medalShowcaseImg');
  if (img) { img.src = info.image; img.style.display = info.image ? '' : 'none'; }
  if ($('medalShowcaseTier')) $('medalShowcaseTier').textContent = info.tier;
  if ($('medalShowcaseName')) $('medalShowcaseName').textContent = info.name;
  if ($('medalShowcaseDesc')) $('medalShowcaseDesc').textContent = info.desc;
  if ($('medalShowcaseState')) {
    $('medalShowcaseState').textContent = info.state;
    $('medalShowcaseState').classList.toggle('locked', !info.unlocked);
  }
  card.classList.toggle('locked', !info.unlocked);
  box.classList.add('open');
  box.setAttribute('aria-hidden', 'false');
  card.classList.remove('show');
  void card.offsetWidth;
  card.classList.add('show');
}
function hideMedalShowcase(force) {
  if (medalPinned && !force) return;
  medalPinned = false;
  const box = $('medalShowcase');
  if (!box) return;
  box.classList.remove('open');
  box.setAttribute('aria-hidden', 'true');
}
// 勋章悬停预览开关：默认关闭，避免鼠标划过勋章时误触弹出大图；点击勋章仍可主动查看
const MEDAL_PREVIEW_STORAGE_KEY = 'war3tools.medalHoverPreview';
let medalHoverPreviewOn = false;
try { medalHoverPreviewOn = window.localStorage && window.localStorage.getItem(MEDAL_PREVIEW_STORAGE_KEY) === '1'; } catch (e) { medalHoverPreviewOn = false; }
function syncMedalPreviewToggle() {
  const btn = $('medalPreviewToggle');
  if (!btn) return;
  btn.textContent = medalHoverPreviewOn ? '预览：开' : '预览：关';
  btn.classList.toggle('on', medalHoverPreviewOn);
  btn.setAttribute('aria-pressed', medalHoverPreviewOn ? 'true' : 'false');
  btn.title = medalHoverPreviewOn
    ? '当前已开启：鼠标划过勋章会弹出获得样式大图（点击关闭可避免误触）'
    : '当前已关闭：鼠标划过勋章不会弹大图，点击勋章仍可查看；点击开启悬停预览';
}
let medalShowcaseBound = false;
function initMedalShowcaseUI() {
  if (medalShowcaseBound) return;
  medalShowcaseBound = true;
  syncMedalPreviewToggle();
  const previewToggle = $('medalPreviewToggle');
  if (previewToggle) previewToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    medalHoverPreviewOn = !medalHoverPreviewOn;
    try { window.localStorage.setItem(MEDAL_PREVIEW_STORAGE_KEY, medalHoverPreviewOn ? '1' : '0'); } catch (err) {}
    syncMedalPreviewToggle();
    if (!medalHoverPreviewOn && !medalPinned) hideMedalShowcase(true);
    showToast(medalHoverPreviewOn ? '勋章悬停预览已开启：鼠标划过勋章会弹出大图' : '勋章悬停预览已关闭：点击勋章仍可查看大图');
  });
  const isMedal = (t) => t && t.closest ? t.closest('[data-medal-kind]') : null;
  document.addEventListener('mouseover', (e) => {
    if (!medalHoverPreviewOn) return;
    const m = isMedal(e.target);
    if (!m) return;
    if (e.relatedTarget && m.contains(e.relatedTarget)) return;
    showMedalShowcase(m.dataset.medalKind, m.dataset.medalId, false);
  });
  document.addEventListener('mouseout', (e) => {
    const m = isMedal(e.target);
    if (!m || medalPinned) return;
    if (e.relatedTarget && (m.contains(e.relatedTarget) || (e.relatedTarget.closest && e.relatedTarget.closest('#medalShowcaseCard')))) return;
    if (medalHideTimer) clearTimeout(medalHideTimer);
    medalHideTimer = setTimeout(() => { medalHideTimer = null; if (!medalPinned) hideMedalShowcase(false); }, 160);
  });
  document.addEventListener('click', (e) => {
    const m = isMedal(e.target);
    if (m) { e.preventDefault(); showMedalShowcase(m.dataset.medalKind, m.dataset.medalId, true); return; }
    if (e.target && e.target.closest && e.target.closest('#medalShowcaseClose')) { hideMedalShowcase(true); return; }
    const box = $('medalShowcase');
    if (box && box.classList.contains('open') && !(e.target && e.target.closest && e.target.closest('#medalShowcaseCard'))) hideMedalShowcase(true);
  });
  document.addEventListener('focusin', (e) => {
    if (!medalHoverPreviewOn) return;
    const m = isMedal(e.target);
    if (m) showMedalShowcase(m.dataset.medalKind, m.dataset.medalId, false);
  });
  document.addEventListener('focusout', (e) => {
    const m = isMedal(e.target);
    if (m && !medalPinned) hideMedalShowcase(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if ($('medalShowcase') && $('medalShowcase').classList.contains('open')) { hideMedalShowcase(true); return; }
      if ($('meritShopModal') && $('meritShopModal').classList.contains('open')) closeMeritShop();
      return;
    }
    const m = isMedal(e.target);
    if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); showMedalShowcase(m.dataset.medalKind, m.dataset.medalId, true); }
  });
  const card = $('medalShowcaseCard');
  if (card) {
    card.addEventListener('mouseenter', () => { if (medalHideTimer) { clearTimeout(medalHideTimer); medalHideTimer = null; } });
    card.addEventListener('mouseleave', () => {
      if (medalPinned) return;
      if (medalHideTimer) clearTimeout(medalHideTimer);
      medalHideTimer = setTimeout(() => { medalHideTimer = null; if (!medalPinned) hideMedalShowcase(false); }, 160);
    });
  }
  const box = $('medalShowcase');
  if (box) box.addEventListener('click', (e) => { if (e.target === box) hideMedalShowcase(true); });
}

let meritCredentialBound = false;
function initMeritCredentialUI() {
  if (meritCredentialBound) return;
  meritCredentialBound = true;
  const exp = $('meritExportBtn');
  if (exp) exp.addEventListener('click', async () => {
    // V6.0.23：未满 2 年累计活跃时按钮只显示 ******** 且不可用，点击不提示真实原因
    if (exp.classList.contains('credential-masked')) return;
    exp.disabled = true;
    try {
      const r = await api.exportMeritCredential();
      if (r && r.ok) showToast('功勋数据已导出：' + (r.path || ''));
      else if (r && r.locked) { renderMeritCredentialButtons(meritCurrent || {}); return; }
      else if (r && !r.canceled) showToast('导出失败：' + ((r && r.error) || '未知错误'));
    } catch (e) { showToast('导出失败，请重试'); }
    if (meritCurrent) renderMeritCredentialButtons(meritCurrent); else exp.disabled = false;
  });
  const imp = $('meritImportBtn');
  if (imp) imp.addEventListener('click', async () => {
    // V6.0.24：未满 3 年累计活跃时导入按钮与导出一致，彻底禁用，点击不弹确认框、不提示原因
    if (imp.disabled || imp.classList.contains('credential-masked')) return;
    const ok = await api.confirmDialog('导入功勋数据会覆盖当前电脑上的功勋值、等级、每日任务进度、成就与勋章记录。\n\n确定继续导入吗？');
    if (!ok) return;
    imp.disabled = true;
    try {
      const r = await api.importMeritCredential();
      if (r && r.ok) {
        if (r.merit) renderMerit(r.merit);
        if (r.credentialSwitched || r.credentialLockedToday) showToast('功勋数据已导入；今日队友大招与截图功能暂停，次日 0 点恢复');
        else showToast('功勋数据导入成功，全部进度已恢复');
      } else if (r && r.locked) {
        meritRefresh();
      } else if (r && !r.canceled) {
        showToast('导入失败：' + ((r && r.error) || '数据无效'));
      }
    } catch (e) { showToast('导入失败，请重试'); }
    if (meritCurrent) renderMeritCredentialButtons(meritCurrent);
    else imp.disabled = true;
    meritRefresh();
  });
}
async function meritRefresh() {
  try { const m = await api.getMerit(); renderMerit(m); } catch (e) {}
}

// ======================= 安全软件拦截提示 UI =======================
let runtimeWarnBound = false;
let runtimeWarningsList = [];
function renderRuntimeWarnings(list) {
  const box = $('runtimeWarning');
  if (!box) return;
  runtimeWarningsList = Array.isArray(list) ? list.slice() : [];
  if (!runtimeWarningsList.length) { box.style.display = 'none'; return; }
  const files = runtimeWarningsList.map((w) => w.file).join('、');
  const feats = Array.from(new Set(runtimeWarningsList.map((w) => w.feature))).join('、');
  if ($('runtimeWarningTitle')) $('runtimeWarningTitle').textContent = '⚠ 部分后台功能暂未启动（' + files + '）';
  if ($('runtimeWarningText')) $('runtimeWarningText').textContent = '受影响功能：' + feats + '。点「重试」可再启动一次；仍然不行再点「处理步骤」，按里面的方法把组件目录加入信任，对应功能就会恢复。';
  box.style.display = 'flex';
}
function initSecurityWarningUI() {
  if (runtimeWarnBound) return;
  runtimeWarnBound = true;
  const helpBtn = $('runtimeWarnHelpBtn');
  const help = $('runtimeWarnHelp');
  if (helpBtn && help) helpBtn.addEventListener('click', () => {
    help.style.display = help.style.display === 'none' ? 'block' : 'none';
  });
  const openBtn = $('runtimeWarnOpenBtn');
  if (openBtn) openBtn.addEventListener('click', async () => {
    try {
      const r = await api.openRuntimeFolder();
      if (r && r.ok) showToast('已打开组件目录，把整个 runtime 文件夹加入信任区');
      else showToast('打开目录失败：' + ((r && r.error) || '未知错误'));
    } catch (e) { showToast('打开目录失败'); }
  });
  const copyBtn = $('runtimeWarnCopyBtn');
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    const text = runtimeWarningsList.map((w) => w.path).filter(Boolean).join('\n');
    if (!text) return;
    try { await api.copyText(text); showToast('已复制组件路径，可粘贴到安全软件信任区'); } catch (e) {}
  });
  const retryBtn = $('runtimeWarnRetryBtn');
  if (retryBtn) retryBtn.addEventListener('click', async () => {
    retryBtn.disabled = true;
    try {
      await api.retryRuntime();
      await new Promise((r) => setTimeout(r, 1200));
      const list = await api.getRuntimeWarnings();
      renderRuntimeWarnings(list || []);
      showToast((list && list.length) ? '仍有组件异常，请确认已把整个 runtime 目录加入信任区' : '后台组件已重新启动');
    } catch (e) { showToast('重试失败，请重启工具箱'); }
    retryBtn.disabled = false;
    meritRefresh();
    allyRefresh();
  });
  try {
    api.onRuntimeWarning((w) => {
      if (w && w.cleared) { renderRuntimeWarnings([]); return; }
      if (w && w.removed) {
        runtimeWarningsList = runtimeWarningsList.filter((x) => x.file !== w.removed);
        renderRuntimeWarnings(runtimeWarningsList);
        return;
      }
      if (!w || !w.file) return;
      if (!runtimeWarningsList.some((x) => x.file === w.file)) runtimeWarningsList.push(w);
      renderRuntimeWarnings(runtimeWarningsList);
    });
  } catch (e) {}
  try { api.getRuntimeWarnings().then((list) => renderRuntimeWarnings(list || [])).catch(() => {}); } catch (e) {}
}

async function allyRefresh() {
  try {
    const r = await api.getAllyUlt();
    renderAllyUlt(r);
  } catch (e) {}
}
async function allyPatch(patch) {
  const keys = (patch && typeof patch === 'object') ? Object.keys(patch) : [];
  const offlineSafe = keys.length > 0 && keys.every((k) => (k === 'enabled' && patch.enabled === false) || (k === 'screenshotHide' && patch.screenshotHide === false));
  if (!offlineSafe && !(allyCurrent.status && allyCurrent.status.netOnline === true)) {
    showToast(window.__t('net.requiredAlly'));
    return { ok: false, offline: true };
  }
  if (allyUiBusy) return { ok: false, error: '操作太快，请稍后再试' };
  allyUiBusy = true;
  let out = null;
  try {
    const r = await api.setAllyUlt(patch);
    out = r;
    if (r && r.ok) renderAllyUlt(r);
    else showToast((r && r.error) || '操作失败');
  } catch (e) { showToast('操作失败'); out = { ok: false, error: '操作失败' }; }
  allyUiBusy = false;
  return out;
}
function initAllyUltUI() {
  if (allyUiBound) return;
  const root = $('tab-allyult');
  if (!root) return;
  allyUiBound = true;
  // V6.0.33：断线拦截页“重新检测”
  const netRetryBtn = $('allyNetRetryBtn');
  if (netRetryBtn) netRetryBtn.addEventListener('click', async () => {
    netRetryBtn.disabled = true;
    try { await api.probeNetwork(); } catch (e) {}
    await allyRefresh();
    try { await meritRefresh(); } catch (e) {}
    netRetryBtn.disabled = false;
    if (!(allyCurrent.status && allyCurrent.status.netOnline === true)) showToast(window.__t('net.requiredAlly'));
  });
  const sw = $('allyEnableSwitch');
  if (sw) {
    const toggleEnable = () => allyPatch({ enabled: !(allyCurrent.config && allyCurrent.config.enabled === true) });
    sw.addEventListener('click', toggleEnable);
    sw.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleEnable(); } });
  }
  const hkBtn = $('allyHotkeyBtn');
  const hkReset = $('allyHotkeyResetBtn');
  const hkHint = $('allyHotkeyHint');
  const currentHotkeyText = () => (allyCurrent.config && allyCurrent.config.hotkey) || 'F8';
  const endCapture = () => {
    allyHotkeyCapturing = false;
    if (hkBtn) hkBtn.textContent = currentHotkeyText();
  };
  if (hkBtn) hkBtn.addEventListener('click', () => {
    if (allyCurrent.config && allyCurrent.config.enabled === false) return;
    allyHotkeyCapturing = true;
    hkBtn.textContent = '请按组合键…';
    if (hkHint) hkHint.textContent = '请直接按下新的组合键（例如 Alt+U），Esc 取消；默认 F8';
  });
  document.addEventListener('keydown', async (e) => {
    if (!allyHotkeyCapturing) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') {
      endCapture();
      if (hkHint) hkHint.textContent = '已取消，当前热键：' + currentHotkeyText();
      return;
    }
    // 修饰键本身（Shift/Ctrl/Alt/Win）不能当主键，忽略并继续等主键
    if ([16, 17, 18, 91, 92].indexOf(e.keyCode) >= 0) return;
    const mod = (e.ctrlKey ? 2 : 0) | (e.altKey ? 1 : 0) | (e.shiftKey ? 4 : 0);
    const key = e.keyCode;
    const conflict = describeHotkeyConflict(mod, key, 'ally');
    if (conflict) {
      endCapture();
      if (hkHint) hkHint.textContent = conflict;
      return;
    }
    if (mod === 0 && key < 112) {
      if (hkHint) hkHint.textContent = '请使用组合键（Ctrl/Alt/Shift+键）或功能键 F1-F12';
      return;
    }
    const label = hotkeyName(mod, key);
    endCapture();
    if (hkBtn) hkBtn.textContent = label;
    if (hkHint) hkHint.textContent = '正在保存热键 ' + label + '…';
    const r = await allyPatch({ hotkey: label });
    if (r && r.ok === false) {
      if (hkBtn) hkBtn.textContent = currentHotkeyText();
      if (hkHint) hkHint.textContent = '⚠ ' + (r.error || '设置失败');
    } else if (hkHint) {
      hkHint.textContent = '已设置为 ' + label + '，在游戏里按 ' + label + ' 即可显示 / 隐藏队友大招面板（点击右侧按钮可重新设置）';
      showToast('队友大招热键已设为 ' + label);
    }
  });
  if (hkReset) hkReset.addEventListener('click', async () => {
    allyHotkeyCapturing = false;
    if (hkHint) hkHint.textContent = '正在恢复默认 F8…';
    const r = await allyPatch({ hotkey: 'F8' });
    if (r && r.ok) {
      if (hkBtn) hkBtn.textContent = 'F8';
      if (hkHint) hkHint.textContent = '已恢复默认 F8（游戏内按 F8 显示 / 隐藏面板）';
      showToast('已恢复默认热键 F8');
    } else if (hkHint) {
      hkHint.textContent = '恢复默认失败，请重试';
    }
  });
  // 截图隐藏勾选项：不在前端自行切换状态，全部交给后端校验（100 功勋值/小时、余额与硬锁），防止强行打开
  const shotChk = $('allyScreenshotHideCheck');
  if (shotChk) shotChk.addEventListener('click', async (e) => {
    e.preventDefault();
    if (!(allyCurrent.config && allyCurrent.config.enabled === true)) {
      showToast(window.__t ? window.__t('ally.needEnableFirst') : '请先开启队友大招功能');
      return;
    }
    if (allyUiBusy) return;
    const cur = !!(allyCurrent.config && allyCurrent.config.screenshotHide === true);
    const want = !cur;
    const r = await allyPatch({ screenshotHide: want });
    if (r && r.ok) {
      const curSt = (r.status) || (allyCurrent && allyCurrent.status) || {};
      const passFree = curSt.screenshotHidePassActive === true || curSt.screenshotHideCode === 'pass';
      if (want) showToast(passFree
        ? '已开启截图：队友大招面板与工具箱窗口在截图、录屏、直播中均不可见；尊享时长卡生效期内不扣功勋值'
        : '已开启截图：队友大招面板与工具箱窗口在截图、录屏、直播中均不可见；100功勋值/小时，进入对局并显示队友大招后开始预扣首小时');
      else showToast('已关闭截图；已预付的剩余时长会保留，下次开启继续使用');
    } else {
      allyRefresh();
    }
  });
  // 自动连按 6 次 F1：开启后魔兽启动到设定秒数自动帮你连按
  const af1Chk = $('allyAutoF1Check');
  if (af1Chk) af1Chk.addEventListener('click', async (e) => {
    e.preventDefault();
    if (!(allyCurrent.config && allyCurrent.config.enabled === true)) {
      showToast('请先开启队友大招功能');
      return;
    }
    if (allyUiBusy) return;
    const want = !(allyCurrent.config && allyCurrent.config.autoF1 === true);
    const r = await allyPatch({ autoF1: want });
    if (r && r.ok) showToast(want ? '已开启自动连按 6 次 F1；魔兽启动到设定秒数后自动触发一次' : '已关闭自动连按 6 次 F1');
    else allyRefresh();
  });
  const af1Delay = $('allyAutoF1Delay');
  if (af1Delay) {
    const commitAf1Delay = async () => {
      let n = parseInt(af1Delay.value, 10);
      if (!isFinite(n)) n = 50;
      if (n < 50) n = 50;
      if (n > 160) n = 160;
      af1Delay.value = String(n);
      if (!allyCurrent.config || allyCurrent.config.autoF1Delay === n) return;
      const r = await allyPatch({ autoF1Delay: n });
      if (r && r.ok) showToast('自动连按 6 次 F1 已设为魔兽启动后第 ' + n + ' 秒');
      else allyRefresh();
    };
    af1Delay.addEventListener('change', commitAf1Delay);
    af1Delay.addEventListener('blur', commitAf1Delay);
  }
  // V6.0.27：按钮精简为“隐藏入口 / 显示入口”
  const shotToggleBtn = $('allyShotToggleBtn');
  if (shotToggleBtn) shotToggleBtn.addEventListener('click', () => {
    const hidden = document.body.classList.toggle('ally-shot-entry-hidden');
    shotToggleBtn.textContent = hidden ? '显示入口' : '隐藏入口';
    shotToggleBtn.setAttribute('aria-pressed', hidden ? 'true' : 'false');
    showToast(hidden ? '已隐藏入口' : '已显示入口');
  });
  // V6.0.21：一键隐藏/显示说明文字（V6.0.34 起默认显示说明文字，用户打开即可看到）
  const descToggleBtn = $('allyDescToggleBtn');
  if (descToggleBtn) descToggleBtn.addEventListener('click', () => {
    const hidden = document.body.classList.toggle('ally-desc-hidden');
    descToggleBtn.textContent = hidden ? '显示说明文字' : '隐藏说明文字';
    descToggleBtn.setAttribute('aria-pressed', hidden ? 'true' : 'false');
    showToast(hidden ? '已隐藏说明文字' : '已恢复显示说明文字');
  });
  if (descToggleBtn) {
    document.body.classList.remove('ally-desc-hidden');
    descToggleBtn.textContent = '隐藏说明文字';
    descToggleBtn.setAttribute('aria-pressed', 'false');
  }
  // V6.0.30：队友大招免责声明弹窗
  const allyDisclaimerBtn = $('allyDisclaimerBtn');
  const allyDisclaimerModal = $('allyDisclaimerModal');
  const allyDisclaimerCloseBtn = $('allyDisclaimerCloseBtn');
  const closeAllyDisclaimer = () => {
    if (!allyDisclaimerModal) return;
    allyDisclaimerModal.style.display = 'none';
    allyDisclaimerModal.setAttribute('aria-hidden', 'true');
  };
  const openAllyDisclaimer = () => {
    if (!allyDisclaimerModal) return;
    allyDisclaimerModal.style.display = 'flex';
    allyDisclaimerModal.setAttribute('aria-hidden', 'false');
    if (allyDisclaimerCloseBtn) allyDisclaimerCloseBtn.focus();
  };
  if (allyDisclaimerBtn) allyDisclaimerBtn.addEventListener('click', openAllyDisclaimer);
  if (allyDisclaimerCloseBtn) allyDisclaimerCloseBtn.addEventListener('click', closeAllyDisclaimer);
  if (allyDisclaimerModal) {
    allyDisclaimerModal.addEventListener('click', (e) => { if (e.target === allyDisclaimerModal) closeAllyDisclaimer(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && allyDisclaimerModal.style.display !== 'none') closeAllyDisclaimer();
    });
  }
  // 后台监控状态卡可关闭：游戏内悬浮窗已经能看到队友大招，不需要在软件里重复展示
  const statusCard = $('allyStatusCard');
  const statusClose = $('allyStatusCloseBtn');
  const statusReopen = $('allyStatusReopenBtn');
  const applyStatusCardVisibility = () => {
    let closed = false;
    try { closed = localStorage.getItem('allyStatusCardClosed') === '1'; } catch (e) {}
    if (statusCard) statusCard.style.display = closed ? 'none' : '';
    if (statusReopen) statusReopen.style.display = closed ? '' : 'none';
  };
  if (statusClose) statusClose.addEventListener('click', () => {
    try { localStorage.setItem('allyStatusCardClosed', '1'); } catch (e) {}
    applyStatusCardVisibility();
    showToast('已关闭后台状态栏，游戏内悬浮窗不受影响');
  });
  if (statusReopen) statusReopen.addEventListener('click', () => {
    try { localStorage.removeItem('allyStatusCardClosed'); } catch (e) {}
    applyStatusCardVisibility();
  });
  applyStatusCardVisibility();
  try { api.onAllyUltUpdate((d) => { if (d && d.ok) renderAllyUlt(d); }); } catch (e) {}
  try { api.onMeritUpdate((m) => renderMerit(m)); } catch (e) {}
  allyRefresh();
  meritRefresh();
  setInterval(allyRefresh, 800);
  setInterval(meritRefresh, 2000);
}

// ======================= 全局自定义文字颜色（仅修改文字颜色，不影响背景/按钮/边框/皮肤等外观） =======================
const CUSTOM_COLORS_KEY = 'war3tools.customTextColors.v2';
const LEGACY_CUSTOM_COLORS_KEY = 'war3tools.customColors.v1';
const CUSTOM_SWATCHES_KEY = 'war3tools.customSwatches.v1';
const CUSTOM_SCHEMES_KEY = 'war3tools.customColorSchemes.v1';
const COLOR_TARGETS = {
  all: { varName: '--ct-all', label: '全部文字', sample: 'body' },
  title: { varName: '--ct-title', label: '标题 / 强调文字', sample: '.fire-title' },
  muted: { varName: '--ct-muted', label: '说明 / 次要小字', sample: '.brand' },
  btn: { varName: '--ct-btn', label: '按钮 / 标签 / 标题栏', sample: '.tab-btn.active' },
  ok: { varName: '--ct-ok', label: '成功 / 功勋高亮文字', sample: '.status-on' },
  err: { varName: '--ct-err', label: '提醒 / 功勋值不足文字', sample: '.result-err' },
};
let customColorOverrides = {};
let customSwatches = [];
let customColorSchemes = [];
let colorPickerBound = false;
const colorPicker = { target: 'all', h: 20, s: 75, v: 76, hex: '#C2570E', originalHex: '#C2570E', updating: false, dragging: '' };

function normalizeHexColor(v) {
  let s = String(v || '').trim();
  if (!s) return '';
  if (s[0] !== '#') s = '#' + s;
  if (/^#[0-9a-fA-F]{3}$/.test(s)) s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toUpperCase() : '';
}
function hexToRgb(hex) {
  const h = normalizeHexColor(hex);
  if (!h) return { r: 0, g: 0, b: 0 };
  return { r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) };
}
function rgbToHex(r, g, b) {
  const c = (n) => Math.max(0, Math.min(255, Math.round(Number(n) || 0))).toString(16).padStart(2, '0');
  return ('#' + c(r) + c(g) + c(b)).toUpperCase();
}
function rgbToHsv(r, g, b) {
  r = Math.max(0, Math.min(255, Number(r) || 0)) / 255;
  g = Math.max(0, Math.min(255, Number(g) || 0)) / 255;
  b = Math.max(0, Math.min(255, Number(b) || 0)) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d > 1e-9) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: Math.round(h), s: Math.round((max === 0 ? 0 : d / max) * 100), v: Math.round(max * 100) };
}
function hsvToRgb(h, s, v) {
  h = ((Number(h) || 0) % 360 + 360) % 360;
  s = Math.max(0, Math.min(100, Number(s) || 0)) / 100;
  v = Math.max(0, Math.min(100, Number(v) || 0)) / 100;
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  let rp = 0, gp = 0, bp = 0;
  if (h < 60) { rp = c; gp = x; }
  else if (h < 120) { rp = x; gp = c; }
  else if (h < 180) { gp = c; bp = x; }
  else if (h < 240) { gp = x; bp = c; }
  else if (h < 300) { rp = x; bp = c; }
  else { rp = c; bp = x; }
  return { r: Math.round((rp + m) * 255), g: Math.round((gp + m) * 255), b: Math.round((bp + m) * 255) };
}
function mixHex(hex, targetHex, ratio) {
  const a = hexToRgb(hex), b = hexToRgb(targetHex);
  const t = Math.max(0, Math.min(1, ratio));
  return rgbToHex(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
}
function setRootColorVar(key, hex) {
  const info = COLOR_TARGETS[key];
  if (!info) return;
  const root = document.documentElement;
  if (hex) root.style.setProperty(info.varName, hex);
  else root.style.removeProperty(info.varName);
}
// V6.0.29：自定义文字颜色按当前主题自适应对比度，避免浅色下保存的深色字在深色主题里“黑底黑字”
function colorRelativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function colorContrastRatio(a, b) {
  const la = colorRelativeLuminance(a), lb = colorRelativeLuminance(b);
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}
function adaptCustomTextColorForTheme(hex, key) {
  const base = normalizeHexColor(hex);
  if (!base) return '';
  const light = document.documentElement.dataset.theme === 'light';
  const bg = light ? '#fbf5eb' : '#2a1710';
  const target = light ? '#24140b' : '#fff2e2';
  const minRatio = light ? (key === 'muted' ? 4.8 : 5.5) : (key === 'muted' ? 6.0 : 7.0);
  if (colorContrastRatio(base, bg) >= minRatio) return base;
  let lo = 0, hi = 1, best = target;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    const candidate = mixHex(base, target, mid);
    if (colorContrastRatio(candidate, bg) >= minRatio) { hi = mid; best = candidate; }
    else lo = mid;
  }
  return best;
}
function applyCustomColors() {
  const root = document.documentElement;
  let any = false;
  for (const key of Object.keys(COLOR_TARGETS)) {
    const val = normalizeHexColor(customColorOverrides[key] || '');
    setRootColorVar(key, val ? adaptCustomTextColorForTheme(val, key) : '');
    root.classList.toggle('ct-on-' + key, !!val);
    if (val) any = true;
  }
  root.classList.toggle('custom-text-on', any);
}
function persistCustomColors() {
  try { localStorage.setItem(CUSTOM_COLORS_KEY, JSON.stringify(customColorOverrides)); } catch (e) {}
  try { localStorage.setItem(CUSTOM_SWATCHES_KEY, JSON.stringify(customSwatches)); } catch (e) {}
  try { localStorage.setItem(CUSTOM_SCHEMES_KEY, JSON.stringify(customColorSchemes)); } catch (e) {}
}
function loadCustomColorPrefs() {
  // 旧版会把背景/面板等外观一起改掉，这里丢弃旧配置，恢复为仅文字颜色
  try { localStorage.removeItem(LEGACY_CUSTOM_COLORS_KEY); } catch (e) {}
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOM_COLORS_KEY) || '{}');
    if (raw && typeof raw === 'object') {
      for (const key of Object.keys(COLOR_TARGETS)) {
        const v = normalizeHexColor(raw[key]);
        if (v) customColorOverrides[key] = v;
      }
    }
  } catch (e) { customColorOverrides = {}; }
  try {
    const list = JSON.parse(localStorage.getItem(CUSTOM_SWATCHES_KEY) || '[]');
    if (Array.isArray(list)) {
      customSwatches = [];
      for (const v of list) {
        const h = normalizeHexColor(v);
        if (h && !customSwatches.includes(h) && customSwatches.length < 16) customSwatches.push(h);
      }
    }
  } catch (e) { customSwatches = []; }
  try {
    const savedSchemes = JSON.parse(localStorage.getItem(CUSTOM_SCHEMES_KEY) || '[]');
    customColorSchemes = [];
    if (Array.isArray(savedSchemes)) {
      const seenNames = new Set();
      for (const item of savedSchemes) {
        if (!item || typeof item !== 'object') continue;
        const name = String(item.name || '').trim().replace(/\s+/g, ' ').slice(0, 20);
        if (!name || seenNames.has(name)) continue;
        const rawColors = item.colors && typeof item.colors === 'object' ? item.colors : {};
        const colors = {};
        for (const key of Object.keys(COLOR_TARGETS)) {
          const h = normalizeHexColor(rawColors[key]);
          if (h) colors[key] = h;
        }
        if (!Object.keys(colors).length) continue;
        seenNames.add(name);
        customColorSchemes.push({ name, colors, updatedAt: Number(item.updatedAt) || 0 });
        if (customColorSchemes.length >= 20) break;
      }
    }
  } catch (e) { customColorSchemes = []; }
}
function readComputedColorHex(key) {
  const info = COLOR_TARGETS[key];
  const root = document.documentElement;
  // 读取软件主题原本的文字颜色，避免被当前预览/已保存的自定义文字色影响
  const activeClasses = Array.from(root.classList).filter((c) => c === 'custom-text-on' || c.indexOf('ct-on-') === 0);
  activeClasses.forEach((c) => root.classList.remove(c));
  let raw = '';
  try {
    const el = document.querySelector(info.sample) || document.body;
    raw = getComputedStyle(el).color || '';
  } catch (e) {}
  activeClasses.forEach((c) => root.classList.add(c));
  const normalized = normalizeHexColor(raw);
  if (normalized) return normalized;
  const m = raw.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (m) return rgbToHex(m[1], m[2], m[3]);
  return '#F7EDE2';
}
function drawColorCanvases() {
  const sv = $('colorSV'), hue = $('colorHue');
  if (sv && sv.getContext) {
    const ctx = sv.getContext('2d');
    const w = sv.width, h = sv.height;
    const pure = hsvToRgb(colorPicker.h, 100, 100);
    ctx.fillStyle = rgbToHex(pure.r, pure.g, pure.b);
    ctx.fillRect(0, 0, w, h);
    const gx = ctx.createLinearGradient(0, 0, w, 0);
    gx.addColorStop(0, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gx; ctx.fillRect(0, 0, w, h);
    const gy = ctx.createLinearGradient(0, 0, 0, h);
    gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = gy; ctx.fillRect(0, 0, w, h);
    const px = (colorPicker.s / 100) * w, py = (1 - colorPicker.v / 100) * h;
    ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  if (hue && hue.getContext) {
    const ctx = hue.getContext('2d');
    const w = hue.width, h = hue.height;
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 6; i++) {
      const rgb = hsvToRgb(i * 60, 100, 100);
      grad.addColorStop(i / 6, rgbToHex(rgb.r, rgb.g, rgb.b));
    }
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    const x = (colorPicker.h / 360) * w;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 3, 2, 6, h - 4, 2) : ctx.rect(x - 3, 2, 6, h - 4);
    ctx.fill(); ctx.stroke();
  }
}
function syncColorPickerInputs() {
  const rgb = hsvToRgb(colorPicker.h, colorPicker.s, colorPicker.v);
  const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
  colorPicker.hex = hex;
  colorPicker.updating = true;
  const setVal = (id, val) => { const el = $(id); if (el) el.value = val; };
  setVal('colorInputR', rgb.r); setVal('colorInputG', rgb.g); setVal('colorInputB', rgb.b);
  setVal('colorInputH', colorPicker.h); setVal('colorInputS', colorPicker.s); setVal('colorInputV', colorPicker.v);
  setVal('colorHexInput', hex);
  if ($('colorHexPreview')) $('colorHexPreview').textContent = hex;
  if ($('colorPreviewOld')) $('colorPreviewOld').style.background = colorPicker.originalHex;
  if ($('colorPreviewNew')) $('colorPreviewNew').style.background = hex;
  colorPicker.updating = false;
  drawColorCanvases();
  setRootColorVar(colorPicker.target, adaptCustomTextColorForTheme(hex, colorPicker.target));
  document.documentElement.classList.add('custom-text-on', 'ct-on-' + colorPicker.target);
}
function setPickerFromRgb(r, g, b) {
  const hsv = rgbToHsv(r, g, b);
  colorPicker.h = hsv.h; colorPicker.s = hsv.s; colorPicker.v = hsv.v;
  syncColorPickerInputs();
}
function setPickerFromHex(hex) {
  const n = normalizeHexColor(hex);
  if (!n) return false;
  const rgb = hexToRgb(n);
  setPickerFromRgb(rgb.r, rgb.g, rgb.b);
  return true;
}
function loadPickerTarget(target, keepOriginal) {
  colorPicker.target = COLOR_TARGETS[target] ? target : 'all';
  const sel = $('colorTargetSel');
  if (sel) sel.value = colorPicker.target;
  applyCustomColors();
  let hex = normalizeHexColor(customColorOverrides[colorPicker.target] || '');
  if (!hex) hex = readComputedColorHex(colorPicker.target);
  if (!keepOriginal) colorPicker.originalHex = hex;
  setPickerFromHex(hex);
}
function renderColorSwatches() {
  const box = $('colorSwatches');
  if (!box) return;
  if (!customSwatches.length) {
    box.innerHTML = '<span class="muted" style="font-size:11px">还没有保存的颜色，点上方「保存当前色」添加</span>';
    return;
  }
  box.innerHTML = customSwatches.map((h, i) =>
    '<span class="color-swatch" data-swatch-index="' + i + '" style="background:' + h + '" title="点击使用 ' + h + '"></span>'
  ).join('');
}
function collectCurrentSchemeColors() {
  const colors = {};
  for (const key of Object.keys(COLOR_TARGETS)) {
    const saved = normalizeHexColor(customColorOverrides[key] || '');
    if (saved) colors[key] = saved;
  }
  const currentHex = normalizeHexColor(colorPicker.hex);
  if (currentHex && COLOR_TARGETS[colorPicker.target]) colors[colorPicker.target] = currentHex;
  return colors;
}
function renderColorSchemes() {
  const box = $('colorSchemes');
  if (!box) return;
  box.innerHTML = '';
  if (!customColorSchemes.length) {
    const empty = document.createElement('span');
    empty.className = 'color-schemes-empty';
    empty.textContent = '还没有保存的方案：调好文字颜色后输入名称，点「保存方案」即可整套保存';
    box.appendChild(empty);
    return;
  }
  customColorSchemes.forEach((scheme, idx) => {
    const row = document.createElement('div');
    row.className = 'color-scheme-item';
    const dots = document.createElement('span');
    dots.className = 'color-scheme-dots';
    const keys = Object.keys(COLOR_TARGETS).filter((k) => scheme.colors && scheme.colors[k]);
    for (const key of keys.slice(0, 6)) {
      const dot = document.createElement('i');
      dot.style.background = scheme.colors[key];
      dot.title = COLOR_TARGETS[key].label + ' ' + scheme.colors[key];
      dots.appendChild(dot);
    }
    const name = document.createElement('span');
    name.className = 'color-scheme-name';
    name.textContent = scheme.name;
    name.title = scheme.name + ' · 共 ' + keys.length + ' 项文字颜色';
    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'btn-mini color-scheme-apply';
    applyBtn.dataset.schemeIndex = String(idx);
    applyBtn.textContent = '应用';
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-mini color-scheme-del';
    delBtn.dataset.schemeIndex = String(idx);
    delBtn.textContent = '删除';
    row.append(dots, name, applyBtn, delBtn);
    box.appendChild(row);
  });
}
function saveCurrentColorScheme() {
  const input = $('colorSchemeName');
  const name = String((input && input.value) || '').trim().replace(/\s+/g, ' ').slice(0, 20);
  if (!name) {
    showToast('请先输入方案名称');
    if (input) input.focus();
    return;
  }
  const colors = collectCurrentSchemeColors();
  if (!Object.keys(colors).length) { showToast('当前没有可保存的文字颜色'); return; }
  const existing = customColorSchemes.findIndex((s) => s.name === name);
  if (existing >= 0) {
    customColorSchemes[existing] = { name, colors, updatedAt: Date.now() };
    persistCustomColors();
    renderColorSchemes();
    if (input) input.value = '';
    showToast('已更新方案「' + name + '」');
    return;
  }
  if (customColorSchemes.length >= 20) { showToast('自定义方案最多保存 20 个，请先删除不用的方案'); return; }
  customColorSchemes.unshift({ name, colors, updatedAt: Date.now() });
  persistCustomColors();
  renderColorSchemes();
  if (input) input.value = '';
  showToast('已保存方案「' + name + '」');
}
function openColorModal() {
  const modal = $('colorModal');
  if (!modal) return;
  modal.style.display = 'flex';
  try {
    applyCustomColors();
    renderColorSwatches();
    renderColorSchemes();
    const last = colorPicker.target;
    loadPickerTarget(last, false);
  } catch (err) {
    showToast('调色面板初始化失败：' + ((err && err.message) || '未知错误'));
  }
}
function closeColorModal() {
  const modal = $('colorModal');
  if (modal) modal.style.display = 'none';
  // 取消未保存的预览，回到已保存的文字颜色
  document.documentElement.classList.remove('custom-text-on');
  Object.keys(COLOR_TARGETS).forEach((k) => document.documentElement.classList.remove('ct-on-' + k));
  applyCustomColors();
}
function bindColorCanvasDrag(canvas, onMove) {
  if (!canvas) return;
  const handle = (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    onMove(x / rect.width, y / rect.height);
  };
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    colorPicker.dragging = canvas.id;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    handle(e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (colorPicker.dragging !== canvas.id) return;
    handle(e);
  });
  const end = (e) => {
    if (colorPicker.dragging === canvas.id) colorPicker.dragging = '';
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
}
function initColorPickerUI() {
  loadCustomColorPrefs();
  applyCustomColors();
  if (colorPickerBound) return;
  colorPickerBound = true;
  const btn = $('colorPickerBtn');
  if (btn) btn.addEventListener('click', openColorModal);
  if ($('colorModalClose')) $('colorModalClose').addEventListener('click', closeColorModal);
  const modal = $('colorModal');
  if (modal) {
    modal.addEventListener('click', (e) => { if (e.target === modal) closeColorModal(); });
    modal.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeColorModal(); });
  }
  const targetSel = $('colorTargetSel');
  if (targetSel) targetSel.addEventListener('change', () => loadPickerTarget(targetSel.value, false));
  bindColorCanvasDrag($('colorSV'), (nx, ny) => {
    colorPicker.s = Math.round(nx * 100);
    colorPicker.v = Math.round((1 - ny) * 100);
    syncColorPickerInputs();
  });
  bindColorCanvasDrag($('colorHue'), (nx) => {
    colorPicker.h = Math.max(0, Math.min(359, Math.round(nx * 360)));
    syncColorPickerInputs();
  });
  const bindNum = (id, apply) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => {
      if (colorPicker.updating) return;
      apply();
    });
  };
  bindNum('colorInputR', () => {
    const r = Number($('colorInputR').value) || 0, g = Number($('colorInputG').value) || 0, b = Number($('colorInputB').value) || 0;
    setPickerFromRgb(r, g, b);
  });
  bindNum('colorInputG', () => {
    const r = Number($('colorInputR').value) || 0, g = Number($('colorInputG').value) || 0, b = Number($('colorInputB').value) || 0;
    setPickerFromRgb(r, g, b);
  });
  bindNum('colorInputB', () => {
    const r = Number($('colorInputR').value) || 0, g = Number($('colorInputG').value) || 0, b = Number($('colorInputB').value) || 0;
    setPickerFromRgb(r, g, b);
  });
  const applyHsvInputs = () => {
    colorPicker.h = Math.max(0, Math.min(360, Number($('colorInputH').value) || 0));
    colorPicker.s = Math.max(0, Math.min(100, Number($('colorInputS').value) || 0));
    colorPicker.v = Math.max(0, Math.min(100, Number($('colorInputV').value) || 0));
    syncColorPickerInputs();
  };
  bindNum('colorInputH', applyHsvInputs);
  bindNum('colorInputS', applyHsvInputs);
  bindNum('colorInputV', applyHsvInputs);
  const hexInput = $('colorHexInput');
  if (hexInput) {
    hexInput.addEventListener('input', () => {
      if (colorPicker.updating) return;
      const n = normalizeHexColor(hexInput.value);
      if (n) setPickerFromHex(n);
    });
    hexInput.addEventListener('blur', () => {
      const n = normalizeHexColor(hexInput.value);
      if (n) setPickerFromHex(n); else syncColorPickerInputs();
    });
  }
  if ($('colorApplyBtn')) $('colorApplyBtn').addEventListener('click', () => {
    const hex = normalizeHexColor(colorPicker.hex);
    if (!hex) { showToast('颜色格式无效'); return; }
    customColorOverrides[colorPicker.target] = hex;
    applyCustomColors();
    persistCustomColors();
    colorPicker.originalHex = hex;
    if ($('colorPreviewOld')) $('colorPreviewOld').style.background = hex;
    showToast('已应用「' + COLOR_TARGETS[colorPicker.target].label + '」：' + hex);
  });
  if ($('colorResetTargetBtn')) $('colorResetTargetBtn').addEventListener('click', () => {
    delete customColorOverrides[colorPicker.target];
    applyCustomColors();
    persistCustomColors();
    loadPickerTarget(colorPicker.target, false);
    showToast('已恢复「' + COLOR_TARGETS[colorPicker.target].label + '」默认颜色');
  });
  if ($('colorResetAllBtn')) $('colorResetAllBtn').addEventListener('click', () => {
    customColorOverrides = {};
    applyCustomColors();
    persistCustomColors();
    loadPickerTarget(colorPicker.target, false);
    showToast('已恢复全部默认颜色');
  });
  if ($('colorSaveSwatchBtn')) $('colorSaveSwatchBtn').addEventListener('click', () => {
    const hex = normalizeHexColor(colorPicker.hex);
    if (!hex) return;
    if (customSwatches.includes(hex)) { showToast('色板里已经有这个颜色了'); return; }
    customSwatches.unshift(hex);
    if (customSwatches.length > 16) customSwatches.length = 16;
    persistCustomColors();
    renderColorSwatches();
    showToast('已保存到自定义色板：' + hex);
  });
  const swBox = $('colorSwatches');
  if (swBox) swBox.addEventListener('click', (e) => {
    const item = e.target.closest('[data-swatch-index]');
    if (!item) return;
    const hex = customSwatches[Number(item.dataset.swatchIndex) || 0];
    if (hex) setPickerFromHex(hex);
  });
  if ($('colorSaveSchemeBtn')) $('colorSaveSchemeBtn').addEventListener('click', saveCurrentColorScheme);
  const schemeNameInput = $('colorSchemeName');
  if (schemeNameInput) {
    schemeNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); saveCurrentColorScheme(); }
    });
  }
  const schemeBox = $('colorSchemes');
  if (schemeBox) schemeBox.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-scheme-index]');
    if (!btn) return;
    const scheme = customColorSchemes[Number(btn.dataset.schemeIndex) || 0];
    if (!scheme) return;
    if (btn.classList.contains('color-scheme-apply')) {
      customColorOverrides = {};
      for (const key of Object.keys(COLOR_TARGETS)) {
        const h = normalizeHexColor(scheme.colors && scheme.colors[key]);
        if (h) customColorOverrides[key] = h;
      }
      applyCustomColors();
      persistCustomColors();
      loadPickerTarget(colorPicker.target, false);
      showToast('已应用方案「' + scheme.name + '」（共 ' + Object.keys(customColorOverrides).length + ' 项文字颜色）');
    } else if (btn.classList.contains('color-scheme-del')) {
      const schemeName = scheme.name;
      let ok = true;
      try {
        if (api && api.confirmDialog) ok = await api.confirmDialog('确定删除自定义方案「' + schemeName + '」吗？\n删除后不影响当前已经应用的颜色。');
      } catch (err) {}
      if (!ok) return;
      const at = customColorSchemes.findIndex((s) => s.name === schemeName);
      if (at < 0) return;
      customColorSchemes.splice(at, 1);
      persistCustomColors();
      renderColorSchemes();
      showToast('已删除方案「' + schemeName + '」');
    }
  });
}

async function init() {
  // 先应用语言与版本号（避免界面闪烁）
  try {
    const info0 = await api.getAppInfo();
    if (info0) {
      appVersion = info0.version || appVersion;
      currentLang = info0.language || 'zh-CN';
      window.__applyI18n(currentLang);
      const badge = $('versionBadge');
      if (badge) badge.textContent = window.__t('versionLabel') + '：V' + appVersion;
    }
  } catch (e) {}

  renderPresets();

  // 标签页切换
  const tabNav = $('tabNav');
  if (tabNav) {
    tabNav.addEventListener('click', async (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      const tab = btn.dataset.tab;
      // V6.0.41：软件启动后 5 秒内“队友大招”页签显示“正在连接中”且不允许点击
      if (tab === 'allyult' && isAllyTabStartupLocked()) {
        showToast(window.__t ? window.__t('tab.connecting') : '正在连接中');
        return;
      }
      // V6.0.33：未检测到真实联网时，队友大招页签点不进去（后端同样会拒绝所有操作）
      if (tab === 'allyult') {
        let online = false;
        try { const nr = await api.probeNetwork(); online = !!(nr && nr.online); } catch (err) {}
        if (!online) {
          showToast(window.__t('net.requiredAlly'));
          return;
        }
        try { await allyRefresh(); } catch (err) {}
      }
      tabNav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-panel').forEach((p) => {
        p.classList.toggle('active', p.id === 'tab-' + tab);
      });
      if (tab === 'music') maybeAutoPlayMusic();  // 首次点开音乐自动播放一次
    });
  }

  // 魔兽常用：二级标签（消延迟 / 拉视野 / 技能CD / 防崩溃）
  const mhCommonNav = $('mhCommonNav');
  if (mhCommonNav) {
    mhCommonNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.subtab-btn');
      if (!btn) return;
      const sub = btn.dataset.subtab;
      mhCommonNav.querySelectorAll('.subtab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('#tab-mhcommon .subtab-panel').forEach((p) => {
        p.classList.toggle('active', p.id === 'tab-' + sub);
      });
    });
  }
  initAllyUltUI();
  initSecurityWarningUI();
  initMeritCredentialUI();
  initMeritShopUI();
  initColorPickerUI();
  initMedalShowcaseUI();

  // 插件开关（消延迟/技能CD/防崩溃/拉视野）：与显蓝一致的标题行开关体验
  const pluginSwitchLabels = { mhcd: '消延迟', skillcd: '技能CD', anticrash: '防崩溃', camera: '拉视野' };
  ['mhcd', 'skillcd', 'anticrash', 'camera'].forEach((id) => {
    const sw = $(id + 'Switch');
    if (!sw) return;
    let busy = false;
    const togglePlugin = async () => {
      if (busy) return;
      busy = true;
      sw.style.pointerEvents = 'none';
      try {
        const st = await api.getStatus();
        const on = !!(st && st.plugins && st.plugins[id]);
        // 开关开着但当前魔兽目录没有插件文件（换路径/重装后）：点一下是重新部署，而不是把开关关掉
        let needRepair = false;
        if (on && st && st.health && Array.isArray(st.health.items)) {
          const it = st.health.items.find((x) => x.key === id);
          if (it && !it.effective) needRepair = true;
        }
        const r = (on && !needRepair) ? await api.removePlugin(id) : await api.enablePlugin(id);
        if (r && r.ok) {
          const label = pluginSwitchLabels[id] || id;
          showToast(label + (r.enabled ? '已开启' : '已关闭'));
          try { const s = await api.getStatus(); if (s) renderStatus(s); } catch (e) {}
        } else {
          showToast(r && r.error ? r.error : '操作失败');
        }
      } catch (e) {
        showToast('操作失败');
      }
      sw.style.pointerEvents = '';
      busy = false;
    };
    sw.addEventListener('click', togglePlugin);
    sw.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePlugin(); }
    });
  });

  // 插件生效提醒：一键修复 / 忽略（换路径、重装魔兽后插件没跟着部署时出现）
  const alertFixBtn = $('pluginAlertFixBtn');
  const alertAckBtn = $('pluginAlertAckBtn');
  if (alertFixBtn) {
    alertFixBtn.addEventListener('click', async () => {
      alertFixBtn.disabled = true;
      try {
        const r = await api.repairPlugins();
        if (r && r.ok) {
          showToast(window.__t('health.fixed'));
          try { const s = await api.getStatus(); if (s) renderStatus(s); } catch (e) {}
        } else {
          showToast('修复失败，请检查魔兽是否运行中');
        }
      } catch (e) { showToast('修复失败，请检查魔兽是否运行中'); }
      alertFixBtn.disabled = false;
    });
  }
  if (alertAckBtn) {
    alertAckBtn.addEventListener('click', async () => {
      try {
        await api.ackPluginAlert();
        try { const s = await api.getStatus(); if (s) renderStatus(s); } catch (e) {}
      } catch (e) {}
    });
  }

  // 血条优化：一键优化 / 删除优化（双按钮，共享 30 秒冷却，防止反复删除/启用）
  const hbEnable = $('healthbarEnableBtn');
  const hbRemove = $('healthbarRemoveBtn');
  const hbBtns = [hbEnable, hbRemove].filter(Boolean);
  const restoreHbText = () => {
    if (hbEnable) hbEnable.textContent = window.__t('healthbar.enable');
    if (hbRemove) hbRemove.textContent = window.__t('healthbar.remove');
  };
  if (hbEnable) hbEnable.addEventListener('click', async () => {
    const left = cooldownLeft('healthbar');
    if (left > 0) { showToast(`为了魔兽争霸3稳定运行，请 ${left} 秒后再操作`); return; }
    hbEnable.disabled = true;
    const orig = hbEnable.textContent;
    hbEnable.textContent = '正在处理…';
    let succeeded = false;
    try {
      const r = await api.enablePlugin('healthbar');
      // 必须后端确认真正写入成功（r.enabled=true）才算成功，避免“提示已开启但状态仍是未开启”并误进冷却
      if (r && r.ok && r.enabled !== false) {
        showToast('血条优化已开启');
        succeeded = true;
        try { const s = await api.getStatus(); if (s) renderStatus(s); } catch (e) {}
      } else {
        showToast((r && r.error) || '血条优化未能开启，请检查魔兽目录是否可写');
      }
    } catch (e) { showToast('操作失败'); }
    if (hbEnable.textContent === '正在处理…') hbEnable.textContent = orig;
    if (succeeded) {
      startCooldown('healthbar', hbBtns, restoreHbText);
    } else {
      restoreHbText();
      hbBtns.forEach((b) => { b.disabled = false; delete b.dataset.cooling; });
    }
  });
  if (hbRemove) hbRemove.addEventListener('click', async () => {
    const left = cooldownLeft('healthbar');
    if (left > 0) { showToast(`为了魔兽争霸3稳定运行，请 ${left} 秒后再操作`); return; }
    hbRemove.disabled = true;
    let succeeded = false;
    try {
      const r = await api.removePlugin('healthbar');
      if (r && r.ok && r.enabled !== true) {
        showToast('血条优化已关闭');
        succeeded = true;
        try { const s = await api.getStatus(); if (s) renderStatus(s); } catch (e) {}
      } else {
        showToast((r && r.error) || '血条优化未能关闭，请重试');
      }
    } catch (e) { showToast('操作失败'); }
    if (succeeded) {
      startCooldown('healthbar', hbBtns, restoreHbText);
    } else {
      restoreHbText();
      hbBtns.forEach((b) => { b.disabled = false; delete b.dataset.cooling; });
    }
  });

  // 恢复配置
  try {
    const cfg = await api.getConfig();
    currentColor = cfg.manaColor || '2F6BFF';
    $('heightSlider').value = cfg.manaHeight || 100;
    $('heightValue').textContent = (cfg.manaHeight || 100) + '%';
    updateColorUI();
  } catch (e) {}

  // 取色器
  $('colorPicker').addEventListener('input', (e) => {
    const hex = e.target.value.replace('#', '').toUpperCase();
    $('colorPreview').style.background = '#' + hex;
  });
  $('colorPicker').addEventListener('change', (e) => {
    const hex = e.target.value.replace('#', '').toUpperCase();
    applyColor(hex);
  });

  // 高度滑块
  $('heightSlider').addEventListener('input', (e) => {
    $('heightValue').textContent = e.target.value + '%';
  });
  $('heightSlider').addEventListener('change', async (e) => {
    if (war3Running) { showBlocked(); return; }
    const h = parseInt(e.target.value, 10);
    const r = await api.setHeight(h);
    if (r && r.error) showError(r.error);
  });

  // 状态推送
  api.onStatusUpdate((d) => renderStatus(d));

  // 强制关闭魔兽（清理僵尸/残留进程，恢复"未运行"状态）
  const killBtn = $('killWar3Btn');
  if (killBtn) {
    killBtn.addEventListener('click', async () => {
      killBtn.disabled = true;
      killBtn.textContent = '正在关闭…';
      try {
        const r = await api.killWar3();
        showToast(r && r.message ? r.message : '已强制关闭');
        // 立即刷新状态
        try {
          const status = await api.getStatus();
          renderStatus(status);
        } catch (e) {}
      } catch (e) {
        showToast('关闭失败');
      }
      killBtn.disabled = false;
      killBtn.textContent = '强制关闭魔兽争霸3';
    });
  }

  // 开机自动启动开关
  const autoStartSwitch = $('autoStartSwitch');
  if (autoStartSwitch) {
    const renderAutoStart = (enabled) => {
      autoStartSwitch.classList.toggle('on', enabled);
      autoStartSwitch.setAttribute('aria-checked', enabled ? 'true' : 'false');
    };
    // 读取当前状态
    try {
      const r = await api.getAutoStart();
      if (r && r.ok) renderAutoStart(r.enabled);
    } catch (e) {}
    const toggleAutoStart = async () => {
      autoStartSwitch.style.pointerEvents = 'none';
      try {
        const cur = await api.getAutoStart();
        const next = !(cur && cur.enabled);
        const r = await api.setAutoStart(next);
        if (r && r.ok) {
          renderAutoStart(next);
          showToast(next ? '已开启开机自动启动' : '已关闭开机自动启动');
        } else {
          showToast(r && r.error ? r.error : '设置失败');
        }
      } catch (e) {
        showToast('设置失败');
      }
      autoStartSwitch.style.pointerEvents = '';
    };
    autoStartSwitch.addEventListener('click', toggleAutoStart);
    autoStartSwitch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleAutoStart(); }
    });
  }

  // 显蓝总开关（关闭后清理显蓝文件、不再注入；颜色/高度设置同时锁定）
  const manaSwitch = $('manaSwitch');
  if (manaSwitch) {
    let manaBusy = false;
    const toggleMana = async () => {
      if (manaBusy) return;
      manaBusy = true;
      manaSwitch.style.pointerEvents = 'none';
      try {
        const cfg = await api.getConfig();
        const cur = !(cfg && cfg.manaEnabled === false);
        const next = !cur;
        const r = await api.setManaEnabled(next);
        if (r && r.ok) {
          showToast(next ? '显蓝已开启' : ((r && r.needRestart) ? '显蓝已关闭，请退出并重新启动魔兽争霸3后生效' : '显蓝已关闭'));
          try { const s = await api.getStatus(); if (s) renderStatus(s); } catch (e) {}
        } else {
          showToast(r && r.error ? r.error : '设置失败');
        }
      } catch (e) {
        showToast('设置失败');
      }
      manaSwitch.style.pointerEvents = '';
      manaBusy = false;
    };
    manaSwitch.addEventListener('click', toggleMana);
    manaSwitch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMana(); }
    });
  }

  // 显血总开关
  const hpSwitch = $('hpSwitch');
  if (hpSwitch) {
    let hpBusy = false;
    const toggleHp = async () => {
      if (hpBusy) return;
      hpBusy = true;
      hpSwitch.style.pointerEvents = 'none';
      try {
        const cfg = await api.getConfig();
        const cur = cfg && cfg.hpEnabled === true;
        const next = !cur;
        const r = await api.setHpEnabled(next);
        if (r && r.ok) {
          showToast(next ? '显血已开启' : '显血已关闭');
          try { const s = await api.getStatus(); if (s) renderStatus(s); } catch (e) {}
        } else {
          showToast(r && r.error ? r.error : '设置失败');
        }
      } catch (e) {
        showToast('设置失败');
      }
      hpSwitch.style.pointerEvents = '';
      hpBusy = false;
    };
    hpSwitch.addEventListener('click', toggleHp);
    hpSwitch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleHp(); }
    });
  }

  // 显蓝冲突检测按钮：默认开启；开启前先提示用户影响
  const conflictBtn = $('manaConflictBtn');
  if (conflictBtn) {
    let conflictBusy = false;
    const toggleConflict = async () => {
      if (conflictBusy) return;
      conflictBusy = true;
      conflictBtn.style.pointerEvents = 'none';
      try {
        const cfg = await api.getConfig();
        const cur = !(cfg && cfg.manaConflictAutoClose === false);
        const next = !cur;
        if (next) {
          const ok = await confirmManaConflictEnable();
          if (!ok) {
            conflictBtn.style.pointerEvents = '';
            conflictBusy = false;
            return;
          }
        }
        const r = await api.setManaConflictAutoClose(next);
        if (r && r.ok) {
          showToast(next ? '显蓝冲突检测已开启' : '显蓝冲突检测已关闭');
          try { const s = await api.getStatus(); if (s) renderStatus(s); } catch (e) {}
        } else {
          showToast(r && r.error ? r.error : '设置失败');
        }
      } catch (e) {
        showToast('设置失败');
      }
      conflictBtn.style.pointerEvents = '';
      conflictBusy = false;
    };
    conflictBtn.addEventListener('click', toggleConflict);
  }

  // 初次加载状态
  try {
    const status = await api.getStatus();
    renderStatus(status);
  } catch (e) {}

  initContactFeatures();
  initResources();
  await restoreTabOrder();
  initTabDrag();
  initLiveMonitor();
  initLiveNotifySwitch();
  initLiveMilestoneSwitch();
  initShowViewersSwitch();
  initHideLiveUrlBtn();
  initLiveRecommend();
  initVideoList();
  initBrandLink();
  initAuthorSocials();
  initKeybindTutorial();
  initKeybindContextMenu();
  initRecord();
  initContributeCard();
  initSettings();
  initMusic();
  initAi();
  initUpgradeBanner();
  initDetectionToggle();
  initPerf();
  initDisclaimer();
  initTrash();
  initKeybind();
  initTimer();
  initExtraHotkeys();
  initBackToTop();
  checkForceUpdateOnStartup();
  // 启动缓冲：至少显示 250ms 后淡出，避免一闪而过，同时缩短启动等待
  setTimeout(hideBootSplash, Math.max(0, 250 - (Date.now() - BOOT_START)));
}

// ===== 设置中心（V6.0.1 新增） =====
function renderMinimizeTray(enabled) {
  const s = $('minimizeTraySwitch');
  if (s) { s.classList.toggle('on', !!enabled); s.setAttribute('aria-checked', enabled ? 'true' : 'false'); }
}
function renderSettingsAutoStart(enabled) {
  const s = $('settingsAutoStartSwitch');
  if (s) { s.classList.toggle('on', !!enabled); s.setAttribute('aria-checked', enabled ? 'true' : 'false'); }
}
function syncMainAutoStart(enabled) {
  const s = $('autoStartSwitch');
  if (s) { s.classList.toggle('on', !!enabled); s.setAttribute('aria-checked', enabled ? 'true' : 'false'); }
}
function openSettings() {
  api.getAppInfo().then((info) => {
    if (!info) return;
    renderLanguageOptions(info.language || 'zh-CN');
    renderMinimizeTray(info.minimizeToTray);
  });
  api.getAutoStart().then((r) => { if (r && r.ok) renderSettingsAutoStart(r.enabled); }).catch(() => {});
  const m = $('settingsModal');
  if (m) m.style.display = 'flex';
}
function closeSettings() { const m = $('settingsModal'); if (m) m.style.display = 'none'; }
function openTutorial() {
  const c = $('tutorialContent');
  if (c) c.textContent = window.__t('tutorial.content');
  const m = $('tutorialModal');
  if (m) m.style.display = 'flex';
}
function closeTutorial() { const m = $('tutorialModal'); if (m) m.style.display = 'none'; }

async function checkUpdateNow() {
  const btn = $('checkUpdateBtn');
  btn.disabled = true;
  const orig = btn.textContent;
  btn.textContent = window.__t('update.checking');
  try {
    const r = await api.checkUpdate();
    if (r && r.ok) {
      if (r.forceUpdate) {
        showForceUpdate(r);
      } else if (r.hasUpdate) {
        showToast(window.__t('update.found', { version: r.latest }));
        if (r.downloadUrl) {
          const confirm = await api.confirmDialog(window.__t('update.found', { version: r.latest }) + '\n' + window.__t('update.currentIs', { current: r.current }) + '\n\n' + (r.notes || ''));
          if (confirm && confirm.ok) api.openExternal(r.downloadUrl);
        }
      } else {
        showToast(window.__t('update.nonew', { version: r.current }));
      }
    } else {
      showToast(window.__t('update.failed'));
    }
  } catch (e) {
    showToast(window.__t('update.failed'));
  }
  btn.disabled = false;
  btn.textContent = orig;
}

// 强制更新遮罩：版本低于 minVersion 时阻止使用，必须升级或退出
// 备用下载/查看链接（网盘失效或无法下载时兜底，可点击打开、可复制）
const FORCE_BACKUP_LINKS = [
  { name: '腾讯文档', url: 'https://docs.qq.com/doc/DTUtucnRQRWV6cXRW' },
  { name: '飞书文档', url: 'https://my.feishu.cn/wiki/OZH0wmRoVi0wGikdcLTcBqT560f?from=from_copylink' },
];
let forceUpdateShown = false;
function showForceUpdate(r) {
  if (forceUpdateShown) return;
  forceUpdateShown = true;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay force-update-overlay';
  const minV = r.minVersion || r.latest || '';
  const notes = (r.notes || '').trim();
  const backupRows = FORCE_BACKUP_LINKS.map((l) => `
    <div class="force-backup-row">
      <a class="force-link" href="${escapeHtml(l.url)}" data-url="${escapeHtml(l.url)}">${escapeHtml(l.name)}</a>
      <button class="btn-mini force-copy-btn" type="button" data-url="${escapeHtml(l.url)}">${escapeHtml(window.__t('forceUpdate.copy'))}</button>
    </div>`).join('');
  overlay.innerHTML = `
    <div class="modal-box modal-box-wide force-update-box">
      <div class="modal-title">${escapeHtml(window.__t('forceUpdate.title'))}</div>
      <div class="modal-body">
        <p class="force-line">${escapeHtml(window.__t('forceUpdate.currentIs', { current: r.current }))}</p>
        <p class="force-line">${escapeHtml(window.__t('forceUpdate.minIs', { min: minV }))}</p>
        ${notes ? `<p class="force-notes">${escapeHtml(notes).replace(/\n/g, '<br>')}</p>` : ''}
        <p class="force-tip">${escapeHtml(window.__t('forceUpdate.tip'))}</p>
        <div class="force-backup">
          <div class="force-backup-title">${escapeHtml(window.__t('forceUpdate.backupTitle'))}</div>
          ${backupRows}
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn-mini modal-cancel" type="button" id="forceQuitBtn">${escapeHtml(window.__t('forceUpdate.quit'))}</button>
        <button class="btn btn-primary modal-ok" type="button" id="forceDownloadBtn">${escapeHtml(window.__t('forceUpdate.download'))}</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const dl = overlay.querySelector('#forceDownloadBtn');
  const quit = overlay.querySelector('#forceQuitBtn');
  if (dl) dl.addEventListener('click', () => { if (r.downloadUrl) api.openExternal(r.downloadUrl); });
  if (quit) quit.addEventListener('click', () => { api.quitApp(); });
  // 备用链接：点击在系统浏览器打开；「复制」按钮复制链接
  overlay.addEventListener('click', (e) => {
    const link = e.target.closest('.force-link');
    if (link) {
      e.preventDefault();
      const u = link.dataset.url;
      if (u) api.openExternal(u);
      return;
    }
    const copy = e.target.closest('.force-copy-btn');
    if (copy) {
      const u = copy.dataset.url;
      if (u) { api.copyText(u); showToast(window.__t('forceUpdate.copied')); }
    }
  });
}

// 启动时静默检查强制更新（命中则弹遮罩，不打扰正常更新提示）
async function checkForceUpdateOnStartup() {
  try {
    const r = await api.checkForceUpdate();
    if (r && r.ok && r.forceUpdate) showForceUpdate(r);
  } catch (e) {}
}

function updateDynamicTexts() {
  const badge = $('versionBadge');
  if (badge) badge.textContent = window.__t('versionLabel') + '：V' + appVersion;
  renderMusicList();
  updateNowPlaying();
  renderDetectionBtn();
  if (lastStatus) renderStatus(lastStatus);
}

// 高亮当前语言选项（铺开按钮列表）
function renderLanguageOptions(lang) {
  document.querySelectorAll('.language-option').forEach((opt) => {
    opt.classList.toggle('active', opt.dataset.lang === lang);
  });
}

function initSettings() {
  // 安装器选择的语言（主进程异步读取注册表后推送）
  api.onLanguageChanged((lang) => {
    if (!lang || lang === currentLang) return;
    currentLang = lang;
    window.__applyI18n(lang);
    renderLanguageOptions(lang);
    updateDynamicTexts();
  });

  const btn = $('settingsBtn');
  if (btn) btn.addEventListener('click', openSettings);
  const closeBtn = $('settingsCloseBtn');
  if (closeBtn) closeBtn.addEventListener('click', closeSettings);

  // 语言切换（铺开按钮列表，点击即选）
  renderLanguageOptions(currentLang);
  const langOpts = $('languageOptions');
  if (langOpts) {
    langOpts.addEventListener('click', async (e) => {
      const opt = e.target.closest('.language-option');
      if (!opt) return;
      const l = opt.dataset.lang;
      if (l === currentLang) return;
      await api.setLanguage(l);
      currentLang = l;
      window.__applyI18n(l);
      renderLanguageOptions(l);
      updateDynamicTexts();
    });
  }

  // 最小化到托盘开关
  const mtSwitch = $('minimizeTraySwitch');
  if (mtSwitch) {
    mtSwitch.addEventListener('click', async () => {
      const next = !mtSwitch.classList.contains('on');
      const r = await api.setMinimizeToTray(next);
      if (r && r.ok) renderMinimizeTray(next);
    });
  }

  // 设置里的开机自启开关（与主面板联动）
  const sas = $('settingsAutoStartSwitch');
  if (sas) {
    sas.addEventListener('click', async () => {
      const next = !sas.classList.contains('on');
      const r = await api.setAutoStart(next);
      if (r && r.ok) { renderSettingsAutoStart(next); syncMainAutoStart(next); }
    });
  }

  // 查看更新日志
  const changelogBtn = $('viewChangelogBtn');
  if (changelogBtn) changelogBtn.addEventListener('click', async () => {
    const r = await api.viewChangelog();
    if (r && r.ok === false) showToast('打开失败');
  });

  // 查看使用教程
  const tutorialBtn = $('viewTutorialBtn');
  if (tutorialBtn) tutorialBtn.addEventListener('click', openTutorial);
  const tutorialClose = $('tutorialCloseBtn');
  if (tutorialClose) tutorialClose.addEventListener('click', closeTutorial);

  // 检查更新
  const checkBtn = $('checkUpdateBtn');
  if (checkBtn) checkBtn.addEventListener('click', openDownloadDocs);

  // 点击遮罩关闭
  [$('settingsModal'), $('tutorialModal')].forEach((m) => {
    if (m) m.addEventListener('click', (e) => { if (e.target === m) m.style.display = 'none'; });
  });
}

// ===== 升级提示横幅（腾讯文档/飞书文档，10 秒冷却，打不开则显示链接） =====
const UPGRADE_LINKS = {
  tencent: 'https://docs.qq.com/doc/DTUtucnRQRWV6cXRW',
  feishu: 'https://my.feishu.cn/wiki/OZH0wmRoVi0wGikdcLTcBqT560f?from=from_copylink',
  tutorial: 'https://www.douyin.com/user/self?from_tab_name=main&modal_id=7719856700471332123&showSubTab=compilation',
};
const upgradeCooldown = {};
function initUpgradeBanner() {
  const bind = (btnId, key) => {
    const btn = $(btnId);
    if (!btn) return;
    btn.addEventListener('click', async () => {
      const until = upgradeCooldown[key] || 0;
      if (Date.now() < until) {
        showToast(`请 ${Math.ceil((until - Date.now()) / 1000)} 秒后再试`);
        return;
      }
      upgradeCooldown[key] = Date.now() + 10000; // 10 秒冷却，防止连点卡死
      const url = UPGRADE_LINKS[key];
      let r = null;
      try { r = await api.openExternal(url); } catch (e) {}
      if (!r || !r.ok) {
        // 没弹出浏览器：显示完整链接，让用户自己复制打开
        const el = $('upgradeLink');
        if (el) { el.textContent = url; el.style.display = 'inline-block'; }
        showToast('未能自动打开浏览器，请复制下方链接自行打开');
      }
    });
  };
  bind('upgradeTencentBtn', 'tencent');
  bind('upgradeFeishuBtn', 'feishu');
  bind('upgradeTutorialBtn', 'tutorial');
  const hideBtn = $('upgradeHideBtn');
  if (hideBtn) hideBtn.addEventListener('click', () => {
    const banner = $('upgradeBanner');
    if (banner) banner.style.display = 'none';
  });
}

// ===== 后台检测开关（一键停止检测，降低 CPU 占用） =====
let detectionEnabled = false;
function renderDetectionBtn() {
  const btn = $('detectionToggleBtn');
  if (!btn) return;
  btn.textContent = detectionEnabled ? window.__t('live.stopDetect') : window.__t('live.startDetect');
  const hint = $('detectionHint');
  if (hint) hint.style.display = detectionEnabled ? 'none' : 'block';
}
async function initDetectionToggle() {
  try {
    const info = await api.getAppInfo();
    if (info && typeof info.detectionEnabled === 'boolean') detectionEnabled = info.detectionEnabled;
  } catch (e) {}
  renderDetectionBtn();
  const btn = $('detectionToggleBtn');
  if (btn) btn.addEventListener('click', async () => {
    detectionEnabled = !detectionEnabled;
    let r = null;
    try { r = await api.setDetection(detectionEnabled); } catch (e) {}
    if (r && r.ok) {
      showToast(detectionEnabled ? '检测已开启' : '检测已关闭');
      // 开启后立刻刷新一次状态（关闭时主进程只返回缓存，绝不联网检测）
      if (detectionEnabled && typeof refreshLiveRoomsFn === 'function') refreshLiveRoomsFn();
    } else {
      detectionEnabled = !detectionEnabled; // 失败回滚
    }
    renderDetectionBtn();
  });
}

// ===== 性能诊断 =====
function renderPerfTable(stats) {
  const wrap = $('perfTable');
  if (!wrap) return;
  wrap.innerHTML = '';
  const order = ['pollWar3', 'guardYYDirs', 'pollLiveRooms'];
  for (const key of order) {
    const s = stats[key];
    if (!s) continue;
    const row = document.createElement('div');
    row.className = 'perf-row' + (s.avgMs >= 100 ? ' perf-row-hot' : '');
    const name = document.createElement('span');
    name.className = 'perf-row-name';
    name.textContent = s.label;
    const interval = document.createElement('span');
    interval.className = 'perf-row-interval';
    interval.textContent = s.interval;
    const stat = document.createElement('span');
    stat.className = 'perf-row-stat';
    stat.textContent = `调用 ${s.count} 次 · 平均 ${s.avgMs}ms · 上次 ${s.lastMs}ms`;
    row.appendChild(name);
    row.appendChild(interval);
    row.appendChild(stat);
    wrap.appendChild(row);
  }
}
async function openPerfModal() {
  const modal = $('perfModal');
  if (modal) modal.style.display = 'flex';
  try {
    const r = await api.getPerfStats();
    if (r && r.ok) {
      renderPerfTable(r.stats || {});
      const sum = $('perfSummary');
      if (sum) sum.textContent = `直播检测：${r.detectionEnabled ? '已开启' : '已关闭（默认不检测）'} · 数据为本次启动以来累计`;
    }
  } catch (e) {}
}
function initPerf() {
  const btn = $('viewPerfBtn');
  if (btn) btn.addEventListener('click', openPerfModal);
  const close = $('perfCloseBtn');
  if (close) close.addEventListener('click', () => { const m = $('perfModal'); if (m) m.style.display = 'none'; });
}

// 检查更新按钮：直接打开腾讯文档 + 飞书文档下载页（与升级横幅同一套链接，10 秒冷却，防连点）
async function openDownloadDocs() {
  const key = 'checkupdate';
  const until = upgradeCooldown[key] || 0;
  if (Date.now() < until) {
    showToast(`请 ${Math.ceil((until - Date.now()) / 1000)} 秒后再试`);
    return;
  }
  upgradeCooldown[key] = Date.now() + 10000;
  let ok1 = false, ok2 = false;
  try { const r = await api.openExternal(UPGRADE_LINKS.tencent); ok1 = !!(r && r.ok); } catch (e) {}
  try { const r = await api.openExternal(UPGRADE_LINKS.feishu); ok2 = !!(r && r.ok); } catch (e) {}
  const el = $('checkUpdateLink');
  if (ok1 || ok2) {
    if (el) el.style.display = 'none';
    showToast('已打开下载页');
  } else {
    if (el) {
      el.textContent = UPGRADE_LINKS.tencent + '  |  ' + UPGRADE_LINKS.feishu;
      el.style.display = 'block';
    }
    showToast('未能打开浏览器，请复制下方链接自行打开');
  }
}

// ===== 免责声明 =====
function openDisclaimer() {
  const m = $('disclaimerModal');
  if (m) m.style.display = 'flex';
}
function initDisclaimer() {
  const closeBtn = $('disclaimerAgreeBtn');
  if (closeBtn) closeBtn.addEventListener('click', () => {
    const m = $('disclaimerModal');
    if (m) m.style.display = 'none';
  });
  const btn = $('viewDisclaimerBtn');
  if (btn) btn.addEventListener('click', openDisclaimer);
}

// ===== 改键 =====
const VK_NAMES = {
  8:'Backspace', 9:'Tab', 13:'Enter', 16:'Shift', 17:'Ctrl', 18:'Alt', 20:'CapsLock',
  27:'Esc', 32:'Space', 37:'←', 38:'↑', 39:'→', 40:'↓', 45:'Insert', 46:'Delete',
  48:'0', 49:'1', 50:'2', 51:'3', 52:'4', 53:'5', 54:'6', 55:'7', 56:'8', 57:'9',
  65:'A', 66:'B', 67:'C', 68:'D', 69:'E', 70:'F', 71:'G', 72:'H', 73:'I', 74:'J', 75:'K', 76:'L', 77:'M',
  78:'N', 79:'O', 80:'P', 81:'Q', 82:'R', 83:'S', 84:'T', 85:'U', 86:'V', 87:'W', 88:'X', 89:'Y', 90:'Z',
  96:'Num0', 97:'Num1', 98:'Num2', 99:'Num3', 100:'Num4', 101:'Num5', 102:'Num6', 103:'Num7', 104:'Num8', 105:'Num9',
  112:'F1', 113:'F2', 114:'F3', 115:'F4', 116:'F5', 117:'F6', 118:'F7', 119:'F8', 120:'F9', 121:'F10', 122:'F11', 123:'F12',
  186:';', 187:'=', 188:',', 189:'-', 190:'.', 191:'/', 192:'`', 219:'[', 220:'\\', 221:']', 222:"'"
};
const VK_CODES = Object.keys(VK_NAMES).map(Number).sort((a, b) => a - b);
// 绝不能用于改键的键：
// 37-40 = 方向键（用户明确要求全部禁用）
// 13/46/91/92 = Enter、Delete、Win（删除行/系统保留，之前已明确禁用）
// 其余键（Backspace、Tab、Shift、Ctrl、Alt、CapsLock、Insert、Esc、Space 等）都允许改键。
const VK_FORBIDDEN = [13, 37, 38, 39, 40, 46, 91, 92];

// 延时标记：配置文件里沿用加加助手的 -1..-9 内部编码，界面显示成人类可读的毫秒
// -1=20ms -2=40ms -3=100ms -4=200ms -5=300ms -6=400ms -7=1s -8=2s -9=3s
const DELAY_CODE_TO_LABEL = {
  '-1': '20ms', '-2': '40ms', '-3': '100ms', '-4': '200ms',
  '-5': '300ms', '-6': '400ms', '-7': '1s', '-8': '2s', '-9': '3s',
};
const DELAY_LABEL_TO_CODE = {};
for (const [code, label] of Object.entries(DELAY_CODE_TO_LABEL)) {
  DELAY_LABEL_TO_CODE[label.toLowerCase()] = code;
  DELAY_LABEL_TO_CODE[label.replace('ms', '毫秒')] = code; // 200毫秒
  DELAY_LABEL_TO_CODE[label.replace('s', '秒')] = code;    // 1秒
}
// 鼠标动作：配置里用 -10 / -11 编码，界面显示中文。
// 兼容加加助手「扩展 → 单击鼠标右键」的写法，也接受 RButton / RMB 等常见叫法。
const MOUSE_CODE_TO_LABEL = { '-10': '鼠标右键', '-11': '鼠标左键' };
const MOUSE_LABEL_TO_CODE = {
  '鼠标右键': '-10', '右键': '-10', '单击鼠标右键': '-10', '单击右键': '-10', 'rbutton': '-10', 'rightbutton': '-10', 'rmb': '-10', '右': '-10',
  '鼠标左键': '-11', '左键': '-11', '单击鼠标左键': '-11', '单击左键': '-11', 'lbutton': '-11', 'leftbutton': '-11', 'lmb': '-11', 'leftclick': '-11', '左': '-11'
};
function vkName(vk) { return VK_NAMES[vk] || ('#' + vk); }

// 把一个 token 解析成 { kind:'delay'|'key'|'mouse'|'raw', code/value }
function parseToken(raw) {
  const p = String(raw || '').trim();
  if (!p) return { kind: 'empty' };
  const low = p.toLowerCase();
  if (MOUSE_LABEL_TO_CODE[p] != null || MOUSE_LABEL_TO_CODE[low] != null) {
    return { kind: 'mouse', code: MOUSE_LABEL_TO_CODE[p] || MOUSE_LABEL_TO_CODE[low] };
  }
  if (MOUSE_CODE_TO_LABEL[p] != null) return { kind: 'mouse', code: p };
  if (DELAY_LABEL_TO_CODE[low] != null) return { kind: 'delay', code: DELAY_LABEL_TO_CODE[low] };
  if (DELAY_CODE_TO_LABEL[p] != null) return { kind: 'delay', code: p };
  if (/^-\d+$/.test(p)) {
    // -10/-11 已被鼠标动作占用，不能当延时
    if (p === '-10' || p === '-11') return { kind: 'mouse', code: p };
    return { kind: 'delay', code: p };
  }
  if (/^\d+$/.test(p)) {
    const n = Number(p);
    const exactDelay = { 20: '-1', 40: '-2', 100: '-3', 200: '-4', 300: '-5', 400: '-6', 1000: '-7', 2000: '-8', 3000: '-9' }[n];
    if (exactDelay) return { kind: 'delay', code: exactDelay };
    // 纯数字也可能是按键名称「1/2/3」（对应 VK 49/50/51），要先按名称找
    const byName = Object.keys(VK_NAMES).find((k) => String(VK_NAMES[k]) === p);
    if (byName != null) return { kind: 'key', code: byName };
    if (VK_NAMES[n]) return { kind: 'key', code: n };
    return { kind: 'raw', value: p };
  }
  const hit = Object.keys(VK_NAMES).find((k) => String(VK_NAMES[k]).toLowerCase() === low);
  if (hit != null) return { kind: 'key', code: hit };
  return { kind: 'raw', value: p };
}

function codeToKeyName(code) {
  return String(code || '').split('+').map((p) => {
    if (MOUSE_CODE_TO_LABEL[p]) return MOUSE_CODE_TO_LABEL[p];
    if (DELAY_CODE_TO_LABEL[p]) return DELAY_CODE_TO_LABEL[p];
    const n = parseInt(p, 10);
    return (!isNaN(n) && VK_NAMES[n]) ? VK_NAMES[n] : p;
  }).join('+');
}
function keyNameToCode(name) {
  const out = [];
  for (const raw of String(name || '').trim().split('+')) {
    const t = parseToken(raw);
    if (t.kind === 'key' || t.kind === 'delay' || t.kind === 'mouse') out.push(t.code);
    else if (t.kind === 'raw') {
      // 原样保留，交给 validateSequence 报错，不静默丢弃用户输入
      out.push(t.value);
    }
  }
  return out.join('+');
}

// 多键序列校验：允许重复键、最多 6 个按键/鼠标动作、禁止 Enter/Delete/Win、拒绝未知 token
function validateSequence(raw) {
  const tokens = String(raw || '').trim().split('+').map((p) => p.trim());
  if (!tokens.length || tokens.some((p) => !p)) return { ok: false, error: '键位不能为空，且不能用空的「+」结尾' };
  const parsed = tokens.map(parseToken);
  if (parsed.some((t) => t.kind === 'empty')) return { ok: false, error: '键位不能为空' };
  const bad = parsed.find((t) => t.kind === 'raw');
  if (bad) return { ok: false, error: '不认识的按键或延时：' + bad.value };
  const keys = parsed.filter((t) => t.kind === 'key').map((t) => Number(t.code));
  const mice = parsed.filter((t) => t.kind === 'mouse');
  if (!keys.length && !mice.length) return { ok: false, error: '至少要有一个按键或鼠标动作' };
  // 允许重复按键（加加助手的 C+R+X+X+X 这类连发很有用）；只统计真正的动作。
  // 延时段一律不计入 6 个：C+E+200ms+X+200ms+X+200ms+X+G 依然只算 6 个键。
  // 鼠标右键/左键是真实动作，算 1 个；例如 A+鼠标右键 共算 2 个。
  if (keys.length + mice.length > 6) return { ok: false, error: '最多只能设置 6 个按键/鼠标动作（延时不算）' };
  const forbidden = keys.filter((k) => VK_FORBIDDEN.indexOf(k) >= 0);
  if (forbidden.length) return { ok: false, error: '方向键、Enter / Delete / Win 等系统键不能用于改键' };
  if (parsed.length > 24) return { ok: false, error: '一项最多 24 段（延时段也占用段数，但不算按键）' };
  return { ok: true, codes: parsed.map((t) => t.code), keyCount: keys.length + mice.length };
}

const KEYBIND_MAX_SCHEMES = 60;
const KEYBIND_MAX_GROUPS = 20;
let keybindState = null;
let g_lastManualSwitch = 0; // 最近手动切换方案/目录的时间，用于跳过定时同步
let g_lastAppliedAt = 0;    // 最近一次把方案写盘的时间：只接受此后产生的 active id 变化

function blankKeybindSchemesForUi() {
  const arr = [];
  for (let i = 1; i <= KEYBIND_MAX_SCHEMES; i++) arr.push({ id: i, name: '自定义 ' + i, mappings: {} });
  return arr;
}

function currentKeybindGroup() {
  if (!keybindState || !Array.isArray(keybindState.groups) || !keybindState.groups.length) return null;
  return keybindState.groups.find((g) => g.id === keybindState.activeGroupId) || keybindState.groups[0] || null;
}

function currentKeybindScheme() {
  const g = currentKeybindGroup();
  if (!g) return null;
  return (g.schemes || []).find((s) => s.id === g.current) || null;
}

function cleanGroupName(name, fallback) {
  const s = String(name == null ? '' : name).replace(/[\r\n\[\]]/g, '').trim().slice(0, 20);
  return s || fallback;
}

function ensureKeybindUiState() {
  let kb = (keybindState && typeof keybindState === 'object') ? keybindState : {};
  if (!Array.isArray(kb.groups) || !kb.groups.length) {
    const legacySchemes = Array.isArray(kb.schemes) ? kb.schemes : [];
    kb.groups = [{ id: 1, name: '默认', current: Number(kb.current) || 1, schemes: legacySchemes.length ? legacySchemes : blankKeybindSchemesForUi() }];
  }
  // 每个游戏目录都补齐到 60 套（缺的补空白）
  for (const g of kb.groups) {
    if (!Array.isArray(g.schemes)) g.schemes = [];
    if (g.schemes.length < KEYBIND_MAX_SCHEMES) {
      const byId = new Map(g.schemes.filter((s) => s && s.id).map((s) => [s.id, s]));
      const blanks = blankKeybindSchemesForUi();
      g.schemes = blanks.map((b) => byId.get(b.id) || b);
    } else if (g.schemes.length > KEYBIND_MAX_SCHEMES) {
      g.schemes = g.schemes.slice(0, KEYBIND_MAX_SCHEMES);
    }
    if (!g.schemes.some((s) => s && s.id === Number(g.current))) g.current = 1;
  }
  if (!kb.groups.some((g) => g.id === Number(kb.activeGroupId))) kb.activeGroupId = kb.groups[0].id;
  kb.activeGroupId = Number(kb.activeGroupId);
  keybindState = kb;
  return kb;
}

function renderKeybindGroupOptions() {
  const sel = $('keybindGroupSelect');
  if (!sel || !keybindState || !Array.isArray(keybindState.groups)) return;
  sel.innerHTML = '';
  for (const g of keybindState.groups) {
    const opt = document.createElement('option');
    opt.value = String(g.id);
    const nonEmpty = (g.schemes || []).filter((s) => s && s.mappings && Object.keys(s.mappings).length > 0).length;
    opt.textContent = `${g.name}（${nonEmpty} 套）`;
    if (g.id === keybindState.activeGroupId) opt.selected = true;
    sel.appendChild(opt);
  }
  const addBtn = $('keybindGroupAddBtn');
  if (addBtn) addBtn.disabled = keybindState.groups.length >= KEYBIND_MAX_GROUPS;
}

function renderKeybindHotkey() {
  const btn = $('keybindHotkeyBtn');
  if (!btn || !keybindState) return;
  const m = typeof keybindState.switchMod === 'number' ? keybindState.switchMod : 1;
  const k = typeof keybindState.switchKey === 'number' ? keybindState.switchKey : 117;
  btn.textContent = hotkeyName(m, k);
}

function renderKeybindSchemeOptions() {
  const sel = $('keybindSchemeSelect');
  const group = currentKeybindGroup();
  if (!sel || !keybindState || !group) return;
  sel.innerHTML = '';
  for (const s of group.schemes || []) {
    const opt = document.createElement('option');
    opt.value = String(s.id);
    opt.textContent = `方案 ${s.id} · ${s.name}`;
    if (s.id === group.current) opt.selected = true;
    sel.appendChild(opt);
  }
}

function buildKeybindRow(src, dst) {
  const row = document.createElement('div');
  row.className = 'keybind-row';

  const srcSel = document.createElement('select');
  srcSel.className = 'live-select keybind-src';
  for (const c of VK_CODES) {
    if (VK_FORBIDDEN.indexOf(c) >= 0) continue; // 方向键/Enter/Delete/Win 等不再出现在下拉框
    const o = document.createElement('option');
    o.value = String(c); o.textContent = vkName(c);
    if (c === src) o.selected = true;
    srcSel.appendChild(o);
  }
  // 老配置里可能还留着已禁用的源键：保留一个禁用项让它可见，避免保存时被悄悄改掉
  if (VK_FORBIDDEN.indexOf(src) >= 0) {
    const o = document.createElement('option');
    o.value = String(src); o.textContent = vkName(src) + '（已禁用）';
    o.disabled = true; o.selected = true;
    srcSel.insertBefore(o, srcSel.firstChild);
  }

  const arrow = document.createElement('span');
  arrow.className = 'keybind-arrow';
  arrow.textContent = '→';

  const dstIn = document.createElement('input');
  dstIn.className = 'live-input keybind-dst';
  dstIn.value = codeToKeyName(dst);
  dstIn.placeholder = '例如 V+T=F（按 F 一键 VT）';
  dstIn.title = '左边填要发出的动作，右边选你实际按的键。V+T=F 表示按 F 一键发出 V+T（张飞的「飞VT」）；允许重复按键，但建议重复按键之间加 200ms；延时一律不算键数，最多 6 个按键/鼠标动作。要加鼠标右键，直接写「鼠标右键」，例如 A+鼠标右键=E。';
  dstIn.maxLength = 160;
  dstIn.addEventListener('input', () => {
    const v = validateSequence(dstIn.value);
    dstIn.classList.toggle('keybind-invalid', !v.ok);
    const parts = dstIn.value.trim().split('+').filter((p) => p !== '');
    if (parts.length > 24) {
      dstIn.value = parts.slice(0, 24).join('+');
      showToast('一项最多 24 段');
      dstIn.classList.add('keybind-invalid');
    }
  });

  const delBtn = document.createElement('button');
  delBtn.className = 'btn-mini btn-danger-mini';
  delBtn.type = 'button';
  delBtn.textContent = '删除';

  srcSel.addEventListener('change', () => {
    const scheme = currentKeybindScheme();
    if (!scheme) return;
    const ns = Number(srcSel.value);
    if (ns === src) return;
    if (scheme.mappings[String(ns)] != null) { showToast('该按键已存在'); srcSel.value = String(src); return; }
    const v = scheme.mappings[String(src)];
    delete scheme.mappings[String(src)];
    scheme.mappings[String(ns)] = v;
    renderKeybindMaps();
    autoApplyKeybind(false);
  });
  dstIn.addEventListener('change', () => {
    const scheme = currentKeybindScheme();
    if (!scheme) return;
    const result = validateSequence(dstIn.value);
    if (!result.ok) {
      showToast(result.error);
      dstIn.value = codeToKeyName(dst);
      dstIn.classList.remove('keybind-invalid');
      return;
    }
    dstIn.classList.remove('keybind-invalid');
    dstIn.value = codeToKeyName(result.codes.join('+'));
    scheme.mappings[String(src)] = result.codes.join('+');
    autoApplyKeybind(false);
  });
  delBtn.addEventListener('click', () => {
    const scheme = currentKeybindScheme();
    if (scheme) { delete scheme.mappings[String(src)]; renderKeybindMaps(); autoApplyKeybind(false); }
  });

  row.appendChild(dstIn);
  row.appendChild(arrow);
  row.appendChild(srcSel);
  row.appendChild(delBtn);
  return row;
}

function renderKeybindMaps() {
  const list = $('keybindMapList');
  if (!list || !keybindState) return;
  list.innerHTML = '';
  const scheme = currentKeybindScheme();
  const entries = scheme ? Object.entries(scheme.mappings || {}) : [];
  if (!entries.length) {
    const empty = document.createElement('div');
    empty.className = 'live-empty muted';
    empty.textContent = '当前方案没有映射，点「+ 添加一行」开始设置';
    list.appendChild(empty);
    return;
  }
  for (const [src, dst] of entries) list.appendChild(buildKeybindRow(Number(src), String(dst)));
}

function renderKeybindStatus() {
  const dot = $('keybindStatus');
  if (!dot || !keybindState) return;
  dot.textContent = keybindState.enabled ? '已开启' : '未开启';
  dot.className = 'status-dot ' + (keybindState.enabled ? 'status-on' : 'status-off');
}

// 切换方案 / 改映射 / 开开关 → 自动生效（防抖 350ms），不需要手动保存
let keybindApplyTimer = null;
async function autoApplyKeybind(showTip, tipMsg) {
  if (keybindApplyTimer) clearTimeout(keybindApplyTimer);
  keybindApplyTimer = setTimeout(async () => {
    try {
      const g = currentKeybindGroup();
      if (g) {
        // 关键：不能再用顶层旧字段 keybindState.current 覆盖当前游戏目录的 g.current，
        // 否则选中第 2~60 套方案时一改键就被打回第 1 套，游戏里看起来“改键失效”，切一次方案才恢复。
        keybindState.current = g.current;
        const gi = keybindState.groups.findIndex((x) => x.id === g.id);
        if (gi >= 0) keybindState.groups[gi] = g;
      }
      await api.setKeybind({
        enabled: keybindState.enabled,
        chatSafe: keybindState.chatSafe,
        activeGroupId: keybindState.activeGroupId,
        groups: keybindState.groups,
      });
      g_lastAppliedAt = Date.now();
      const r = await api.applyKeybind();
      if (showTip) {
        if (r && r.ok) showToast(tipMsg || (keybindState.enabled ? '改键已开启' : '改键已关闭'));
        else showToast(r && r.error ? r.error : '应用失败');
      }
    } catch (e) {}
  }, 100);
}

async function initKeybind() {
  try {
    const r = await api.getKeybind();
    if (r && r.ok && r.keybind) keybindState = r.keybind;
  } catch (e) {}
  keybindState = ensureKeybindUiState();
  keybindState.switchMod = typeof keybindState.switchMod === 'number' ? keybindState.switchMod : 1;
  keybindState.switchKey = typeof keybindState.switchKey === 'number' ? keybindState.switchKey : 117;

  const sw = $('keybindSwitch');
  if (sw) {
    sw.setAttribute('aria-checked', String(!!keybindState.enabled));
    sw.classList.toggle('on', !!keybindState.enabled);
    sw.addEventListener('click', () => {
      keybindState.enabled = !keybindState.enabled;
      sw.setAttribute('aria-checked', String(keybindState.enabled));
      sw.classList.toggle('on', keybindState.enabled);
      renderKeybindStatus();
      autoApplyKeybind(true);
    });
  }
  const chat = $('keybindChatSwitch');
  if (chat) {
    chat.setAttribute('aria-checked', String(keybindState.chatSafe === true));
    chat.classList.toggle('on', keybindState.chatSafe === true);
    chat.addEventListener('click', () => {
      keybindState.chatSafe = !(keybindState.chatSafe === true);
      chat.setAttribute('aria-checked', String(keybindState.chatSafe));
      chat.classList.toggle('on', keybindState.chatSafe);
      autoApplyKeybind(true, keybindState.chatSafe ? '聊天保护已开启' : '聊天保护已关闭');
    });
  }

  // 小键盘物品栏键名：点哪个复制哪个
  const numpadRow = $('numpadCopyRow');
  if (numpadRow) numpadRow.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const key = btn.getAttribute('data-copy');
    try {
      const r = await api.copyText(key);
      showToast(r && r.ok === false ? '复制失败' : '已复制 ' + key);
    } catch (err) { showToast('复制失败'); }
  });

  // 一键反补模板：整段复制，用户粘到左侧输入框即可
  const denyCopyBtn = $('denyTemplateCopyBtn');
  if (denyCopyBtn) denyCopyBtn.addEventListener('click', async () => {
    const tpl = $('denyTemplateText');
    const text = tpl ? tpl.textContent.trim() : 'A+200ms+LeftClick+200ms+200ms+200ms';
    try {
      const r = await api.copyText(text);
      showToast(r && r.ok === false ? '复制失败' : '已复制一键反补模板');
    } catch (err) { showToast('复制失败'); }
  });

  // 重命名当前改键方案（用软件内弹窗，不依赖可能被拦截的 window.prompt）
  const renameModal = $('schemeRenameModal');
  const renameInput = $('schemeRenameInput');
  const closeRename = () => { if (renameModal) renameModal.style.display = 'none'; };
  const renameBtn = $('keybindRenameBtn');
  if (renameBtn) renameBtn.addEventListener('click', () => {
    const s = currentKeybindScheme();
    if (!s || !renameModal || !renameInput) return;
    renameInput.value = s.name || '';
    renameModal.style.display = 'flex';
    renameInput.focus();
    renameInput.select();
  });
  const renameCancel = $('schemeRenameCancelBtn');
  if (renameCancel) renameCancel.addEventListener('click', closeRename);
  const renameConfirm = $('schemeRenameConfirmBtn');
  if (renameConfirm) renameConfirm.addEventListener('click', () => {
    const s = currentKeybindScheme();
    if (!s || !renameInput) return closeRename();
    const name = String(renameInput.value || '').trim().replace(/[\r\n\[\]]/g, '').slice(0, 20);
    if (!name) { showToast('方案名不能为空'); return; }
    closeRename();
    if (name === s.name) return;
    s.name = name;
    renderKeybindSchemeOptions(); // 下拉框文字立刻更新
    renderKeybindMaps();
    autoApplyKeybind(false);      // 写回配置；war3key.conf 的方案名、导入导出文件名都会跟着变
    showToast('已重命名为：' + name);
  });
  if (renameInput) renameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && renameConfirm) renameConfirm.click();
    if (e.key === 'Escape') closeRename();
  });

  // 手动导入方案：本软件加密备份（整目录还原）或其他软件的单个 .ini 方案
  const importBtn = $('keybindImportBtn');
  if (importBtn) importBtn.addEventListener('click', async () => {
    try {
      const r = await api.importKeybindScheme();
      if (!r || !r.ok) { if (r && !r.canceled) showToast(r.error || '导入失败'); return; }
      const g = currentKeybindGroup();
      if (!g) return;
      if (Array.isArray(r.schemes)) {
        await applyBulkImported(r, r.encrypted ? '加密备份' : '方案文件');
        return;
      }
      const s = currentKeybindScheme();
      if (!s) return;
      s.name = r.name || s.name;
      s.mappings = r.mappings || {};
      renderKeybindMaps();
      autoApplyKeybind(true);
      showToast('方案已导入');
    } catch (e) { showToast('导入失败'); }
  });
  const deleteSchemeBtn = $('keybindDeleteBtn');
  if (deleteSchemeBtn) deleteSchemeBtn.addEventListener('click', async () => {
    const s = currentKeybindScheme();
    if (!s) return;
    const hasMaps = s.mappings && Object.keys(s.mappings).some((k) => String(s.mappings[k] || '').trim() !== '');
    const defaultBlankName = '自定义 ' + s.id;
    if (!hasMaps && (!s.name || s.name === defaultBlankName)) {
      showToast('当前方案已经是空的');
      return;
    }
    try {
      const ok = await api.confirmDialog('确定删除当前方案「方案 ' + s.id + ' · ' + (s.name || defaultBlankName) + '」吗？\n该方案的键位映射会被清空并恢复为「' + defaultBlankName + '」，其它方案不受影响。');
      if (!ok || !ok.ok) return;
    } catch (e) { return; }
    s.name = defaultBlankName;
    s.mappings = {};
    renderKeybindSchemeOptions();
    renderKeybindMaps();
    autoApplyKeybind(true);
    showToast('已删除方案 ' + s.id + '：' + defaultBlankName);
  });

  const exportBtn = $('keybindExportBtn');
  if (exportBtn) exportBtn.addEventListener('click', async () => {
    exportBtn.disabled = true;
    try {
      const r = await api.exportKeybindScheme();
      if (r && r.ok) showToast(`已导出当前目录全部方案：${r.nonEmpty || 0} 套（已加密，仅本软件可识别）`);
      else if (r && !r.canceled) showToast(r.error || '导出失败');
    } catch (e) { showToast('导出失败'); }
    finally { exportBtn.disabled = false; }
  });

  // ---- 游戏目录（每个目录对应一款游戏，最多 20 个，每个目录 60 套方案）----
  const groupSel = $('keybindGroupSelect');
  if (groupSel) groupSel.addEventListener('change', () => {
    const id = Number(groupSel.value);
    if (!keybindState.groups.some((g) => g.id === id)) return;
    keybindState.activeGroupId = id;
    g_lastManualSwitch = Date.now();
    renderKeybindGroupOptions();
    renderKeybindSchemeOptions();
    renderKeybindMaps();
    autoApplyKeybind(false);
    const g = currentKeybindGroup();
    showToast('已切换游戏目录：' + (g ? g.name : id) + '（游戏内只在这个目录里切换方案）');
  });

  const groupNameModal = $('groupNameModal');
  const groupNameInput = $('groupNameInput');
  const groupModalTitle = $('groupNameModalTitle');
  const groupModalConfirm = $('groupNameConfirmBtn');
  let groupModalMode = 'new';
  const closeGroupModal = () => { if (groupNameModal) groupNameModal.style.display = 'none'; };
  const openGroupModal = (mode) => {
    if (!groupNameModal || !groupNameInput) return;
    groupModalMode = mode;
    const g = currentKeybindGroup();
    if (mode === 'rename') {
      if (!g) return;
      if (groupModalTitle) groupModalTitle.textContent = '重命名游戏目录';
      if (groupModalConfirm) groupModalConfirm.textContent = '确定重命名';
      groupNameInput.value = g.name || '';
    } else {
      if (keybindState.groups.length >= KEYBIND_MAX_GROUPS) { showToast('最多只能新建 20 个游戏目录'); return; }
      if (groupModalTitle) groupModalTitle.textContent = '新建游戏目录';
      if (groupModalConfirm) groupModalConfirm.textContent = '确定新建';
      groupNameInput.value = '';
      groupNameInput.placeholder = '例如：真三、DOTA、澄海3C';
    }
    groupNameModal.style.display = 'flex';
    groupNameInput.focus();
    groupNameInput.select();
  };
  const groupAddBtn = $('keybindGroupAddBtn');
  if (groupAddBtn) groupAddBtn.addEventListener('click', () => openGroupModal('new'));
  const groupRenameBtn = $('keybindGroupRenameBtn');
  if (groupRenameBtn) groupRenameBtn.addEventListener('click', () => openGroupModal('rename'));
  const groupCancelBtn = $('groupNameCancelBtn');
  if (groupCancelBtn) groupCancelBtn.addEventListener('click', closeGroupModal);
  if (groupModalConfirm) groupModalConfirm.addEventListener('click', () => {
    if (!groupNameInput) return;
    const name = cleanGroupName(groupNameInput.value, '');
    if (!name) { showToast('游戏目录名不能为空'); return; }
    if (groupModalMode === 'rename') {
      const g = currentKeybindGroup();
      if (!g) return closeGroupModal();
      closeGroupModal();
      if (g.name === name) return;
      g.name = name;
      renderKeybindGroupOptions();
      autoApplyKeybind(false);
      showToast('游戏目录已重命名为：' + name);
    } else {
      if (keybindState.groups.length >= KEYBIND_MAX_GROUPS) { closeGroupModal(); showToast('最多只能新建 20 个游戏目录'); return; }
      let nextId = 1;
      while (keybindState.groups.some((g) => g.id === nextId) && nextId <= KEYBIND_MAX_GROUPS) nextId++;
      if (nextId > KEYBIND_MAX_GROUPS) { closeGroupModal(); showToast('最多只能新建 20 个游戏目录'); return; }
      closeGroupModal();
      keybindState.groups.push({ id: nextId, name, current: 1, schemes: blankKeybindSchemesForUi() });
      keybindState.activeGroupId = nextId;
      g_lastManualSwitch = Date.now();
      renderKeybindGroupOptions();
      renderKeybindSchemeOptions();
      renderKeybindMaps();
      autoApplyKeybind(true);
      showToast('已新建游戏目录：' + name + '（60 套空白方案）');
    }
  });
  if (groupNameInput) groupNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && groupModalConfirm) groupModalConfirm.click();
    if (e.key === 'Escape') closeGroupModal();
  });
  const groupDelBtn = $('keybindGroupDeleteBtn');
  if (groupDelBtn) groupDelBtn.addEventListener('click', async () => {
    const g = currentKeybindGroup();
    if (!g) return;
    if (keybindState.groups.length <= 1) { showToast('至少保留一个游戏目录'); return; }
    try {
      const ok = await api.confirmDialog('确定删除游戏目录「' + g.name + '」吗？\n该目录里的 60 套改键方案会一起删除，其它游戏目录不受影响。');
      if (!ok || !ok.ok) return;
    } catch (e) { return; }
    keybindState.groups = keybindState.groups.filter((x) => x.id !== g.id);
    if (!keybindState.groups.some((x) => x.id === keybindState.activeGroupId)) keybindState.activeGroupId = keybindState.groups[0].id;
    g_lastManualSwitch = Date.now();
    renderKeybindGroupOptions();
    renderKeybindSchemeOptions();
    renderKeybindMaps();
    autoApplyKeybind(true);
    showToast('已删除游戏目录：' + g.name);
  });

  // ---- 一键导入方案（批量） / 本机改键一键导入 ----
  const importHint = $('keybindImportHint');
  const applyBulkImported = async (r, sourceLabel) => {
    const g = currentKeybindGroup();
    if (!g) return;
    const imported = Array.isArray(r.schemes) ? r.schemes.slice(0, KEYBIND_MAX_SCHEMES) : [];
    if (!imported.length) { showToast('没有找到可导入的改键方案'); return; }
    const countNonEmpty = (arr) => arr.filter((s) => s && s.mappings && Object.keys(s.mappings).length > 0).length;
    const incomingCount = countNonEmpty(imported);
    if (!incomingCount) { showToast('没有找到可导入的改键方案'); return; }
    const hasExisting = (g.schemes || []).some((s) => s && s.mappings && Object.keys(s.mappings).length > 0);
    if (hasExisting) {
      try {
        const msg = r.encrypted
          ? `将把加密备份里的 ${incomingCount} 套方案还原到当前游戏目录「${g.name}」，覆盖该目录原有全部方案。\n其它游戏目录不受影响。`
          : `将把 ${incomingCount} 个方案导入到当前游戏目录「${g.name}」，覆盖该目录原有方案。\n其它游戏目录不受影响。`;
        const ok = await api.confirmDialog(msg);
        if (!ok || !ok.ok) return;
      } catch (e) { return; }
    }
    // 按方案槽位 id 对齐（加密备份会带完整 60 个槽位；外部导入按 1..N 顺序铺入）
    const bySlot = new Map();
    imported.forEach((imp, idx) => {
      const id = Number(imp && imp.id);
      const slot = (Number.isInteger(id) && id >= 1 && id <= KEYBIND_MAX_SCHEMES) ? id : idx + 1;
      if (!bySlot.has(slot)) bySlot.set(slot, imp);
    });
    const blanks = blankKeybindSchemesForUi();
    g.schemes = blanks.map((b, i) => {
      const imp = bySlot.get(i + 1) || imported[i];
      if (!imp) return b;
      return { id: i + 1, name: String(imp.name || b.name).slice(0, 60), mappings: { ...(imp.mappings || {}) } };
    });
    g.current = 1;
    g_lastManualSwitch = Date.now();
    renderKeybindGroupOptions();
    renderKeybindSchemeOptions();
    renderKeybindMaps();
    autoApplyKeybind(false);
    const skippedText = r.skipped ? '，跳过 ' + r.skipped + ' 个无效/超出 60 的' : '';
    if (importHint) {
      if (r.encrypted) {
        importHint.textContent = `上次导入（加密备份）：已还原 ${incomingCount} 套方案（共 60 个槽位）到「${g.name}」`;
      } else {
        importHint.textContent = `上次导入（${sourceLabel}）：已导入 ${incomingCount} 个方案到「${g.name}」${skippedText}`;
      }
    }
    showToast(r.encrypted
      ? `已还原 ${incomingCount} 套方案到「${g.name}」`
      : `已导入 ${incomingCount} 个方案到「${g.name}」${skippedText}`);
  };

  const batchImportBtn = $('keybindBatchImportBtn');
  if (batchImportBtn) batchImportBtn.addEventListener('click', async () => {
    batchImportBtn.disabled = true;
    try {
      const r = await api.importKeybindBatch();
      if (!r || !r.ok) { if (r && !r.canceled) showToast(r.error || '一键导入失败'); return; }
      await applyBulkImported(r, '文件夹');
    } catch (e) { showToast('一键导入失败'); }
    finally { batchImportBtn.disabled = false; }
  });
  const localImportBtn = $('keybindLocalImportBtn');
  if (localImportBtn) localImportBtn.addEventListener('click', async () => {
    localImportBtn.disabled = true;
    showToast('正在搜索本机改键方案…');
    await new Promise((res) => setTimeout(res, 60));
    try {
      const r = await api.importKeybindLocal();
      if (!r || !r.ok) { showToast(r && r.error ? r.error : '本机改键一键导入失败'); return; }
      await applyBulkImported(r, '本机');
    } catch (e) { showToast('本机改键一键导入失败'); }
    finally { localImportBtn.disabled = false; }
  });

  renderKeybindGroupOptions();
  renderKeybindSchemeOptions();
  renderKeybindMaps();
  renderKeybindStatus();
  renderKeybindHotkey();

  // 切换改键方案快捷键：默认 Alt+F6，可自定义（自动检测重复），支持恢复默认
  const hkBtn = $('keybindHotkeyBtn');
  const hkHint = $('keybindHotkeyHint');
  const hkResetBtn = $('keybindHotkeyResetBtn');
  let capturingSwitchHk = false;
  if (hkBtn) hkBtn.addEventListener('click', () => {
    capturingSwitchHk = true;
    hkBtn.textContent = '请按组合键…';
    if (hkHint) hkHint.textContent = '按下新的切换改键快捷键（默认 Alt+F6），Esc 取消';
  });
  document.addEventListener('keydown', async (e) => {
    if (!capturingSwitchHk) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') {
      capturingSwitchHk = false; renderKeybindHotkey();
      if (hkHint) hkHint.textContent = '已取消';
      return;
    }
    if ([16, 17, 18, 91, 92].indexOf(e.keyCode) >= 0) return;
    const mod = (e.ctrlKey ? 2 : 0) | (e.altKey ? 1 : 0) | (e.shiftKey ? 4 : 0);
    const key = e.keyCode;
    if (mod === 0 && key < 112) {
      if (hkHint) hkHint.textContent = '请使用组合键（Ctrl/Alt/Shift+键）或功能键 F1-F12';
      return;
    }
    capturingSwitchHk = false;
    const conflict = describeHotkeyConflict(mod, key, 'switchScheme');
    if (conflict) {
      renderKeybindHotkey();
      if (hkHint) hkHint.textContent = conflict;
      return;
    }
    const prevMod = keybindState.switchMod, prevKey = keybindState.switchKey;
    keybindState.switchMod = mod;
    keybindState.switchKey = key;
    renderKeybindHotkey();
    try {
      const r = await api.setKeybind({ switchMod: mod, switchKey: key });
      if (r && r.ok === false) {
        keybindState.switchMod = prevMod;
        keybindState.switchKey = prevKey;
        renderKeybindHotkey();
        if (hkHint) hkHint.textContent = '⚠ ' + (r.error || '设置失败');
        return;
      }
      g_lastAppliedAt = Date.now();
      await api.applyKeybind();
      showToast('切换改键快捷键已设为 ' + hotkeyName(mod, key));
      if (hkHint) hkHint.textContent = '已设置为 ' + hotkeyName(mod, key) + '，游戏内按此键切换方案（自动跳过空方案）';
    } catch (err) {
      keybindState.switchMod = prevMod; keybindState.switchKey = prevKey; renderKeybindHotkey();
      if (hkHint) hkHint.textContent = '设置失败';
    }
  });
  if (hkResetBtn) hkResetBtn.addEventListener('click', async () => {
    capturingSwitchHk = false;
    keybindState.switchMod = 1;
    keybindState.switchKey = 117; // 默认 Alt+F6
    renderKeybindHotkey();
    try {
      const r = await api.setKeybind({ switchMod: 1, switchKey: 117 });
      if (r && r.ok === false) { if (hkHint) hkHint.textContent = '⚠ ' + (r.error || '恢复失败'); return; }
      g_lastAppliedAt = Date.now();
      await api.applyKeybind();
      if (hkHint) hkHint.textContent = '已恢复默认 Alt+F6（游戏内按 Alt+F6 切换方案，自动跳过空方案）';
      showToast('已恢复默认切换快捷键 Alt+F6');
    } catch (err) { if (hkHint) hkHint.textContent = '恢复失败'; }
  });

  const sel = $('keybindSchemeSelect');
  if (sel) sel.addEventListener('change', () => {
    const g = currentKeybindGroup();
    if (!g) return;
    g.current = Number(sel.value);
    g_lastManualSwitch = Date.now();
    const chosen = currentKeybindScheme();
    renderKeybindMaps();
    autoApplyKeybind(false);
    showToast('已切换到：' + (chosen ? `方案 ${chosen.id} · ${chosen.name}` : `方案 ${g.current}`));
  });

  const addBtn = $('keybindAddRowBtn');
  if (addBtn) addBtn.addEventListener('click', () => {
    const scheme = currentKeybindScheme();
    if (!scheme) return;
    if (!scheme.mappings) scheme.mappings = {};
    const used = new Set(Object.keys(scheme.mappings).map(Number));
    if (used.size >= 20) { showToast('最多只能添加 20 个映射'); return; }
    const free = VK_CODES.find((c) => !used.has(c));
    if (free == null) { showToast('没有可用的按键了'); return; }
    scheme.mappings[String(free)] = '';
    renderKeybindMaps();
    autoApplyKeybind(false);
  });

  const applyBtn = $('keybindApplyBtn');
  if (applyBtn) applyBtn.addEventListener('click', async () => {
    applyBtn.disabled = true;
    try {
      await api.setKeybind({
        enabled: keybindState.enabled,
        chatSafe: keybindState.chatSafe,
        activeGroupId: keybindState.activeGroupId,
        groups: keybindState.groups,
      });
      const r = await api.applyKeybind();
      if (r && r.ok) showToast(keybindState.enabled ? '改键已开启' : '改键已关闭');
      else showToast(r && r.error ? r.error : '应用失败');
      renderKeybindStatus();
    } catch (e) {
      showToast('保存失败');
    } finally {
      applyBtn.disabled = false;
    }
  });

  // 定时同步：游戏内 Alt+F6 切换后，让界面下拉跟着变
  setInterval(async () => {
    if (!keybindState) return;
    if (Date.now() - g_lastManualSwitch < 3000) return;
    try {
      const r = await api.getKeybindActive();
      const activeGroup = currentKeybindGroup();
      if (!activeGroup) return;
      if (!r || !r.ok || !r.id || r.id === activeGroup.current) return;
      // 关键：只接受本次方案应用之后产生的 active id。
      // 旧 keyagent 进程若没死透，它的 active id 文件时间早于本次应用，必须忽略，否则「选 A 出 B」。
      if (g_lastAppliedAt && r.mtime && r.mtime < g_lastAppliedAt + 200) return;
      activeGroup.current = r.id;
      // 不要 renderKeybindSchemeOptions()：它会 innerHTML='' 重建 select，可能打断用户正在操作的下拉框
      const s = $('keybindSchemeSelect');
      if (s) s.value = String(r.id);
      renderKeybindMaps();
      const chosen = currentKeybindScheme();
      showToast('游戏内已切换到：' + (chosen ? `方案 ${chosen.id} · ${chosen.name}` : `方案 ${r.id}`));
    } catch (e) {}
  }, 1500);

  const resetBtn = $('keybindResetBtn');
  if (resetBtn) resetBtn.addEventListener('click', async () => {
    const scheme = currentKeybindScheme();
    if (!scheme) return;
    try {
      const r = await api.getKeybind();
      const g = currentKeybindGroup();
      const curId = g ? g.current : 1;
      const def = (r && r.defaults || []).find((s) => s.id === curId);
      if (def) { scheme.name = def.name; scheme.mappings = { ...def.mappings }; }
      else { scheme.mappings = {}; }
    } catch (e) { scheme.mappings = {}; }
    renderKeybindMaps();
    showToast('已恢复当前方案默认');
    autoApplyKeybind(true);
  });

  // 一键恢复默认改键方案：将全部游戏目录的 60 套方案恢复为出厂默认，不影响其它设置
  const resetAllBtn = $('keybindResetAllBtn');
  if (resetAllBtn) resetAllBtn.addEventListener('click', async () => {
    const msg = window.__t ? window.__t('keybind.resetAllConfirm') : '确定要一键恢复默认改键方案吗？\n\n将把全部游戏目录的改键方案恢复为出厂默认，自己新建的游戏目录和自定义映射会被清除；其它设置不受影响。';
    const ok = await api.confirmDialog(msg);
    if (!ok || !ok.ok) return;
    resetAllBtn.disabled = true;
    try {
      const r = await api.resetKeybindSchemes();
      if (!r || !r.ok) { showToast(r && r.error ? r.error : '恢复默认改键方案失败'); return; }
      keybindState = r.keybind || keybindState;
      keybindState = ensureKeybindUiState();
      if (typeof keybindState.switchMod !== 'number') keybindState.switchMod = 1;
      if (typeof keybindState.switchKey !== 'number') keybindState.switchKey = 117;
      const sw = $('keybindSwitch');
      if (sw) {
        sw.setAttribute('aria-checked', String(!!keybindState.enabled));
        sw.classList.toggle('on', !!keybindState.enabled);
      }
      const chat = $('keybindChatSwitch');
      if (chat) {
        chat.setAttribute('aria-checked', String(keybindState.chatSafe === true));
        chat.classList.toggle('on', keybindState.chatSafe === true);
      }
      renderKeybindGroupOptions();
      renderKeybindSchemeOptions();
      renderKeybindMaps();
      renderKeybindStatus();
      g_lastManualSwitch = Date.now();
      const ar = await api.applyKeybind();
      if (ar && ar.ok) showToast(window.__t ? window.__t('keybind.resetAllDone') : '已恢复默认改键方案');
      else showToast(ar && ar.error ? ar.error : '改键程序启动失败');
    } catch (e) {
      showToast('恢复默认改键方案失败');
    } finally {
      resetAllBtn.disabled = false;
    }
  });
}
let timerState = { enabled: false, mod: 1, key: 80 };
let cameraHotkeyState = { out: { mod: 1, key: 39 }, in: { mod: 1, key: 37 } };
let recordHotkeyState = { start: { mod: 1, key: 82 }, stop: { mod: 1, key: 84 } }; // 默认 Alt+P
let activeHotkeyCapture = null; // 当前正在录入的快捷键（用于拦截系统全局热键并提示冲突）

function hotkeyName(mod, key) {
  let s = '';
  if (mod & 2) s += 'Ctrl+';
  if (mod & 1) s += 'Alt+';
  if (mod & 4) s += 'Shift+';
  s += vkName(key);
  return s;
}

// 解析「Ctrl+Alt+F8」这种热键字符串为 { mod, key }
function parseHotkeyLabelStr(label) {
  const s = String(label || '').trim().toUpperCase();
  if (!s) return null;
  const parts = s.split('+').map((x) => x.trim()).filter(Boolean);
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
    const fixed = { INSERT: 45, DELETE: 46, HOME: 36, END: 35, PAGEUP: 33, PAGEDOWN: 34, PGUP: 33, PGDN: 34 };
    key = fixed[keyTok] || 0;
  }
  return key ? { mod, key } : null;
}

// 全局热键冲突检测：改键切换方案 / 计时器 / 音乐暂停 / 队友大招面板 不能重复
function describeHotkeyConflict(mod, key, selfKind) {
  const m = Number(mod), k = Number(key);
  const list = [];
  if (selfKind !== 'switchScheme') {
    const sm = keybindState && typeof keybindState.switchMod === 'number' ? keybindState.switchMod : 1;
    const sk = keybindState && typeof keybindState.switchKey === 'number' ? keybindState.switchKey : 117;
    list.push({ name: '改键切换方案', mod: sm, key: sk });
  }
  if (selfKind !== 'timer') {
    list.push({ name: '计时器', mod: timerState.mod, key: timerState.key });
  }
  if (selfKind !== 'music') {
    const mh = (typeof musicHotkeyState !== 'undefined' && musicHotkeyState) ? musicHotkeyState : { mod: 1, key: 77 };
    list.push({ name: '音乐暂停/继续', mod: mh.mod, key: mh.key });
  }
  if (selfKind !== 'ally' && allyCurrent && allyCurrent.config && allyCurrent.config.hotkey) {
    const ah = parseHotkeyLabelStr(allyCurrent.config.hotkey);
    if (ah) list.push({ name: '队友大招面板', mod: ah.mod, key: ah.key });
  }
  const ch = cameraHotkeyState || { out: { mod: 1, key: 39 }, in: { mod: 1, key: 37 } };
  if (selfKind !== 'cameraOut') list.push({ name: '拉视野·拉远', mod: ch.out.mod, key: ch.out.key });
  if (selfKind !== 'cameraIn') list.push({ name: '拉视野·拉近', mod: ch.in.mod, key: ch.in.key });
  const rh = recordHotkeyState || { start: { mod: 1, key: 82 }, stop: { mod: 1, key: 84 } };
  if (selfKind !== 'recordStart') list.push({ name: '开始录制', mod: rh.start.mod, key: rh.start.key });
  if (selfKind !== 'recordStop') list.push({ name: '停止录制', mod: rh.stop.mod, key: rh.stop.key });
  for (const e of list) {
    if (Number(e.mod) === m && Number(e.key) === k) {
      const msg = '⚠ 冲突：' + hotkeyName(m, k) + ' 已被「' + e.name + '」占用，请换一个组合键';
      try { showToast(msg); } catch (err) {}
      return msg;
    }
  }
  return '';
}

async function initTimer() {
  try { const r = await api.getTimer(); if (r && r.ok && r.timer) timerState = r.timer; } catch (e) {}
  const sw = $('timerSwitch');
  const btn = $('timerHotkeyBtn');
  const hint = $('timerHotkeyHint');
  const resetBtn = $('timerResetBtn');
  const status = $('timerStatus');

  const render = () => {
    if (sw) { sw.setAttribute('aria-checked', String(!!timerState.enabled)); sw.classList.toggle('on', !!timerState.enabled); }
    if (btn) btn.textContent = hotkeyName(timerState.mod, timerState.key);
    if (status) { status.textContent = timerState.enabled ? '已开启' : '未开启'; status.className = 'status-dot ' + (timerState.enabled ? 'status-on' : 'status-off'); }
  };
  render();

  const applyTimer = async (tip) => {
    const prevEnabled = !timerState.enabled;
    try {
      const r = await api.setTimer(timerState);
      if (r && r.ok === false) {
        // 设置失败（例如热键冲突）：把开关拨回去，不能只亮灯不生效
        timerState.enabled = prevEnabled;
        render();
        if (tip) showToast(r.error || '设置失败');
        return r;
      }
      // 计时器走独立进程 war3timer.exe，不再调用 applyKeybind 重启改键组件
      const tr = await api.applyTimer();
      if (tr && tr.ok === false) {
        timerState.enabled = prevEnabled;
        render();
        if (tip) showToast(tr.error || '计时器启动失败');
        return tr;
      }
      if (tip) showToast(timerState.enabled ? '计时器已开启' : '计时器已关闭');
      return r;
    } catch (e) { return null; }
  };

  if (sw) sw.addEventListener('click', () => {
    timerState.enabled = !timerState.enabled;
    render();
    applyTimer(true);
  });

  let capturing = false;
  if (btn) btn.addEventListener('click', () => {
    capturing = true;
    btn.textContent = '请按组合键…';
    if (hint) hint.textContent = '按下你的组合键（如 Alt+F8），Esc 取消';
  });
  document.addEventListener('keydown', async (e) => {
    if (!capturing) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') { capturing = false; render(); if (hint) hint.textContent = '已取消'; return; }
    // 修饰键本身（Shift/Ctrl/Alt/Win）不能当主键，忽略并继续等主键（否则会出现 Alt+Alt）
    if ([16, 17, 18, 91, 92].indexOf(e.keyCode) >= 0) return;
    const mod = (e.ctrlKey ? 2 : 0) | (e.altKey ? 1 : 0) | (e.shiftKey ? 4 : 0);
    const key = e.keyCode;
    // 冲突检测：改键切换方案 / 音乐暂停 不可与计时器重复（动态读取用户自定义快捷键）
    const conflict = describeHotkeyConflict(mod, key, 'timer');
    if (conflict) {
      capturing = false; render();
      if (hint) hint.textContent = conflict;
      return;
    }
    if (mod === 0 && key < 112) {
      if (hint) hint.textContent = '请使用组合键（Ctrl/Alt/Shift+键）或功能键 F1-F12';
      return;
    }
    const prevMod = timerState.mod, prevKey = timerState.key;
    timerState.mod = mod;
    timerState.key = key;
    capturing = false;
    render();
    if (hint) hint.textContent = '已设置为 ' + hotkeyName(mod, key);
    const r = await applyTimer(false);
    if (r && r.ok === false) {
      timerState.mod = prevMod; timerState.key = prevKey;
      render();
      if (hint) hint.textContent = '⚠ ' + (r.error || '设置失败');
    }
  });

  if (resetBtn) resetBtn.addEventListener('click', () => {
    showToast('在游戏里按热键 ' + hotkeyName(timerState.mod, timerState.key) + ' 即可显示 / 隐藏计时（5 秒内只生效一次）');
  });

  const hkResetBtn = $('timerHotkeyResetBtn');
  if (hkResetBtn) hkResetBtn.addEventListener('click', () => {
    timerState.mod = 1;
    timerState.key = 80; // 默认 Alt+P
    capturing = false;
    render();
    if (hint) hint.textContent = '已恢复默认 Alt+P';
    applyTimer(true);
  });
}

// ===== 拉视野 / 录制快捷键（统一捕获与防重复）=====
async function initExtraHotkeys() {
  try {
    const r = await api.getCameraHotkeys();
    if (r && r.ok && r.hotkeys) cameraHotkeyState = { out: r.hotkeys.out, in: r.hotkeys.in };
  } catch (e) {}
  try {
    const r = await api.getRecordHotkeys();
    if (r && r.ok && r.hotkeys) recordHotkeyState = { start: r.hotkeys.start, stop: r.hotkeys.stop };
  } catch (e) {}

  const bindOne = (opt) => {
    const btn = $(opt.btnId);
    const hint = $(opt.hintId);
    const resetBtn = $(opt.resetId);
    if (!btn) return;
    let capturing = false;
    const cur = () => opt.get();
    const render = () => { const h = cur(); btn.textContent = hotkeyName(h.mod, h.key); };
    const save = async (hk, msg) => {
      const prev = { ...cur() };
      opt.set(hk);
      render();
      let r = null;
      try { r = await opt.save(hk); } catch (e) { r = { ok: false, error: '设置失败' }; }
      if (r && r.ok === false) {
        opt.set(prev);
        render();
        const err = r.error || '设置失败';
        if (hint) hint.textContent = '⚠ ' + err;
        showToast(err);
        return;
      }
      if (hint) hint.textContent = '已设置为 ' + hotkeyName(hk.mod, hk.key);
      if (msg) showToast(msg + ' ' + hotkeyName(hk.mod, hk.key));
    };
    btn.addEventListener('click', () => {
      capturing = true;
      btn.textContent = '请按组合键…';
      if (hint) hint.textContent = '按下你的组合键（如 Alt+F8），Esc 取消';
      activeHotkeyCapture = { cancel: (msg) => { capturing = false; activeHotkeyCapture = null; render(); if (hint) hint.textContent = msg; showToast(msg); } };
    });
    document.addEventListener('keydown', async (e) => {
      if (!capturing) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') { capturing = false; activeHotkeyCapture = null; render(); if (hint) hint.textContent = '已取消'; return; }
      if ([16, 17, 18, 91, 92].indexOf(e.keyCode) >= 0) return;
      const mod = (e.ctrlKey ? 2 : 0) | (e.altKey ? 1 : 0) | (e.shiftKey ? 4 : 0);
      const key = e.keyCode;
      const conflict = describeHotkeyConflict(mod, key, opt.kind);
      if (conflict) { capturing = false; activeHotkeyCapture = null; render(); if (hint) hint.textContent = conflict; return; }
      if (mod === 0 && !(key >= 112 && key <= 123)) {
        if (hint) hint.textContent = '请使用组合键（Ctrl/Alt/Shift+键）或功能键 F1-F12';
        return;
      }
      capturing = false; activeHotkeyCapture = null;
      await save({ mod, key }, opt.toast);
    });
    if (resetBtn) resetBtn.addEventListener('click', async () => {
      capturing = false; activeHotkeyCapture = null;
      await save({ ...opt.def }, '已恢复默认');
    });
    render();
  };

  bindOne({
    btnId: 'cameraOutHotkeyBtn', resetId: 'cameraOutHotkeyResetBtn', hintId: 'cameraOutHotkeyHint', kind: 'cameraOut',
    get: () => cameraHotkeyState.out, set: (hk) => { cameraHotkeyState.out = hk; }, def: { mod: 1, key: 39 },
    save: (hk) => api.setCameraHotkey('out', hk), toast: '拉远视野快捷键已设置为',
  });
  bindOne({
    btnId: 'cameraInHotkeyBtn', resetId: 'cameraInHotkeyResetBtn', hintId: 'cameraInHotkeyHint', kind: 'cameraIn',
    get: () => cameraHotkeyState.in, set: (hk) => { cameraHotkeyState.in = hk; }, def: { mod: 1, key: 37 },
    save: (hk) => api.setCameraHotkey('in', hk), toast: '拉近视野快捷键已设置为',
  });
  bindOne({
    btnId: 'recordStartHotkeyBtn', resetId: 'recordStartHotkeyResetBtn', hintId: 'recordStartHotkeyHint', kind: 'recordStart',
    get: () => recordHotkeyState.start, set: (hk) => { recordHotkeyState.start = hk; }, def: { mod: 1, key: 82 },
    save: (hk) => api.setRecordHotkey('start', hk), toast: '开始录制快捷键已设置为',
  });
  bindOne({
    btnId: 'recordStopHotkeyBtn', resetId: 'recordStopHotkeyResetBtn', hintId: 'recordStopHotkeyHint', kind: 'recordStop',
    get: () => recordHotkeyState.stop, set: (hk) => { recordHotkeyState.stop = hk; }, def: { mod: 1, key: 84 },
    save: (hk) => api.setRecordHotkey('stop', hk), toast: '停止录制快捷键已设置为',
  });
  if (typeof api.onRecordHotkey === 'function') {
    api.onRecordHotkey((action) => {
      // 正在录入快捷键时，系统全局热键会先被拦截；此时立即提示冲突并禁止录入、阻止触发原功能
      if (activeHotkeyCapture && typeof activeHotkeyCapture.cancel === 'function') {
        const hk = action === 'stop' ? recordHotkeyState.stop : recordHotkeyState.start;
        const name = action === 'stop' ? '停止录制' : '开始录制';
        const msg = '⚠ 冲突：' + hotkeyName(hk.mod, hk.key) + ' 已被「' + name + '」占用，请换一个组合键';
        activeHotkeyCapture.cancel(msg);
        return;
      }
      const btn = $(action === 'stop' ? 'recordStopBtn' : 'recordStartBtn');
      if (btn && !btn.disabled) btn.click();
    });
  }
}

// ===== 直播间回收站 =====
function initTrash() {
  const openBtn = $('openTrashBtn');
  const modal = $('trashModal');
  const closeBtn = $('trashCloseBtn');
  const list = $('trashList');
  if (!openBtn || !modal || !list) return;

  const render = async () => {
    list.innerHTML = '';
    let rooms = [];
    try { const r = await api.getLiveTrash(); rooms = (r && r.rooms) || []; } catch (e) {}
    if (!rooms.length) {
      const empty = document.createElement('div');
      empty.className = 'live-empty muted';
      empty.textContent = '回收站是空的';
      list.appendChild(empty);
      return;
    }
    for (const room of rooms) {
      const item = document.createElement('div');
      item.className = 'trash-item';
      const body = document.createElement('div');
      body.className = 'trash-item-body';
      const name = document.createElement('div');
      name.className = 'trash-item-name';
      name.textContent = room.name || '(未命名)';
      const meta = document.createElement('div');
      meta.className = 'trash-item-meta muted';
      meta.textContent = (room.category || '') + (room.deletedAt ? ' · 删除于 ' + new Date(room.deletedAt).toLocaleString() : '');
      body.appendChild(name);
      body.appendChild(meta);
      const actions = document.createElement('div');
      actions.className = 'trash-item-actions';
      const restoreBtn = document.createElement('button');
      restoreBtn.className = 'btn-mini';
      restoreBtn.type = 'button';
      restoreBtn.textContent = '恢复';
      restoreBtn.addEventListener('click', async () => {
        try { await api.restoreLiveRoom(room.id); } catch (e) {}
        showToast('已恢复');
        await render();
        await refreshLiveRooms();
      });
      const purgeBtn = document.createElement('button');
      purgeBtn.className = 'btn-mini btn-danger-mini';
      purgeBtn.type = 'button';
      purgeBtn.textContent = '彻底删除';
      purgeBtn.addEventListener('click', async () => {
        try { await api.purgeLiveRoom(room.id); } catch (e) {}
        showToast('已彻底删除');
        await render();
      });
      actions.appendChild(restoreBtn);
      actions.appendChild(purgeBtn);
      item.appendChild(body);
      item.appendChild(actions);
      list.appendChild(item);
    }
  };

  openBtn.addEventListener('click', async () => {
    modal.style.display = 'flex';
    await render();
  });
  if (closeBtn) closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
}

// ===== 单机AI =====
async function refreshAiInfo(force) {
  try {
    const info = await api.getAiInfo();
    if (!info || !info.ok) return;
    const inp = $('war3ExeInput');
    if (inp && (force === true || document.activeElement !== inp)) inp.value = info.war3ExePath || '';
    const pathInfo = $('aiPathInfo');
    if (pathInfo) {
      pathInfo.textContent = '';
      const appendLabelValue = (label, value) => {
        const l = document.createElement('span'); l.textContent = label; pathInfo.appendChild(l);
        const v = document.createElement('span'); v.textContent = String(value); pathInfo.appendChild(v);
      };
      if (info.war3ExePath) appendLabelValue('当前：', info.war3ExePath);
      else if (info.war3Dirs && info.war3Dirs.length) appendLabelValue('已识别魔兽目录：', info.war3Dirs[0]);
      else pathInfo.textContent = '尚未识别魔兽目录，请点「浏览」选择 war3.exe';
    }
    const toolsInfo = $('aiToolsInfo');
    if (toolsInfo) {
      toolsInfo.textContent = `版本转换器：${info.versionConverter ? '已找到' : '未找到'} · 分辨率设置：${info.resTool ? '已找到' : '未找到'}`;
    }
  } catch (e) {}
}

function initAi() {
  refreshAiInfo();

  const inp = $('war3ExeInput');
  if (inp) inp.addEventListener('change', async () => {
    const r = await api.setWar3Exe(inp.value.trim());
    if (r && r.ok) { showToast('已设置魔兽路径'); refreshAiInfo(); }
    else showToast((r && r.error) || '路径无效');
  });

  const browseBtn = $('war3ExeBrowseBtn');
  if (browseBtn) browseBtn.addEventListener('click', async () => {
    const r = await api.browseWar3Exe();
    if (r && r.ok) { showToast('已设置魔兽路径'); refreshAiInfo(); }
    else if (r && r.error) showToast(r.error);
  });

  const autoBtn = $('war3ExeAutoBtn');
  if (autoBtn) {
    const AI_SEARCH_COOLDOWN_MS = 30000;
    let aiSearchBusy = false;
    let aiSearchCoolUntil = 0;
    let aiSearchTimer = null;
    const aiSearchIdleText = () => (window.__t ? window.__t('ai.autoDetect') : '自动搜索');
    const renderAiSearchCooldown = () => {
      if (aiSearchBusy) return;
      const leftMs = aiSearchCoolUntil - Date.now();
      if (leftMs > 0) {
        autoBtn.disabled = true;
        autoBtn.classList.add('cooling');
        autoBtn.textContent = '自动搜索（' + Math.ceil(leftMs / 1000) + 's）';
        if (!aiSearchTimer) aiSearchTimer = setInterval(renderAiSearchCooldown, 500);
      } else {
        if (aiSearchTimer) { clearInterval(aiSearchTimer); aiSearchTimer = null; }
        autoBtn.disabled = false;
        autoBtn.classList.remove('cooling');
        autoBtn.textContent = aiSearchIdleText();
      }
    };
    autoBtn.addEventListener('click', async () => {
      if (aiSearchBusy || Date.now() < aiSearchCoolUntil) return;
      aiSearchBusy = true;
      aiSearchCoolUntil = Date.now() + AI_SEARCH_COOLDOWN_MS;
      autoBtn.disabled = true;
      autoBtn.classList.add('cooling');
      autoBtn.textContent = '搜索中…';
      let r = null;
      try { r = await api.autoDetectWar3(); } catch (e) {}
      if (r && r.cooldown && r.remainingMs) {
        aiSearchCoolUntil = Math.max(aiSearchCoolUntil, Date.now() + Number(r.remainingMs || 0));
      }
      if (r && r.ok) {
        // 立即回填主进程实际写入的路径，不等待后续刷新，避免自动搜索后输入框仍是旧路径
        const inpEl = $('war3ExeInput');
        if (inpEl && r.war3ExePath) inpEl.value = r.war3ExePath;
        try { await refreshAiInfo(true); } catch (e) {}
        const n = r.foundCount || 1;
        showToast(n > 1 ? `已自动搜索到魔兽（共发现 ${n} 个，已选最优）` : '已自动搜索到魔兽');
      } else if (!(r && r.cooldown)) {
        showToast((r && r.error) || '未找到魔兽');
      }
      aiSearchBusy = false;
      renderAiSearchCooldown();
    });
  }

  const fixBtn = $('aiFixBtn');
  if (fixBtn) fixBtn.addEventListener('click', async () => {
    const left = cooldownLeft('aimap');
    if (left > 0) { showToast(`为了魔兽争霸3稳定运行，请 ${left} 秒后再操作`); return; }
    fixBtn.disabled = true;
    const orig = fixBtn.textContent;
    fixBtn.textContent = '正在修复…';
    try {
      const r = await api.fixAiMap();
      if (r && r.ok) showToast(r.copied > 0 ? `已修复AI地图（${r.copied}处）` : 'AI地图修复文件已存在');
      else showToast((r && r.error) || '修复失败');
    } catch (e) { showToast('修复失败'); }
    if (fixBtn.textContent === '正在修复…') fixBtn.textContent = orig;
    startCooldown('aimap', [fixBtn], () => { fixBtn.textContent = window.__t('ai.fixBtn'); });
  });

  const openV = $('aiOpenVersionBtn');
  if (openV) openV.addEventListener('click', async () => {
    const r = await api.openWar3Tool('version');
    if (!r || !r.ok) showToast((r && r.error) || '未找到版本转换器');
  });
  const openR = $('aiOpenResBtn');
  if (openR) openR.addEventListener('click', async () => {
    const r = await api.openWar3Tool('res');
    if (!r || !r.ok) showToast((r && r.error) || '未找到分辨率设置工具');
  });

  const bindLaunchWar3 = (btn, options, okMsg) => {
    if (!btn) return;
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      const orig = btn.textContent;
      btn.textContent = '启动中…';
      let r = null;
      try { r = await api.launchWar3(options); } catch (e) {}
      btn.disabled = false;
      btn.textContent = orig;
      if (r && r.ok) showToast(okMsg);
      else showToast((r && r.error) || '启动失败，请先设置路径');
    });
  };
  bindLaunchWar3($('aiLaunchBtn'), { auto: true }, '已启动魔兽争霸3，正在进入选择地图');
  bindLaunchWar3($('aiLaunchOnlyBtn'), { auto: false }, '已启动魔兽争霸3');

  const mapsBtn = $('aiMapsBtn');
  if (mapsBtn) mapsBtn.addEventListener('click', async () => {
    const left = cooldownLeft('aimaps');
    if (left > 0) { showToast(`为了魔兽争霸3稳定运行，请 ${left} 秒后再操作`); return; }
    mapsBtn.disabled = true;
    const orig = mapsBtn.textContent;
    mapsBtn.textContent = '正在注入…';
    try {
      const r = await api.injectAiMaps();
      if (r && r.ok) showToast(r.copied > 0 ? `已注入真三AI地图（${r.copied}张）` : '真三AI地图已存在');
      else showToast((r && r.error) || '注入失败');
    } catch (e) { showToast('注入失败'); }
    if (mapsBtn.textContent === '正在注入…') mapsBtn.textContent = orig;
    startCooldown('aimaps', [mapsBtn], () => { mapsBtn.textContent = window.__t('ai.mapsBtn'); });
  });
}

// ===== 直达顶部按钮 =====
function initBackToTop() {
  const btn = $('backToTopBtn');
  if (!btn) return;
  const scroller = $('contentScroll');
  const target = scroller || document.documentElement;
  btn.addEventListener('click', () => {
    if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  const toggle = () => {
    const y = scroller ? scroller.scrollTop : (window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0);
    btn.classList.toggle('show', y > 300);
  };
  target.addEventListener('scroll', toggle, { passive: true });
  toggle();
}

// ===== 标签页拖动排序 =====
async function restoreTabOrder() {
  try {
    const r = await api.getTabOrder();
    if (!r || !r.ok || !Array.isArray(r.order) || !r.order.length) return;
    const nav = $('tabNav');
    if (!nav) return;
    const byId = {};
    nav.querySelectorAll('.tab-btn').forEach((b) => { byId[b.dataset.tab] = b; });
    // 按保存顺序依次 append（appendChild 会移动元素到末尾），还原用户排列
    const saved = r.order.filter((id) => byId[id]);
    for (const id of saved) nav.appendChild(byId[id]);
    // 未被记录的 tab 追加到末尾，保持相对顺序
    for (const b of nav.querySelectorAll('.tab-btn')) {
      if (!r.order.includes(b.dataset.tab)) nav.appendChild(b);
    }
  } catch (e) {}
}

function initTabDrag() {
  const nav = $('tabNav');
  if (!nav) return;
  let dragged = null;

  const getOrder = () => Array.from(nav.querySelectorAll('.tab-btn')).map((b) => b.dataset.tab);

  nav.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.draggable = true;
    btn.addEventListener('dragstart', (e) => {
      dragged = btn;
      btn.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', btn.dataset.tab); } catch (err) {}
    });
    btn.addEventListener('dragend', () => {
      btn.classList.remove('dragging');
      nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('drag-over'));
      dragged = null;
    });
    btn.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (!dragged || btn === dragged) return;
      const rect = btn.getBoundingClientRect();
      // 鼠标在按钮左半边=插到它前面，右半边=插到它后面
      const before = (e.clientX - rect.left) < (rect.width / 2);
      btn.dataset.insertBefore = before ? '1' : '0';
      nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('drag-over', b === btn));
    });
    btn.addEventListener('dragleave', (e) => {
      if (btn.contains(e.relatedTarget)) return;
      btn.classList.remove('drag-over');
    });
    btn.addEventListener('drop', (e) => {
      e.preventDefault();
      btn.classList.remove('drag-over');
      if (!dragged || dragged === btn) return;
      const before = btn.dataset.insertBefore === '1';
      delete btn.dataset.insertBefore;
      if (before) nav.insertBefore(dragged, btn);
      else nav.insertBefore(dragged, btn.nextSibling);
      persistTabOrder(getOrder());
    });
  });
}

async function persistTabOrder(order) {
  try { await api.saveTabOrder(order); } catch (e) {}
  showToast('已调整标签页顺序');
}

// 顶部品牌"天光云影解说"点击直达抖音主页
const AUTHOR_DOUYIN_HOME = 'https://www.douyin.com/user/MS4wLjABAAAAenYFGWUV-2KRnrLetaRyg5VJLqnyJ927JkjJalOVOQXSAp9V_168Z-gKhCm9Kdr2?from_tab_name=main&vid=7719761819685883171';
// V6.0.54：页脚本人主页（点击直达 / 复制链接；微信无网页主页，点击复制微信号）
const AUTHOR_SOCIALS = {
  github: { label: 'GitHub', url: 'https://github.com/tianyunjieshuo' },
  gitee: { label: 'Gitee', url: 'https://gitee.com/tianyunjieshuo' },
  douyin: { label: '抖音', url: AUTHOR_DOUYIN_HOME },
  wechat: { label: '微信', wechatId: '天光云影解说' },
  x: { label: 'X', url: 'https://x.com/tianguangyun' },
};

function initAuthorSocials() {
  const root = $('authorSocials');
  if (!root) return;
  const openLocks = {};
  const copyValue = async (key) => {
    const info = AUTHOR_SOCIALS[key];
    if (!info) return false;
    const text = info.wechatId || info.url || '';
    if (!text) return false;
    try {
      const r = await api.copyText(text);
      const ok = !(r && r.ok === false);
      showToast(ok ? (info.wechatId ? '已复制微信号：' + info.wechatId : '已复制 ' + info.label + ' 主页链接') : '复制失败');
      return ok;
    } catch (err) {
      showToast('复制失败');
      return false;
    }
  };
  root.addEventListener('click', async (e) => {
    const openBtn = e.target.closest('[data-author-open]');
    if (openBtn) {
      e.preventDefault();
      const key = openBtn.getAttribute('data-author-open');
      const info = AUTHOR_SOCIALS[key];
      if (!info) return;
      if (info.wechatId) {
        await copyValue('wechat');
        return;
      }
      if (openLocks[key]) return;
      openLocks[key] = true;
      try {
        if (api.openExternal) await api.openExternal(info.url);
      } catch (err) {
        showToast('打开失败，请点“复制”后自行打开');
      }
      setTimeout(() => { openLocks[key] = false; }, 3000);
      return;
    }
    const copyBtn = e.target.closest('[data-author-copy]');
    if (copyBtn) {
      e.preventDefault();
      await copyValue(copyBtn.getAttribute('data-author-copy'));
    }
  });
}
function initBrandLink() {
  const link = $('brandDouyinLink');
  if (!link) return;
  let locked = false;
  link.addEventListener('click', async (e) => {
    e.preventDefault();
    if (locked) return;  // 10 秒内重复点击忽略，防止连点打开多个网页
    locked = true;
    link.classList.add('locked');
    try {
      if (api.openExternal) await api.openExternal(AUTHOR_DOUYIN_HOME);
    } catch (err) {}
    setTimeout(() => {
      locked = false;
      link.classList.remove('locked');
    }, 10000);
  });
}

// 改键输入框右键菜单：玩家复制了 Num7 后可以直接右键粘贴
function initKeybindContextMenu() {
  const menu = $('keybindCtxMenu');
  const pasteBtn = $('keybindCtxPaste');
  const list = $('keybindMapList');
  if (!menu || !pasteBtn || !list) return;
  let target = null;
  const hide = () => { menu.style.display = 'none'; target = null; };

  list.addEventListener('contextmenu', (e) => {
    const input = e.target.closest('.keybind-dst');
    if (!input) { hide(); return; } // 其它区域保留系统右键菜单
    e.preventDefault();
    target = input;
    menu.style.display = 'block';
    const x = Math.max(8, Math.min(e.clientX, window.innerWidth - menu.offsetWidth - 8));
    const y = Math.max(8, Math.min(e.clientY, window.innerHeight - menu.offsetHeight - 8));
    menu.style.left = x + 'px';
    menu.style.top = y + 'px';
  });

  pasteBtn.addEventListener('click', async () => {
    if (!target) return hide();
    const input = target;
    hide();
    let text = '';
    try { const r = await api.readText(); if (r && r.ok) text = r.text || ''; } catch (err) {}
    if (!text) { showToast('剪贴板为空'); return; }
    const s = input.selectionStart == null ? input.value.length : input.selectionStart;
    const en = input.selectionEnd == null ? s : input.selectionEnd;
    input.setRangeText(text, s, en, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.focus();
    showToast('已粘贴');
  });

  document.addEventListener('mousedown', (e) => {
    if (menu.style.display === 'block' && !menu.contains(e.target)) hide();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  window.addEventListener('blur', hide);
}

// 改键面板视频教程：打开视频主页，或复制链接自行打开；主页里搜索「魔兽工具箱火速版教程」
function initKeybindTutorial() {
  const btn = $('keybindTutorialBtn');
  if (btn) {
    let locked = false;
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      if (locked) return;
      locked = true;
      btn.classList.add('locked');
      try {
        if (api.openExternal) await api.openExternal(AUTHOR_DOUYIN_HOME);
      } catch (err) { showToast('打开失败，请点「复制视频链接」'); }
      setTimeout(() => { locked = false; btn.classList.remove('locked'); }, 5000);
    });
  }
  const copyBtn = $('keybindTutorialCopyBtn');
  if (copyBtn) copyBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      const r = await api.copyText(AUTHOR_DOUYIN_HOME);
      showToast(r && r.ok === false ? '复制失败' : '已复制视频链接');
    } catch (err) { showToast('复制失败'); }
  });
}

// 资源区链接：最新版文档 + 五个资源项共用的网盘链接
const RESOURCE_LINKS = {
  tencent: 'https://docs.qq.com/doc/DTUtucnRQRWV6cXRW',
  feishu: 'https://my.feishu.cn/wiki/OZH0wmRoVi0wGikdcLTcBqT560f?from=from_copylink',
  baidu: 'https://pan.baidu.com/s/1077vzLqaB2rbw-SlsZ8-Qw?pwd=tyjs',
  quark: 'https://pan.quark.cn/s/705ffec8783f#/list/share/3be5025f9ac84d47abce1f06e787de2f',
  quarkBackup: 'https://pan.quark.cn/s/6a8e98b345f6',
};
const RESOURCE_LABELS = {
  tencent: '腾讯文档', feishu: '飞书文档',
  baidu: '百度网盘', quark: '夸克网盘', quarkBackup: '备用链接',
};

function initResources() {
  const panel = $('tab-resources');
  if (!panel) return;
  let openLocked = false;

  panel.addEventListener('click', async (e) => {
    // 打开链接
    const openBtn = e.target.closest('[data-netdisk-open]');
    if (openBtn) {
      e.preventDefault();
      if (openLocked) return;
      const url = RESOURCE_LINKS[openBtn.getAttribute('data-netdisk-open')];
      if (!url) return;
      openLocked = true;
      try {
        if (api.openExternal) await api.openExternal(url);
      } catch (err) { showToast('打开失败，请点「复制」后自行打开'); }
      setTimeout(() => { openLocked = false; }, 3000);
      return;
    }

    // 复制链接
    const copyBtn = e.target.closest('[data-netdisk-copy]');
    if (copyBtn) {
      e.preventDefault();
      const key = copyBtn.getAttribute('data-netdisk-copy');
      const url = RESOURCE_LINKS[key];
      if (!url) return;
      try {
        const r = await api.copyText(url);
        showToast(r && r.ok === false ? '复制失败' : '已复制' + (RESOURCE_LABELS[key] || '链接'));
      } catch (err) { showToast('复制失败'); }
      return;
    }

    // 隐藏整行（最新版下载 / 统一下载）
    const hideEntryBtn = e.target.closest('[data-hide-entry]');
    if (hideEntryBtn) {
      e.preventDefault();
      const card = $(hideEntryBtn.getAttribute('data-hide-entry'));
      if (!card) return;
      const hidden = card.classList.toggle('hide-entry');
      hideEntryBtn.textContent = hidden ? '显示' : '隐藏';
      hideEntryBtn.title = hidden ? '显示这一行' : '隐藏这一行';
      return;
    }

    // 隐藏 / 显示网盘名称和文档名称（按钮固定显示「隐藏/显示」）
    const hideNamesBtn = e.target.closest('#resHideNetdiskNamesBtn');
    if (hideNamesBtn) {
      e.preventDefault();
      const hidden = panel.classList.toggle('hide-netdisk-names');
      showToast(hidden ? '已隐藏网盘和文档名称' : '已显示网盘和文档名称');
    }
  });
}

// 直播监控
let liveCheckTimer = null;
let hideLiveUrl = false;
let showLiveViewers = true;
let refreshLiveRoomsFn = null;
// 分类/平台缓存 + 已解锁分类（session 内有效，重启软件后重新上锁，更安全）
let liveCategoriesData = [];   // [{ name, locked }]
let livePlatformsData = [];    // [name]
let videoCategoriesData = [];  // [{ name, locked }]
const unlockedCategories = new Map(); // key: 'type|分类名' -> 解锁时间戳（10 秒时效）
const UNLOCK_TTL = 10000; // 解锁有效期 10 秒，超时自动重新上锁隐藏

// 某分类是否处于 10 秒解锁窗口内
function isCategoryUnlocked(type, cat) {
  const t = unlockedCategories.get(type + '|' + cat);
  if (!t) return false;
  return (Date.now() - t) < UNLOCK_TTL;
}

// 通用解锁：弹密码框，校验通过后临时解锁 10 秒，返回是否成功
async function tryUnlockCategory(type, cat) {
  const pwd = await promptText('解锁分类「' + cat + '」', '请输入密码（忘记密码可联系我微信 zhensan688）', '', { isPassword: true });
  if (pwd === null) return false;
  const r = await api.verifyCategoryPassword(type, cat, pwd);
  if (r && r.match) {
    unlockedCategories.set(type + '|' + cat, Date.now());
    showToast(r.super ? '已用超级密码解锁（10 秒后自动上锁）' : '已解锁（10 秒后自动上锁）');
    return true;
  }
  showToast(r && r.superUsed ? '该超级密码已作废，请换一个' : '密码错误');
  return false;
}

// 通用文本输入弹窗（返回输入值，取消返回 null）
function promptText(title, placeholder, value, opts = {}) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box">
        <div class="modal-title">${escapeHtml(title)}</div>
        <div class="modal-body">
          <input type="${opts.isPassword ? 'password' : 'text'}" class="live-input modal-input" placeholder="${escapeHtml(placeholder || '')}" value="${escapeHtml(value || '')}" autocomplete="off">
        </div>
        <div class="modal-actions">
          <button class="btn-mini modal-cancel" type="button">取消</button>
          <button class="btn btn-primary modal-ok" type="button">确定</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    const input = overlay.querySelector('.modal-input');
    let done = false;
    const close = (val) => { if (done) return; done = true; overlay.remove(); resolve(val); };
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') close(input.value);
      else if (e.key === 'Escape') close(null);
    });
    overlay.querySelector('.modal-ok').addEventListener('click', () => close(input.value));
    overlay.querySelector('.modal-cancel').addEventListener('click', () => close(null));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(null); });
    setTimeout(() => input.focus(), 0);
  });
}

// 分类管理弹窗（type: 'live' | 'video'），返回是否有改动
function manageCategories(type, title) {
  return new Promise((resolve) => {
    const list = type === 'video' ? videoCategoriesData : liveCategoriesData;
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box modal-box-wide">
        <div class="modal-title">${escapeHtml(title)}</div>
        <div class="modal-body">
          <div class="modal-cat-list"></div>
          <div class="modal-add-row">
            <input type="text" class="live-input modal-input" placeholder="新分类名称">
            <button class="btn btn-primary modal-add-btn" type="button">新建分类</button>
          </div>
          <div class="muted" style="font-size:12px;margin-top:8px;">🔒 上锁分类的条目不会在列表显示，输入密码（或超级密码）可临时查看 10 秒，超时自动重新上锁。忘记密码可联系我微信 zhensan688。</div>
        </div>
        <div class="modal-actions"><button class="btn-mini modal-cancel" type="button">关闭</button></div>
      </div>
    `;
    document.body.appendChild(overlay);
    const listEl = overlay.querySelector('.modal-cat-list');
    const addInput = overlay.querySelector('.modal-add-row .modal-input');
    const addBtn = overlay.querySelector('.modal-add-btn');
    let changed = false;
    let closed = false;
    const close = () => { if (closed) return; closed = true; overlay.remove(); resolve(changed); };

    const render = () => {
      listEl.innerHTML = '';
      if (list.length === 0) {
        listEl.innerHTML = '<div class="muted" style="padding:8px 0;">还没有分类</div>';
        return;
      }
      for (const c of list) {
        const row = document.createElement('div');
        row.className = 'modal-cat-item';
        const fb = type === 'video' ? '默认' : '其他';
        const isFallback = c.name === fb;
        row.innerHTML = `
          <span class="modal-cat-name">${c.locked ? '🔒 ' : ''}${escapeHtml(c.name)}${isFallback ? ' <span class="muted" style="font-size:11px;">（默认）</span>' : ''}</span>
          <button class="btn-mini modal-cat-pwd" type="button">${c.locked ? '改密码' : '设密码'}</button>
          ${c.locked ? '<button class="btn-mini modal-cat-clearpwd" type="button">清密码</button>' : ''}
          ${isFallback ? '' : '<button class="btn-mini modal-cat-rename" type="button">重命名</button>'}
          ${isFallback ? '' : '<button class="btn-mini modal-cat-del" type="button">删除</button>'}
        `;
        row.querySelector('.modal-cat-pwd').addEventListener('click', async () => {
          const pwd = await promptText('设置「' + c.name + '」的密码', '输入密码（留空则不上锁）', '', { isPassword: true });
          if (pwd === null) return;
          const r = await api.setCategoryPassword(type, c.name, pwd);
          if (r && r.ok) {
            c.locked = !!pwd.trim();
            unlockedCategories.delete(type + '|' + c.name); // 设/改密码后强制重新上锁
            changed = true;
            showToast(pwd.trim() ? '已设置密码' : '已取消密码');
            render();
          }
          else showToast(r && r.error ? r.error : '设置失败');
        });
        if (c.locked) {
          row.querySelector('.modal-cat-clearpwd').addEventListener('click', async () => {
            const r = await api.setCategoryPassword(type, c.name, '');
            if (r && r.ok) {
              c.locked = false;
              unlockedCategories.delete(type + '|' + c.name);
              changed = true;
              showToast('已清除密码');
              render();
            }
            else showToast(r && r.error ? r.error : '清除失败');
          });
        }
        const renameBtn = row.querySelector('.modal-cat-rename');
        if (renameBtn) renameBtn.addEventListener('click', async () => {
          const nm = await promptText('重命名分类', '输入新名称', c.name);
          if (nm === null || !nm.trim() || nm.trim() === c.name) return;
          const r = await api.renameCategory(type, c.name, nm.trim());
          if (r && r.ok) { c.name = nm.trim(); changed = true; showToast('已重命名'); render(); }
          else showToast(r && r.error ? r.error : '重命名失败');
        });
        const delBtn = row.querySelector('.modal-cat-del');
        if (delBtn) delBtn.addEventListener('click', async () => {
          const ok = await api.confirmDialog('确定删除分类「' + c.name + '」吗？\n该分类下的条目将归入默认分类。');
          if (!ok || !ok.ok) return;
          const r = await api.deleteCategory(type, c.name);
          if (r && r.ok) { const i = list.findIndex((x) => x.name === c.name); if (i >= 0) list.splice(i, 1); changed = true; showToast('已删除分类'); render(); }
          else showToast(r && r.error ? r.error : '删除失败');
        });
        listEl.appendChild(row);
      }
    };

    addBtn.addEventListener('click', async () => {
      const nm = addInput.value.trim();
      if (!nm) { showToast('请输入分类名'); return; }
      const r = await api.addCategory(type, nm);
      if (r && r.ok) { list.push({ name: nm, locked: false }); addInput.value = ''; changed = true; showToast('已新建分类'); render(); }
      else showToast(r && r.error ? r.error : '新建失败');
    });
    addInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addBtn.click(); });
    overlay.querySelector('.modal-cancel').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    render();
  });
}

// 直播平台管理弹窗，返回是否有改动
function managePlatforms() {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box modal-box-wide">
        <div class="modal-title">直播平台管理</div>
        <div class="modal-body">
          <div class="modal-cat-list"></div>
          <div class="modal-add-row">
            <input type="text" class="live-input modal-input" placeholder="新平台名称">
            <button class="btn btn-primary modal-add-btn" type="button">新建平台</button>
          </div>
        </div>
        <div class="modal-actions"><button class="btn-mini modal-cancel" type="button">关闭</button></div>
      </div>
    `;
    document.body.appendChild(overlay);
    const listEl = overlay.querySelector('.modal-cat-list');
    const addInput = overlay.querySelector('.modal-add-row .modal-input');
    const addBtn = overlay.querySelector('.modal-add-btn');
    let changed = false;
    let closed = false;
    const close = () => { if (closed) return; closed = true; overlay.remove(); resolve(changed); };

    const render = () => {
      listEl.innerHTML = '';
      for (const p of livePlatformsData) {
        const row = document.createElement('div');
        row.className = 'modal-cat-item';
        row.innerHTML = `
          <span class="modal-cat-name">${escapeHtml(p)}</span>
          <button class="btn-mini modal-cat-rename" type="button">重命名</button>
          <button class="btn-mini modal-cat-del" type="button">删除</button>
        `;
        row.querySelector('.modal-cat-rename').addEventListener('click', async () => {
          const nm = await promptText('重命名平台', '输入新名称', p);
          if (nm === null || !nm.trim() || nm.trim() === p) return;
          const r = await api.renameLivePlatform(p, nm.trim());
          if (r && r.ok) { const i = livePlatformsData.indexOf(p); if (i >= 0) livePlatformsData[i] = nm.trim(); changed = true; showToast('已重命名'); render(); }
          else showToast(r && r.error ? r.error : '重命名失败');
        });
        row.querySelector('.modal-cat-del').addEventListener('click', async () => {
          const ok = await api.confirmDialog('确定删除平台「' + p + '」吗？\n使用该平台的直播间将归入「抖音」。');
          if (!ok || !ok.ok) return;
          const r = await api.deleteLivePlatform(p);
          if (r && r.ok) { const i = livePlatformsData.indexOf(p); if (i >= 0) livePlatformsData.splice(i, 1); changed = true; showToast('已删除平台'); render(); }
          else showToast(r && r.error ? r.error : '删除失败');
        });
        listEl.appendChild(row);
      }
    };

    addBtn.addEventListener('click', async () => {
      const nm = addInput.value.trim();
      if (!nm) { showToast('请输入平台名'); return; }
      const r = await api.addLivePlatform(nm);
      if (r && r.ok) { livePlatformsData.push(nm); addInput.value = ''; changed = true; showToast('已新建平台'); render(); }
      else showToast(r && r.error ? r.error : '新建失败');
    });
    addInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addBtn.click(); });
    overlay.querySelector('.modal-cancel').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    render();
  });
}

function initLiveMonitor() {
  const addBtn = $('liveAddBtn');
  const nameInput = $('liveNameInput');
  const urlInput = $('liveUrlInput');
  const catSelect = $('liveCategorySelect');
  const platSelect = $('livePlatformSelect');
  const listEl = $('liveList');
  if (!addBtn || !listEl) return;

  const currentCategory = () => (catSelect ? catSelect.value : '');

  const renderCategoryOptions = () => {
    if (!catSelect) return;
    const cur = catSelect.value;
    catSelect.innerHTML = '<option value="">全部分类</option>' +
      liveCategoriesData.map((c) => `<option value="${escapeHtml(c.name)}">${c.locked ? '🔒 ' : ''}${escapeHtml(c.name)}</option>`).join('');
    if (cur && liveCategoriesData.some((c) => c.name === cur)) catSelect.value = cur;
  };
  const renderPlatformOptions = () => {
    if (!platSelect) return;
    const cur = platSelect.value;
    platSelect.innerHTML = livePlatformsData.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('');
    if (cur && livePlatformsData.includes(cur)) platSelect.value = cur;
  };

  const appendRoomItem = (room, st) => {
    const online = st ? !!st.online : false;
    const viewers = online && st && typeof st.viewers === 'number' && st.viewers > 0 ? st.viewers : null;
    const urlText = hideLiveUrl ? '🔒 链接已隐藏' : room.url;
    const viewersHtml = (showLiveViewers && viewers) ? `<span class="live-item-viewers">🔥 ${formatViewers(viewers)} 人在线</span>` : '';
    const item = document.createElement('div');
    item.className = 'live-item';
    item.innerHTML = `
      <span class="live-item-status ${online ? 'online' : 'offline'}"></span>
      <span class="live-item-cat">${escapeHtml(room.category || '其他')}</span>
      <span class="live-item-name">${escapeHtml(room.name)}</span>
      <span class="live-item-url">${escapeHtml(urlText)}</span>
      <button class="btn-mini live-item-copy" type="button">复制</button>
      ${viewersHtml}
      <span class="live-item-state ${online ? 'on' : 'off'}">${online ? '直播中' : (st && st.error ? '检测失败' : '未开播')}</span>
      <a class="live-item-open" href="${escapeHtml(room.url)}" target="_blank" rel="noopener">查看</a>
      <button class="btn-mini live-item-rename" type="button">重命名</button>
      <button class="live-item-del" data-id="${room.id}" type="button">删除</button>
    `;
    // 复制链接
    item.querySelector('.live-item-copy').addEventListener('click', async () => {
      let ok = false;
      try { const r = await api.copyText(room.url); ok = !!(r && r.ok); } catch (e) {}
      showToast(ok ? '已复制链接' : '复制失败，请手动复制');
    });
    // 查看：点击后锁定 10 秒，防止连点重复打开多个直播间页面
    const openLink = item.querySelector('.live-item-open');
    let locked = false;
    openLink.addEventListener('click', (e) => {
      if (locked) { e.preventDefault(); return; }
      locked = true;
      openLink.classList.add('locked');
      openLink.textContent = '已打开';
      setTimeout(() => {
        locked = false;
        openLink.classList.remove('locked');
        openLink.textContent = '查看';
      }, 10000);
    });
    // 重命名主播
    item.querySelector('.live-item-rename').addEventListener('click', async () => {
      const nm = await promptText('重命名主播', '输入新的主播名', room.name);
      if (nm === null || !nm.trim()) return;
      const r = await api.renameLiveRoom(room.id, nm.trim());
      if (r && r.ok) { showToast('已重命名'); await refreshLiveRooms(); }
      else showToast(r && r.error ? r.error : '重命名失败');
    });
    item.querySelector('.live-item-del').addEventListener('click', async () => {
      await api.removeLiveRoom(room.id);
      showToast('已移入回收站，可随时恢复');
      await refreshLiveRooms();
    });
    listEl.appendChild(item);
  };

  const renderList = (rooms, statuses) => {
    if (!rooms || rooms.length === 0) {
      listEl.innerHTML = '<div class="live-empty muted">还没有添加直播间，选择类别和平台、输入主播名和链接后点「添加监控」</div>';
      return;
    }
    const selCat = currentCategory();
    const filtered = rooms.filter((r) => (r.category || '其他') === selCat || selCat === '');
    // 上锁且未解锁（或已超时）的分类条目完全不在列表里出现
    const visible = filtered.filter((r) => {
      const cat = r.category || '其他';
      const catInfo = liveCategoriesData.find((c) => c.name === cat);
      const isLocked = catInfo && catInfo.locked;
      return !isLocked || isCategoryUnlocked('live', cat);
    });
    if (visible.length === 0) {
      listEl.innerHTML = '<div class="live-empty muted">' + (selCat ? '该分类已上锁或没有直播间' : '当前没有可显示的直播间') + '</div>';
      return;
    }
    // 按分类分组
    const groups = new Map();
    for (const room of visible) {
      const cat = room.category || '其他';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(room);
    }
    listEl.innerHTML = '';
    for (const [cat, arr] of groups) {
      for (const room of arr) appendRoomItem(room, statuses && statuses[room.id]);
    }
  };

  const refreshLiveRooms = async () => {
    try {
      const r = await api.getLiveRooms();
      const rooms = r && r.rooms ? r.rooms : [];
      if (r && Array.isArray(r.categories)) liveCategoriesData = r.categories;
      if (r && Array.isArray(r.platforms)) livePlatformsData = r.platforms;
      renderCategoryOptions();
      renderPlatformOptions();
      // 检查状态
      let statuses = {};
      try {
        const cr = await api.checkLiveRooms();
        if (cr && cr.ok && cr.results) {
          for (const s of cr.results) statuses[s.id] = s;
        }
      } catch (e) {}
      renderList(rooms, statuses);
      // 同步通知/里程碑/显示人数/隐藏链接开关状态
      renderLiveNotify(r);
      renderLiveMilestone(r);
      renderShowViewers(r);
      renderHideLiveUrl(r);
    } catch (e) {}
  };
  refreshLiveRoomsFn = refreshLiveRooms;

  addBtn.addEventListener('click', async () => {
    const name = nameInput.value.trim();
    const url = urlInput.value.trim();
    const category = catSelect ? catSelect.value : '其他';
    const platform = platSelect ? platSelect.value : '抖音';
    if (!url) { showToast('请输入直播间链接'); return; }
    const r = await api.addLiveRoom(name, url, category, platform);
    if (r && r.ok) {
      // 添加到加锁分类时，强制重新上锁，新条目也必须输密码才能看
      const actualCat = (r.room && r.room.category) || category || '其他';
      const catInfo = liveCategoriesData.find((c) => c.name === actualCat);
      if (catInfo && catInfo.locked) unlockedCategories.delete('live|' + actualCat);
      nameInput.value = '';
      urlInput.value = '';
      showToast('已添加监控');
      await refreshLiveRooms();
    } else {
      showToast(r && r.error ? r.error : '添加失败');
    }
  });

  // 切换分类筛选：选中上锁分类时先弹密码框解锁
  if (catSelect) {
    catSelect.addEventListener('change', async () => {
      const cat = catSelect.value;
      if (!cat) { await refreshLiveRooms(); return; } // 全部分类
      const catInfo = liveCategoriesData.find((c) => c.name === cat);
      const isLocked = catInfo && catInfo.locked;
      if (isLocked && !isCategoryUnlocked('live', cat)) {
        const ok = await tryUnlockCategory('live', cat);
        if (ok) {
          await refreshLiveRooms();
          setTimeout(() => {
            const cur = catSelect.value;
            const catInfo = liveCategoriesData.find((c) => c.name === cur);
            if (cur && catInfo && catInfo.locked && !isCategoryUnlocked('live', cur)) catSelect.value = '';
            refreshLiveRooms();
          }, UNLOCK_TTL); // 10 秒后自动重新上锁
        } else {
          catSelect.value = '';
          await refreshLiveRooms();
        }
      } else {
        await refreshLiveRooms();
      }
    });
  }

  // 管理分类
  const mgrCatBtn = $('manageLiveCategoryBtn');
  if (mgrCatBtn) mgrCatBtn.addEventListener('click', async () => {
    const changed = await manageCategories('live', '直播监控分类');
    if (changed) await refreshLiveRooms();
  });
  // 管理平台
  const mgrPlatBtn = $('manageLivePlatformBtn');
  if (mgrPlatBtn) mgrPlatBtn.addEventListener('click', async () => {
    const changed = await managePlatforms();
    if (changed) await refreshLiveRooms();
  });

  // 初始加载
  refreshLiveRooms();
  // 每 5 分钟自动刷新一次开播状态与在线人数（主进程后台同频串行检测，彻底避免高频请求触发风控）
  liveCheckTimer = setInterval(refreshLiveRooms, 300000);
}

// 开播通知开关
function renderLiveNotify(r) {
  const sw = $('liveNotifySwitch');
  const sound = $('liveSoundCheck');
  if (!sw) return;
  const notify = !!(r && r.notify);
  sw.classList.toggle('on', notify);
  sw.setAttribute('aria-checked', notify ? 'true' : 'false');
  if (sound) sound.checked = !!(r && r.notifySound !== false);
}

function initLiveNotifySwitch() {
  const sw = $('liveNotifySwitch');
  const sound = $('liveSoundCheck');
  if (!sw) return;
  sw.addEventListener('click', async () => {
    const cur = sw.getAttribute('aria-checked') === 'true';
    const next = !cur;
    const r = await api.setLiveNotify(next, sound ? sound.checked : true);
    if (r && r.ok) {
      sw.classList.toggle('on', next);
      sw.setAttribute('aria-checked', next ? 'true' : 'false');
      showToast(next ? '开播通知已开启' : '开播通知已关闭');
    }
  });
  if (sound) {
    sound.addEventListener('change', async () => {
      await api.setLiveNotify(sw.getAttribute('aria-checked') === 'true', sound.checked);
    });
  }
}

// 在线人数里程碑提醒开关
function renderLiveMilestone(r) {
  const sw = $('liveMilestoneSwitch');
  if (!sw) return;
  const on = !!(r && r.milestoneNotify !== false);
  sw.classList.toggle('on', on);
  sw.setAttribute('aria-checked', on ? 'true' : 'false');
}

function initLiveMilestoneSwitch() {
  const sw = $('liveMilestoneSwitch');
  if (!sw) return;
  sw.addEventListener('click', async () => {
    const next = sw.getAttribute('aria-checked') !== 'true';
    const r = await api.setLiveMilestone(next);
    if (r && r.ok) {
      sw.classList.toggle('on', next);
      sw.setAttribute('aria-checked', next ? 'true' : 'false');
      showToast(next ? '在线人数提醒已开启' : '在线人数提醒已关闭');
    }
  });
}

// 列表显示在线人数开关
function renderShowViewers(r) {
  const sw = $('showViewersSwitch');
  if (!sw) return;
  const on = !!(r && r.showLiveViewers !== false);
  showLiveViewers = on;
  sw.classList.toggle('on', on);
  sw.setAttribute('aria-checked', on ? 'true' : 'false');
}

function initShowViewersSwitch() {
  const sw = $('showViewersSwitch');
  if (!sw) return;
  sw.addEventListener('click', async () => {
    const next = sw.getAttribute('aria-checked') !== 'true';
    const r = await api.setShowLiveViewers(next);
    if (r && r.ok) {
      showLiveViewers = next;
      sw.classList.toggle('on', next);
      sw.setAttribute('aria-checked', next ? 'true' : 'false');
      showToast(next ? '在线人数显示已开启' : '在线人数显示已关闭');
      // 立即刷新列表，应用徽标显隐效果
      if (typeof refreshLiveRoomsFn === 'function') refreshLiveRoomsFn();
    }
  });
}

// 一键隐藏直播间链接（普通按钮，点击切换隐藏/显示）
function renderHideLiveUrl(r) {
  const btn = $('hideLiveUrlBtn');
  if (!btn) return;
  const on = !!(r && r.hideLiveUrl);
  hideLiveUrl = on;
  btn.textContent = on ? '🔓 显示链接' : '🔒 一键隐藏链接';
  btn.classList.toggle('active', on);
}

function initHideLiveUrlBtn() {
  const btn = $('hideLiveUrlBtn');
  if (!btn) return;
  let hideLiveUrlUserToggled = false;
  const updateBtn = () => {
    btn.textContent = hideLiveUrl ? '🔓 显示链接' : '🔒 一键隐藏链接';
    btn.classList.toggle('active', hideLiveUrl);
  };
  btn.addEventListener('click', async () => {
    hideLiveUrlUserToggled = true;
    const next = !hideLiveUrl;
    const r = await api.setHideLiveUrl(next);
    if (r && r.ok) {
      hideLiveUrl = next;
      updateBtn();
      showToast(next ? '已隐藏直播间链接' : '已显示直播间链接');
      // 立即刷新列表，应用链接隐藏效果（不必等定时器）
      if (typeof refreshLiveRoomsFn === 'function') refreshLiveRoomsFn();
    }
  });
  // 软件运行 60 秒后自动隐藏直播链接（除非用户手动切换过）
  setTimeout(async () => {
    if (!hideLiveUrlUserToggled) {
      const r = await api.setHideLiveUrl(true);
      if (r && r.ok) {
        hideLiveUrl = true;
        updateBtn();
        if (typeof refreshLiveRoomsFn === 'function') refreshLiveRoomsFn();
      }
    }
  }, 30000);
}

// 直播页推荐位：显示/隐藏（记住状态，下次打开保持）
function initLiveRecommend() {
  const recBtn = $('liveRecommendBtn');
  const hideBtn = $('liveRecommendHideBtn');
  const showBtn = $('liveRecommendShowBtn');
  if (!recBtn || !hideBtn || !showBtn) return;
  const KEY = 'war3_live_recommend_hidden';
  let hidden = false;
  try { hidden = localStorage.getItem(KEY) === '1'; } catch (e) {}
  const render = () => {
    recBtn.style.display = hidden ? 'none' : '';
    hideBtn.style.display = hidden ? 'none' : '';
    showBtn.style.display = hidden ? '' : 'none';
  };
  const setHidden = (next) => {
    hidden = !!next;
    try { localStorage.setItem(KEY, hidden ? '1' : '0'); } catch (e) {}
    render();
    showToast(hidden ? '已隐藏推荐' : '已显示推荐');
  };
  recBtn.addEventListener('click', () => setHidden(true));
  hideBtn.addEventListener('click', () => setHidden(true));
  showBtn.addEventListener('click', () => setHidden(false));
  render();
}

function formatViewers(n) {
  if (n == null || isNaN(n)) return '';
  if (n >= 10000) {
    const w = n / 10000;
    return (Number.isInteger(w) ? String(w) : w.toFixed(1)) + '万';
  }
  return String(n);
}

// 魔兽视频博主
function initVideoList() {
  const addBtn = $('videoAddBtn');
  const nameInput = $('videoNameInput');
  const urlInput = $('videoUrlInput');
  const catSelect = $('videoCategorySelect');
  const listEl = $('videoList');
  if (!addBtn || !listEl) return;

  const currentCategory = () => (catSelect ? catSelect.value : '');

  const renderCategoryOptions = () => {
    if (!catSelect) return;
    const cur = catSelect.value;
    catSelect.innerHTML = '<option value="">全部分类</option>' +
      videoCategoriesData.map((c) => `<option value="${escapeHtml(c.name)}">${c.locked ? '🔒 ' : ''}${escapeHtml(c.name)}</option>`).join('');
    if (cur && videoCategoriesData.some((c) => c.name === cur)) catSelect.value = cur;
  };

  const appendAuthorItem = (a) => {
    const item = document.createElement('div');
    item.className = 'live-item';
    item.innerHTML = `
      <span class="resource-icon">🎬</span>
      <span class="live-item-cat">${escapeHtml(a.category || '默认')}</span>
      <span class="live-item-name">${escapeHtml(a.name)}</span>
      <span class="live-item-url">${escapeHtml(a.url)}</span>
      <button class="btn-mini live-item-copy" type="button">复制</button>
      <a class="live-item-open" href="${escapeHtml(a.url)}" target="_blank" rel="noopener">查看主页</a>
      <button class="btn-mini live-item-rename" type="button">重命名</button>
      <button class="live-item-del" data-id="${a.id}" type="button">删除</button>
    `;
    // 复制链接
    item.querySelector('.live-item-copy').addEventListener('click', async () => {
      let ok = false;
      try { const r = await api.copyText(a.url); ok = !!(r && r.ok); } catch (e) {}
      showToast(ok ? '已复制链接' : '复制失败，请手动复制');
    });
    // 查看主页：点击后锁定 10 秒，防止连点重复打开多个网页
    const openLink = item.querySelector('.live-item-open');
    let locked = false;
    openLink.addEventListener('click', (e) => {
      if (locked) { e.preventDefault(); return; }
      locked = true;
      openLink.classList.add('locked');
      openLink.textContent = '已打开';
      setTimeout(() => {
        locked = false;
        openLink.classList.remove('locked');
        openLink.textContent = '查看主页';
      }, 10000);
    });
    // 重命名博主
    item.querySelector('.live-item-rename').addEventListener('click', async () => {
      const nm = await promptText('重命名博主', '输入新的博主名', a.name);
      if (nm === null || !nm.trim()) return;
      const r = await api.renameVideoAuthor(a.id, nm.trim());
      if (r && r.ok) { showToast('已重命名'); await refreshAuthors(); }
      else showToast(r && r.error ? r.error : '重命名失败');
    });
    item.querySelector('.live-item-del').addEventListener('click', async () => {
      await api.removeVideoAuthor(a.id);
      showToast('已删除博主');
      await refreshAuthors();
    });
    listEl.appendChild(item);
  };

  const renderList = (authors) => {
    if (!authors || authors.length === 0) {
      listEl.innerHTML = '<div class="live-empty muted">还没有添加视频博主，输入博主名和主页链接后点「添加博主」</div>';
      return;
    }
    const selCat = currentCategory();
    const filtered = authors.filter((a) => (a.category || '默认') === selCat || selCat === '');
    // 上锁且未解锁（或已超时）的分类条目完全不在列表里出现
    const visible = filtered.filter((a) => {
      const cat = a.category || '默认';
      const catInfo = videoCategoriesData.find((c) => c.name === cat);
      const isLocked = catInfo && catInfo.locked;
      return !isLocked || isCategoryUnlocked('video', cat);
    });
    if (visible.length === 0) {
      listEl.innerHTML = '<div class="live-empty muted">' + (selCat ? '该分类已上锁或没有视频博主' : '当前没有可显示的视频博主') + '</div>';
      return;
    }
    // 按分类分组
    const groups = new Map();
    for (const a of visible) {
      const cat = a.category || '默认';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(a);
    }
    listEl.innerHTML = '';
    for (const [cat, arr] of groups) {
      for (const a of arr) appendAuthorItem(a);
    }
  };

  const refreshAuthors = async () => {
    try {
      const r = await api.getVideoAuthors();
      if (r && Array.isArray(r.categories)) videoCategoriesData = r.categories;
      renderCategoryOptions();
      renderList(r && r.authors ? r.authors : []);
    } catch (e) {}
  };

  addBtn.addEventListener('click', async () => {
    const name = nameInput.value.trim();
    const url = urlInput.value.trim();
    const category = catSelect ? catSelect.value : '默认';
    if (!url) { showToast('请输入主页链接'); return; }
    const r = await api.addVideoAuthor(name, url, category);
    if (r && r.ok) {
      // 添加到加锁分类时，强制重新上锁，新条目也必须输密码才能看
      const actualCat = (r.author && r.author.category) || category || '默认';
      const catInfo = videoCategoriesData.find((c) => c.name === actualCat);
      if (catInfo && catInfo.locked) unlockedCategories.delete('video|' + actualCat);
      nameInput.value = '';
      urlInput.value = '';
      showToast('已添加博主');
      await refreshAuthors();
    } else {
      showToast(r && r.error ? r.error : '添加失败');
    }
  });

  // 切换分类筛选：选中上锁分类时先弹密码框解锁
  if (catSelect) {
    catSelect.addEventListener('change', async () => {
      const cat = catSelect.value;
      if (!cat) { await refreshAuthors(); return; } // 全部分类
      const catInfo = videoCategoriesData.find((c) => c.name === cat);
      const isLocked = catInfo && catInfo.locked;
      if (isLocked && !isCategoryUnlocked('video', cat)) {
        const ok = await tryUnlockCategory('video', cat);
        if (ok) {
          await refreshAuthors();
          setTimeout(() => {
            const cur = catSelect.value;
            const catInfo = videoCategoriesData.find((c) => c.name === cur);
            if (cur && catInfo && catInfo.locked && !isCategoryUnlocked('video', cur)) catSelect.value = '';
            refreshAuthors();
          }, UNLOCK_TTL); // 10 秒后自动重新上锁
        } else {
          catSelect.value = '';
          await refreshAuthors();
        }
      } else {
        await refreshAuthors();
      }
    });
  }

  // 管理分类
  const mgrBtn = $('manageVideoCategoryBtn');
  if (mgrBtn) mgrBtn.addEventListener('click', async () => {
    const changed = await manageCategories('video', '视频博主分类');
    if (changed) await refreshAuthors();
  });

  refreshAuthors();
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

// toast 提示
let toastTimer = null;
function showToast(msg) {
  const t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

// V6.0.35：功勋码兑换成功后的留言卡片，固定展示 10 秒
let creatorMessageTimer = null;
function hideCreatorMessage() {
  clearTimeout(creatorMessageTimer);
  creatorMessageTimer = null;
  const box = $('creatorMessage');
  if (box) box.classList.remove('show');
}
function showCreatorMessage(note, durationMs) {
  const box = $('creatorMessage');
  const body = $('creatorMessageBody');
  if (!box || !body) return;
  body.textContent = String(note == null ? '' : note);
  box.classList.add('show');
  clearTimeout(creatorMessageTimer);
  const ms = Math.max(1000, Number(durationMs) || 10000);
  creatorMessageTimer = setTimeout(() => {
    box.classList.remove('show');
    creatorMessageTimer = null;
  }, ms);
}

// 开启「显蓝冲突检测」前的说明弹窗
function confirmManaConflictEnable() {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box mana-conflict-box">
        <div class="modal-title">显蓝冲突检测</div>
        <div class="modal-body">
          <div class="mana-conflict-text" id="manaConflictMainText">勾选后，你可能无法开启其他显蓝工具，关闭后，恢复正常。</div>
          <div class="mana-conflict-extra" id="manaConflictExtraText">如果平台自带显蓝，请先关闭平台显蓝，再开启本软件显蓝，先关后开。</div>
        </div>
        <div class="modal-actions">
          <button class="btn-mini modal-cancel" type="button">取消</button>
          <button class="btn btn-primary modal-ok" type="button">开启</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    const mainEl = overlay.querySelector('#manaConflictMainText');
    const extraEl = overlay.querySelector('#manaConflictExtraText');
    if (mainEl) mainEl.textContent = window.__t('mana.conflictMain');
    if (extraEl) extraEl.textContent = window.__t('mana.conflictExtra');
    let done = false;
    const close = (val) => { if (done) return; done = true; overlay.remove(); resolve(val); };
    overlay.querySelector('.modal-ok').addEventListener('click', () => close(true));
    overlay.querySelector('.modal-cancel').addEventListener('click', () => close(false));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(false); });
  });
}

// 显蓝冲突提醒弹窗（检测到加加改键显蓝 / 零度助手显蓝时出现）
let manaConflictModalKey = '';
function showManaConflictModal(conflict) {
  if (!conflict || !conflict.key) return;
  if (manaConflictModalKey === conflict.key) return;
  manaConflictModalKey = conflict.key;
  const old = document.querySelector('.modal-overlay.mana-conflict-alert');
  if (old) old.remove();
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay mana-conflict-alert';
  overlay.innerHTML = `
    <div class="modal-box mana-conflict-box">
      <div class="modal-title">⚠ 显蓝冲突提醒</div>
      <div class="modal-body">
        <div class="mana-conflict-text">${escapeHtml(conflict.message || '检测到其他显蓝工具正在运行，会与本软件显蓝冲突。')}</div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-primary modal-ok mana-conflict-ack" type="button">知道了，忽略</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  const key = conflict.key;
  const btn = overlay.querySelector('.mana-conflict-ack');
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    overlay.remove();
    if (manaConflictModalKey === key) manaConflictModalKey = '';
    try { await api.ackManaConflict(key); } catch (e) {}
  });
}

// 一键隐藏 + 点击复制微信号
function initContactFeatures() {
  // 一键隐藏二维码与联系方式
  const hideBtn = $('hideBtn');
  const btnText = $('hideBtnText');
  const panel = $('contactPanel');
  if (hideBtn && panel) {
    const brandLine = $('brandLine');
    const applyHidden = (hidden) => {
      const aside = panel.closest('.side-col');
      if (aside) aside.classList.toggle('collapsed', hidden);
      panel.classList.toggle('hidden', hidden);
      hideBtn.classList.toggle('hidden-mode', hidden);
      const showBtn = $('showSideBtn');
      if (showBtn) showBtn.style.display = hidden ? 'flex' : 'none';
      if (brandLine) brandLine.style.visibility = hidden ? 'hidden' : 'visible';
      btnText.textContent = hidden ? '已隐藏（点击恢复显示）' : '一键隐藏二维码与联系方式';
    };
    // 每次启动默认显示，不持久化用户之前的隐藏状态
    let hidden = false;
    applyHidden(false);
    let userManuallyToggled = false;
    hideBtn.addEventListener('click', () => {
      userManuallyToggled = true;
      hidden = !hidden;
      applyHidden(hidden);
      showToast(hidden ? '已隐藏二维码与联系方式' : '已恢复显示');
    });
    // 侧栏收起后，右下角浮动按钮可一键恢复
    const showSideBtn = $('showSideBtn');
    if (showSideBtn) showSideBtn.addEventListener('click', () => {
      userManuallyToggled = true;
      hidden = false;
      applyHidden(false);
      showToast('已恢复显示');
    });
    // 启动 60 秒后自动隐藏（除非用户已手动切换过）
    setTimeout(() => {
      if (!userManuallyToggled) {
        hidden = true;
        applyHidden(true);
      }
    }, 30000);
  }

  // 点击微信号/公众号复制
  document.querySelectorAll('.contact-item').forEach((item) => {
    item.addEventListener('click', async () => {
      const text = item.getAttribute('data-copy');
      if (!text) return;
      let ok = false;
      try {
        const r = await api.copyText(text);
        ok = !!(r && r.ok);
      } catch (e) {}
      if (!ok) {
        try {
          await navigator.clipboard.writeText(text);
          ok = true;
        } catch (e) {}
      }
      showToast(ok ? `已复制：${text}` : `复制失败，请手动复制：${text}`);
    });
  });

  // 自己的广告卡片：点击复制合作微信
  const adCard = $('adCard');
  if (adCard) {
    adCard.addEventListener('click', async () => {
      let ok = false;
      try {
        const r = await api.copyText('zhensan688');
        ok = !!(r && r.ok);
      } catch (e) {}
      showToast(ok ? '已复制合作微信：zhensan688' : '合作联系微信 zhensan688');
    });
  }

  // 隐藏/显示广告（标题栏与内容一起隐藏，只留恢复按钮；软件运行 60 秒后自动隐藏）
  const hideAdBtn = $('hideAdBtn');
  const mainAdSection = $('mainAdSection');
  if (hideAdBtn && mainAdSection) {
    let adUserToggled = false;
    const applyAdHidden = (hidden) => {
      mainAdSection.classList.toggle('ad-hidden', hidden);
      hideAdBtn.textContent = hidden ? '显示隐藏内容' : '隐藏广告';
    };
    applyAdHidden(false);
    hideAdBtn.addEventListener('click', () => {
      adUserToggled = true;
      const hidden = !mainAdSection.classList.contains('ad-hidden');
      applyAdHidden(hidden);
      showToast(hidden ? '已隐藏广告内容' : '已显示广告内容');
    });
    setTimeout(() => { if (!adUserToggled) applyAdHidden(true); }, 30000);
  }
}

// ===== 录制功能（ffmpeg gdigrab 录制桌面，主进程 spawn ffmpeg） =====
let recordState = {
  recording: false,
  outputPath: '',
};

function initRecord() {
  const startBtn = $('recordStartBtn');
  const stopBtn = $('recordStopBtn');
  if (!startBtn || !stopBtn) return;

  const setStatus = (recording) => {
    recordState.recording = recording;
    const dot = $('recordStatus');
    if (dot) {
      dot.textContent = recording ? '录制中' : '未录制';
      dot.className = 'status-dot ' + (recording ? 'status-on' : 'status-off');
    }
    if (startBtn) startBtn.disabled = recording;
    if (stopBtn) stopBtn.disabled = !recording;
  };

  const setInfo = (text, cls) => {
    const info = $('recordInfo');
    if (info) { info.textContent = text; info.className = cls || 'muted'; }
  };

  // 枚举到的第一个麦克风设备名（用于 mic / both 模式）
  let detectedMic = '';
  const wmToggle = $('recordWatermark');
  const gammaSel = $('recordGamma');
  const gammaRow = $('recordGammaRow');
  const gammaHint = $('recordGammaHint');

  // 自定义保存目录（空=系统「视频」文件夹）
  let saveDir = '';
  let defaultSaveDir = '';

  // 收集当前面板参数
  function collectSettings() {
    return {
      format: $('recordFormat') ? $('recordFormat').value : 'mp4',
      fps: $('recordFps') ? parseInt($('recordFps').value, 10) : 30,
      res: $('recordRes') ? $('recordRes').value : '960x540',
      quality: $('recordQuality') ? $('recordQuality').value : 'low',
      audioMode: $('recordAudio') ? $('recordAudio').value : 'both',
      watermark: wmToggle ? wmToggle.checked : true,
      gamma: gammaSel ? parseFloat(gammaSel.value) : 0.1,
      saveDir: saveDir || '',
    };
  }

  // 保存当前面板参数（自动持久化）
  async function saveCurrentSettings() {
    try { await api.saveRecordSettings(collectSettings()); } catch (e) {}
  }

  // 更新保存位置显示文字
  function updateSaveDirText(defaultDir) {
    if (defaultDir) defaultSaveDir = defaultDir;
    const el = $('recordSaveDirText');
    if (!el) return;
    if (saveDir) {
      el.textContent = saveDir;
      el.title = '自定义目录：' + saveDir;
      el.classList.add('save-dir-custom');
    } else {
      el.textContent = '默认（系统「视频」文件夹）';
      el.title = defaultSaveDir ? ('默认目录：' + defaultSaveDir) : '点击右侧按钮修改';
      el.classList.remove('save-dir-custom');
    }
  }

  // 把保存的参数应用到表单（在音频下拉重建后调用）
  async function applySettings() {
    let s = null;
    try { s = await api.getRecordSettings(); } catch (e) {}
    if (!s || typeof s !== 'object') return;
    const setVal = (id, val) => { const el = $(id); if (el && val !== undefined && val !== null) el.value = String(val); };
    setVal('recordFormat', s.format);
    setVal('recordFps', s.fps);
    setVal('recordRes', s.res);
    setVal('recordQuality', s.quality);
    setVal('recordAudio', s.audioMode);
    setVal('recordGamma', s.gamma);
    if (wmToggle && s.watermark !== undefined) wmToggle.checked = !!s.watermark;
    saveDir = typeof s.saveDir === 'string' ? s.saveDir : '';
    updateSaveDirText(s.defaultDir);
    updateGammaAvailability();
  }

  // 加载音频选项（固定四种语义选项），完成后恢复已保存参数
  async function loadAudioDevices() {
    const sel = $('recordAudio');
    if (!sel) return;
    try {
      const r = await api.getAudioDevices();
      if (r && r.ok && Array.isArray(r.devices) && r.devices.length) {
        detectedMic = r.devices[0];
      }
    } catch (e) {}
    const html =
      '<option value="none">不录制音频</option>' +
      '<option value="system">仅录制系统声音</option>' +
      '<option value="mic">仅录制麦克风声音</option>' +
      '<option value="both">麦克风+桌面声音</option>';
    sel.innerHTML = html;
    await applySettings();
  }
  loadAudioDevices();

  // 水印与画面亮度（伽马）联动（防作弊）：
  //   开启水印 → 画面亮度默认为 0.1，可自由调节（伽马曲线，不改亮度偏移）
  //   关闭水印 → 画面亮度强制归零并禁用调节
  function updateGammaAvailability() {
    const wmOn = wmToggle ? wmToggle.checked : true;
    if (gammaSel) {
      if (wmOn) {
        // 刚开启水印且当前被锁在 0 时，回到默认 0.1
        if (gammaSel.value === '0') gammaSel.value = '0.1';
      } else {
        gammaSel.value = '0';
      }
      gammaSel.disabled = !wmOn;
    }
    if (gammaRow) gammaRow.style.opacity = wmOn ? '1' : '0.45';
    if (gammaHint) gammaHint.textContent = wmOn
      ? ''
      : '关闭水印时为防止作弊，画面亮度固定为 0';
  }
  // 所有参数控件变化时自动保存
  ['recordFormat', 'recordFps', 'recordRes', 'recordQuality', 'recordAudio', 'recordGamma'].forEach((id) => {
    const el = $(id);
    if (el) el.addEventListener('change', saveCurrentSettings);
  });
  if (wmToggle) {
    wmToggle.addEventListener('change', () => { updateGammaAvailability(); saveCurrentSettings(); });
    updateGammaAvailability();
  }

  // 选择自定义保存目录
  const chooseDirBtn = $('recordChooseDirBtn');
  const resetDirBtn = $('recordResetDirBtn');
  if (chooseDirBtn) {
    chooseDirBtn.addEventListener('click', async () => {
      try {
        const r = await api.chooseRecordDir();
        if (!r || !r.ok) {
          if (r && !r.canceled && r.error) showToast('选择目录失败：' + r.error);
          return;
        }
        saveDir = r.dir || '';
        updateSaveDirText();
        await saveCurrentSettings();
        showToast('保存位置已设为：' + saveDir);
      } catch (e) {
        showToast('选择目录失败：' + (e.message || e));
      }
    });
  }
  if (resetDirBtn) {
    resetDirBtn.addEventListener('click', async () => {
      saveDir = '';
      updateSaveDirText();
      await saveCurrentSettings();
      showToast('已恢复默认保存位置（系统「视频」文件夹）');
    });
  }

  // 监听主进程录制结束事件
  api.onRecordStopped((data) => {
    if (!recordState.recording) return;
    setStatus(false);

    const aborted = data && data.aborted;
    const err = data && data.error;
    if (err) {
      setInfo('✗ 录制失败：' + err, 'result-err');
      showToast('录制失败：' + err);
    } else if (aborted) {
      setInfo('✓ 录制已停止，文件已保存', 'result-ok');
      showToast('录制已保存');
    } else {
      setInfo('✓ 录制完成，文件已保存', 'result-ok');
      showToast('录制已保存');
    }
    // 录制结束后自动打开所在文件夹（优先用主进程返回的实际路径）
    const savedPath = (data && data.outputPath) || recordState.outputPath;
    if (!err && savedPath) {
      api.openFolder(savedPath);
    }
    recordState.outputPath = '';
  });

  startBtn.addEventListener('click', async () => {
    try {
      const s = collectSettings();
      const [w, h] = String(s.res).split('x').map((n) => parseInt(n, 10));
      const width = w || 960;
      const height = h || 540;

      // 直接开始录制（自动保存到系统「视频」文件夹，不弹保存对话框打断流程）
      const r = await api.startRecording({
        format: s.format, fps: s.fps, width, height,
        audioMode: s.audioMode, micDevice: detectedMic, quality: s.quality,
        watermarkEnabled: s.watermark, gamma: s.gamma,
      });
      if (!r || !r.ok) {
        showToast('录制启动失败：' + (r && r.error ? r.error : '未知错误'));
        return;
      }
      saveCurrentSettings();

      recordState.outputPath = r.outputPath || '';
      setStatus(true);
      setInfo('正在录制桌面… 点击「停止录制」结束并保存', 'result-warn');
      showToast('已开始录制');
    } catch (e) {
      showToast('录制启动失败：' + (e.message || e));
    }
  });

  stopBtn.addEventListener('click', async () => {
    if (!recordState.recording) return;
    try {
      await api.stopRecording();
      // 实际结束由 onRecordStopped 回调处理（ffmpeg 进程 close 后触发）
      setInfo('正在停止录制并保存文件…', 'result-warn');
    } catch (e) {
      showToast('停止失败：' + (e.message || e));
    }
  });
}

// ===== 投稿信息卡 =====
function initContributeCard() {
  const card = $('contributeCard');
  const copyBtn = $('copyEmailBtn');
  const addQQBtn = $('addQQBtn');
  const hideBtn = $('hideContributeBtn');

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      let ok = false;
      try {
        const r = await api.copyText('tianyunjieshuo@qq.com');
        ok = !!(r && r.ok);
      } catch (e) {}
      if (!ok) {
        try { await navigator.clipboard.writeText('tianyunjieshuo@qq.com'); ok = true; } catch (e) {}
      }
      showToast(ok ? '已复制邮箱：tianyunjieshuo@qq.com' : '复制失败，请手动复制');
    });
  }

  if (addQQBtn) {
    addQQBtn.addEventListener('click', async () => {
      // 调起 QQ 聊天窗口 + 顺便复制 QQ 号，方便手动粘贴
      try { if (api.openQQ) await api.openQQ(); } catch (e) {}
      let ok = false;
      try {
        const r = await api.copyText('1660106432');
        ok = !!(r && r.ok);
      } catch (e) {}
      showToast(ok ? '已复制 QQ 号：1660106432，正在打开 QQ…' : '请手动添加 QQ：1660106432');
    });
  }

  // 单独复制 QQ 号
  const copyQQBtn = $('copyQQBtn');
  if (copyQQBtn) {
    copyQQBtn.addEventListener('click', async () => {
      let ok = false;
      try { const r = await api.copyText('1660106432'); ok = !!(r && r.ok); } catch (e) {}
      showToast(ok ? '已复制 QQ 号：1660106432' : '复制失败，请手动复制');
    });
  }

  // 点击微信号复制
  const wechatEl = $('contributeWechat');
  if (wechatEl) {
    wechatEl.addEventListener('click', async () => {
      let ok = false;
      try { const r = await api.copyText('zhensan688'); ok = !!(r && r.ok); } catch (e) {}
      showToast(ok ? '已复制微信：zhensan688' : '复制失败，请手动复制');
    });
  }

  if (hideBtn && card) {
    let contributeUserToggled = false;
    const applyContributeHidden = (hidden) => {
      card.classList.toggle('contribute-hidden', hidden);
      hideBtn.textContent = hidden ? '显示投稿' : '隐藏投稿';
    };
    applyContributeHidden(false);
    hideBtn.addEventListener('click', () => {
      contributeUserToggled = true;
      const hidden = !card.classList.contains('contribute-hidden');
      applyContributeHidden(hidden);
      showToast(hidden ? '已隐藏投稿信息' : '已显示投稿信息');
    });
    // 软件运行 30 秒后自动隐藏
    setTimeout(() => { if (!contributeUserToggled) applyContributeHidden(true); }, 30000);
  }
}

// V6.0.41：软件启动后 5 秒内锁定“队友大招”页签并显示“正在连接中”，5 秒后再恢复可点击
const ALLY_TAB_STARTUP_LOCK_MS = 5000;
const ALLY_TAB_STARTUP_UNLOCK_AT = Date.now() + ALLY_TAB_STARTUP_LOCK_MS;
let allyTabStartupTimer = null;
function isAllyTabStartupLocked() { return Date.now() < ALLY_TAB_STARTUP_UNLOCK_AT; }
function syncAllyTabStartupGate() {
  const btn = document.querySelector('#tabNav .tab-btn[data-tab="allyult"]');
  if (!btn) return;
  const locked = isAllyTabStartupLocked();
  if (locked) {
    btn.dataset.i18n = 'tab.connecting';
    btn.textContent = window.__t ? window.__t('tab.connecting') : '正在连接中';
    btn.disabled = true;
    btn.classList.add('startup-connecting');
    btn.setAttribute('aria-disabled', 'true');
  } else {
    btn.dataset.i18n = 'tab.allyult';
    btn.textContent = window.__t ? window.__t('tab.allyult') : '队友大招';
    btn.disabled = false;
    btn.classList.remove('startup-connecting');
    btn.removeAttribute('aria-disabled');
  }
}
function initAllyTabStartupGate() {
  syncAllyTabStartupGate();
  if (allyTabStartupTimer) clearTimeout(allyTabStartupTimer);
  const wait = Math.max(0, ALLY_TAB_STARTUP_UNLOCK_AT - Date.now());
  allyTabStartupTimer = setTimeout(() => { allyTabStartupTimer = null; syncAllyTabStartupGate(); }, wait);
}

/* ===== V6.0.61 更新页 ===== */
const UPD_LINKS = {
  github: 'https://github.com/tianyunjieshuo/war3tools/releases/latest',
  gitee: 'https://gitee.com/tianyunjieshuo/war3tools/releases',
};
let updState = { downloadUrl: '', downloadName: '', page: '', latest: '', hasUpdate: false };

function setUpdStatus(text, kind) {
  const el = $('updStatus');
  if (!el) return;
  el.textContent = text;
  el.className = 'upd-status' + (kind ? ' ' + kind : '');
}

function setUpdButtons(opts) {
  const dl = $('updDownloadBtn');
  const pg = $('updPageBtn');
  if (dl) dl.style.display = opts && opts.download ? 'inline-flex' : 'none';
  if (pg) pg.style.display = opts && opts.page ? 'inline-flex' : 'none';
}

function setUpdProxyResult(text, kind) {
  const el = $('updProxyResult');
  if (!el) return;
  el.textContent = text || '';
  el.className = 'upd-proxy-result' + (kind ? ' ' + kind : '');
}

// 检测代理是否真的能通（走一次 CONNECT 隧道拉 GitHub 的小文件）
async function updTestProxy(raw, afterSave) {
  const v = String(raw || '').trim();
  if (!v) { setUpdProxyResult(window.__t('updatePage.proxyTestEmpty'), 'err'); return null; }
  setUpdProxyResult('正在检测代理…', 'busy');
  let r = null;
  try { r = await api.updateTestProxy(v); } catch (e) { r = { ok: false, error: e.message || 'fail' }; }
  if (r && r.ok) {
    setUpdProxyResult(window.__t('updatePage.proxyTestOk', { ms: r.ms || 0 }), 'ok');
  } else {
    const err = r && r.error ? r.error : 'fail';
    if (err === 'bad-format') setUpdProxyResult(window.__t('updatePage.proxyTestFormat'), 'err');
    else setUpdProxyResult(window.__t('updatePage.proxyTestBad', { err }), 'err');
    if (!afterSave) showToast(window.__t('updatePage.proxyTestBad', { err }));
  }
  return r;
}

function setUpdProgress(percent, label) {
  const wrap = $('updProgressWrap');
  const fill = $('updProgressFill');
  const text = $('updProgressText');
  if (!wrap || !fill || !text) return;
  if (percent === null) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'flex';
  const pct = Math.max(0, Math.min(100, Math.round(percent || 0)));
  fill.style.width = pct + '%';
  text.textContent = label || pct + '%';
}

function initUpdatePage() {
  const cur = $('updCurrent');
  if (cur) cur.textContent = 'v' + appVersion;
  const input = $('updProxyInput');
  try {
    api.getAppInfo().then((info) => {
      if (!info) return;
      if (cur && info.version) cur.textContent = 'v' + info.version;
      if (typeof info.updateProxy === 'string' && input && !input.value) input.value = info.updateProxy;
    }).catch(() => {});
  } catch (e) {}

  const gh = $('updOpenGithub');
  if (gh) gh.addEventListener('click', () => api.openExternal(UPD_LINKS.github));
  const gt = $('updOpenGitee');
  if (gt) gt.addEventListener('click', () => api.openExternal(UPD_LINKS.gitee));

  const save = $('updProxySave');
  if (save) {
    save.addEventListener('click', async () => {
      const v = (input && input.value ? input.value : '').trim();
      const r = await api.updateSaveProxy(v);
      if (r && r.ok) {
        showToast(v ? window.__t('updatePage.proxySavedOk', { proxy: v }) : '已清空代理，只用直连');
        if (v) await updTestProxy(v, true);
      } else {
        showToast('保存失败，请重试');
      }
    });
  }

  // 代理示例：可选中、可一键复制（玩家自己打 http:// 很容易打错）
  const exampleEl = $('updProxyExample');
  const copyExample = async () => {
    const text = exampleEl ? exampleEl.textContent.trim() : 'http://127.0.0.1:7897';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      if (input) { input.value = text; input.focus(); input.select(); }
      showToast(window.__t('updatePage.proxyCopied'));
    } catch (e) {
      showToast('复制失败，请手动选中示例文字后按 Ctrl+C');
    }
  };
  const copyBtn = $('updProxyCopy');
  if (copyBtn) copyBtn.addEventListener('click', copyExample);
  if (exampleEl) {
    exampleEl.title = '点击复制';
    exampleEl.addEventListener('click', copyExample);
  }

  const testBtn = $('updProxyTest');
  if (testBtn) testBtn.addEventListener('click', async () => {
    const v = (input && input.value ? input.value : '').trim();
    if (!v) { setUpdProxyResult(window.__t('updatePage.proxyTestEmpty'), 'err'); return; }
    await updTestProxy(v, false);
  });

  const check = $('updCheckBtn');
  if (check) check.addEventListener('click', updCheckNow);
  const dl = $('updDownloadBtn');
  if (dl) dl.addEventListener('click', updDownloadNow);
  const pg = $('updPageBtn');
  if (pg) {
    pg.addEventListener('click', () => {
      if (updState.page) api.openExternal(updState.page);
    });
  }
  try {
    api.onUpdateProgress((p) => {
      if (!p) return;
      const pct = Math.round(p.percent || 0);
      const mb = p.total ? `（${(p.received / 1048576).toFixed(1)} / ${(p.total / 1048576).toFixed(1)} MB）` : '';
      setUpdProgress(pct, pct + '%');
      setUpdStatus(window.__t('updatePage.dlBusy', { pct }) + mb, 'busy');
    });
  } catch (e) {}
}

async function updCheckNow() {
  const btn = $('updCheckBtn');
  if (!btn || btn.disabled) return;
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = '正在检查…';
  setUpdProgress(null);
  setUpdButtons({});
  const notes = $('updNotes');
  if (notes) { notes.style.display = 'none'; notes.textContent = ''; }
  setUpdStatus('正在直连 Gitee / GitHub 比对版本号…', 'busy');
  let r = null;
  try { r = await api.updateCheckFull(); } catch (e) { r = { ok: false, error: e.message }; }
  btn.disabled = false;
  btn.textContent = orig;

  if (!r || !r.ok) {
    const proxyHint = window.__t('updatePage.proxyNeedInput');
    if (r && r.needProxy) setUpdStatus(proxyHint, 'err');
    else setUpdStatus('检查失败：' + ((r && r.error) || '网络异常') + '。' + proxyHint, 'err');
    return;
  }

  const srcText = (r.sources || [])
    .map((s) => `${s.label} ${s.version || '-'}${s.via === 'proxy' ? '（走代理）' : ''}`)
    .join(' / ');
  void srcText; // 只留给排查用，界面不再展示各源版本
  updState.latest = r.latest || '';
  updState.hasUpdate = !!r.hasUpdate;
  updState.page = r.page || '';
  updState.downloadUrl = r.downloadUrl || '';
  updState.downloadName = r.downloadName || '';

  if (r.hasUpdate) {
    setUpdStatus(`发现新版本 V${r.latest}（当前 V${r.current}）`, 'ok');
    if (notes) {
      const t = (r.notes || '').trim();
      notes.textContent = t ? t.slice(0, 2000) : '';
      notes.style.display = t ? 'block' : 'none';
    }
    setUpdButtons({ download: !!r.downloadUrl, page: !r.downloadUrl && !!r.page });
  } else {
    setUpdStatus(`已是最新版本 V${r.current}`, 'ok');
    setUpdButtons({});
  }

  const ghDirectFailed = (r.errors || []).some((e) => e.source === 'github' && e.via === 'direct');
  if (ghDirectFailed) {
    const el = $('updStatus');
    if (el) {
      el.textContent += r.proxySet
        ? '\nGitHub 直连失败，已按你填的代理重试。'
        : '\nGitHub 直连失败，可能没取到最新版本；填代理后再检查更准。';
    }
  }
}

async function updDownloadNow() {
  if (!updState.downloadUrl) return;
  const btn = $('updDownloadBtn');
  if (btn) btn.disabled = true;
  setUpdProgress(0);
  setUpdStatus(window.__t('updatePage.dlStart'), 'busy');
  let r = null;
  try { r = await api.updateDownload({ url: updState.downloadUrl, name: updState.downloadName }); } catch (e) {
    r = { ok: false, error: e.message };
  }
  if (btn) btn.disabled = false;
  if (r && r.ok) {
    setUpdProgress(100);
    setUpdStatus(window.__t('updatePage.dlDone'), 'ok');
  } else {
    setUpdProgress(null);
    setUpdStatus(window.__t('updatePage.dlFail', { err: (r && r.error) || '未知错误' }), 'err');
    setUpdButtons({ download: false, page: !!updState.page });
  }
}

/* ===== V6.0.61 常见问题页 ===== */
function renderFaq(keyword) {
  const list = $('faqList');
  if (!list) return;
  const data = Array.isArray(window.FAQ_DATA) ? window.FAQ_DATA : [];
  const kw = String(keyword || '').trim().toLowerCase();
  let html = '';
  let count = 0;
  for (const cat of data) {
    const items = (cat.items || []).filter((it) => {
      if (!kw) return true;
      return (String(it.q) + String(it.a) + String(cat.category)).toLowerCase().includes(kw);
    });
    if (!items.length) continue;
    html += `<div class="faq-cat">${escapeHtml(cat.category)}</div>`;
    for (const it of items) {
      count++;
      html +=
        '<div class="faq-item">' +
        `<div class="faq-q"><span>${escapeHtml(it.q)}</span><span class="faq-arrow">▶</span></div>` +
        `<div class="faq-a">${escapeHtml(it.a)}</div>` +
        '</div>';
    }
  }
  list.innerHTML = html || '<div class="faq-empty">没有找到相关问题，换个关键词试试，或者微信找我。</div>';
  const cnt = $('faqCount');
  if (cnt) cnt.textContent = count ? '共 ' + count + ' 条' : '';
  list.querySelectorAll('.faq-q').forEach((el) => {
    el.addEventListener('click', () => {
      const item = el.parentElement;
      if (item) item.classList.toggle('open');
    });
  });
}

function initFaqPage() {
  renderFaq('');
  const input = $('faqSearch');
  if (input) {
    input.addEventListener('input', () => renderFaq(input.value));
  }
}

/* ===== 顶部横幅：检查更新（不弹窗，只在界面显示结果） ===== */
function setUpdBannerStatus(payload, kind) {
  const el = $('upgradeUpdStatus');
  if (!el) return;
  if (!payload) { el.textContent = ''; el.className = 'upgrade-upd-status'; return; }
  let text = '';
  let cls = 'upgrade-upd-status';
  if (kind === 'loading') {
    text = window.__t('upgrade.checking');
    cls += ' is-loading';
  } else if (!payload.ok) {
    text = window.__t('upgrade.checkFail');
    cls += ' is-fail';
  } else if (payload.hasUpdate) {
    text = window.__t('upgrade.hasNew', { ver: payload.latest || '' });
    cls += ' is-new';
  } else {
    text = window.__t('upgrade.upToDate', { ver: payload.current || appVersion });
  }
  el.textContent = text;
  el.className = cls;
  el.title = (payload.sources || []).map((s) => `${s.label} ${s.version || '-'}`).join(' / ');
}

function initUpdBanner() {
  const btn = $('upgradeCheckBtn');
  if (btn) {
    btn.addEventListener('click', async () => {
      if (btn.disabled) return;
      btn.disabled = true;
      setUpdBannerStatus({ ok: true }, 'loading');
      let r = null;
      try { r = await api.updateCheckSilent(); } catch (e) { r = { ok: false }; }
      btn.disabled = false;
      if (!r) { setUpdBannerStatus({ ok: false }); return; }
      setUpdBannerStatus(r);
      if (r.hasUpdate) setUpdStatus(`发现新版本 V${r.latest}（当前 V${r.current}），可直接点下面的「检查更新」下载安装。`, 'ok');
    });
  }
  try { api.onUpdateSilentStatus((p) => { if (p) setUpdBannerStatus(p); }); } catch (e) {}
  // 启动后主进程会自动检查一次，这里先把上次结果填上；刚升级过的那条旧结果不显示（否则会写上一版的版本号）
  try {
    api.updateSilentState().then((p) => { if (p && (!p.current || p.current === appVersion)) setUpdBannerStatus(p); }).catch(() => {});
  } catch (e) {}
}

initUpdatePage();
initUpdBanner();
initFaqPage();
initAllyTabStartupGate();
init();
