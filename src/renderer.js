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
    resetSettings: async () => ({ ok: false }),
    factoryReset: async () => ({ ok: false }),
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
    getAppInfo: async () => ({ version: '6.0.2', language: 'zh-CN', minimizeToTray: true, musicMode: 'order', musicVolume: 80, musicFiles: [], builtinMusic: '' }),
    setLanguage: async () => ({ ok: false }),
    setMinimizeToTray: async () => ({ ok: false }),
    checkUpdate: async () => ({ ok: false, hasUpdate: false }),
    checkForceUpdate: async () => ({ ok: false, forceUpdate: false }),
    quitApp: async () => ({ ok: false }),
    viewChangelog: async () => ({ ok: false }),
    chooseMusic: async () => ({ ok: false, files: [] }),
    saveMusicSettings: async () => ({ ok: false }),
    setMusicAutoPlayed: async () => ({ ok: false }),
    getMusicHotkey: async () => ({ ok: true, hotkey: { mod: 1, key: 77 } }),
    setMusicHotkey: async () => ({ ok: false }),
    onMusicHotkey: () => {},
    onLanguageChanged: () => {},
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
let appVersion = '6.0.2';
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
  const hpOn = status.hpEnabled !== false;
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

  // 显蓝冲突检测按钮（默认关闭）
  const conflictOn = status.manaConflictAutoClose === true;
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
  if (!s) return;
  s.classList.add('fade-out');
  setTimeout(() => { if (s.parentNode) s.parentNode.removeChild(s); }, 500);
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
    tabNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      const tab = btn.dataset.tab;
      tabNav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-panel').forEach((p) => {
        p.classList.toggle('active', p.id === 'tab-' + tab);
      });
      if (tab === 'music') maybeAutoPlayMusic();  // 首次点开音乐自动播放一次
    });
  }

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
    try {
      const r = await api.enablePlugin('healthbar');
      if (r && r.ok) {
        showToast('血条优化已开启');
        try { const s = await api.getStatus(); if (s) renderStatus(s); } catch (e) {}
      } else {
        showToast((r && r.error) || '操作失败');
      }
    } catch (e) { showToast('操作失败'); }
    if (hbEnable.textContent === '正在处理…') hbEnable.textContent = orig;
    startCooldown('healthbar', hbBtns, restoreHbText);
  });
  if (hbRemove) hbRemove.addEventListener('click', async () => {
    const left = cooldownLeft('healthbar');
    if (left > 0) { showToast(`为了魔兽争霸3稳定运行，请 ${left} 秒后再操作`); return; }
    hbRemove.disabled = true;
    try {
      const r = await api.removePlugin('healthbar');
      if (r && r.ok) {
        showToast('血条优化已关闭');
        try { const s = await api.getStatus(); if (s) renderStatus(s); } catch (e) {}
      } else {
        showToast((r && r.error) || '操作失败');
      }
    } catch (e) { showToast('操作失败'); }
    startCooldown('healthbar', hbBtns, restoreHbText);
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
          showToast(next ? '显蓝已开启' : '显蓝已关闭');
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
        const cur = !(cfg && cfg.hpEnabled === false);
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

  // 显蓝冲突检测按钮：默认关闭；开启前先提示用户影响
  const conflictBtn = $('manaConflictBtn');
  if (conflictBtn) {
    let conflictBusy = false;
    const toggleConflict = async () => {
      if (conflictBusy) return;
      conflictBusy = true;
      conflictBtn.style.pointerEvents = 'none';
      try {
        const cfg = await api.getConfig();
        const cur = !!(cfg && cfg.manaConflictAutoClose === true);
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
  initKeybindTutorial();
  initKeybindContextMenu();
  initRecord();
  initContributeCard();
  initSettingsReset();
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
  initBackToTop();
  checkForceUpdateOnStartup();
  // 启动缓冲：至少显示 600ms 后淡出，避免一闪而过
  setTimeout(hideBootSplash, Math.max(0, 600 - (Date.now() - BOOT_START)));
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
  '鼠标左键': '-11', '左键': '-11', '单击鼠标左键': '-11', '单击左键': '-11', 'lbutton': '-11', 'leftbutton': '-11', 'lmb': '-11', '左': '-11'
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
    chat.setAttribute('aria-checked', String(keybindState.chatSafe !== false));
    chat.classList.toggle('on', keybindState.chatSafe !== false);
    chat.addEventListener('click', () => {
      keybindState.chatSafe = !(keybindState.chatSafe !== false);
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
    const text = tpl ? tpl.textContent.trim() : 'A+200ms+鼠标左键+200ms+200ms+200ms';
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
}

// ===== 魔兽计时器 =====
let timerState = { enabled: false, mod: 1, key: 80 }; // 默认 Alt+P

function hotkeyName(mod, key) {
  let s = '';
  if (mod & 2) s += 'Ctrl+';
  if (mod & 1) s += 'Alt+';
  if (mod & 4) s += 'Shift+';
  s += vkName(key);
  return s;
}

// 全局热键冲突检测：改键切换方案 / 计时器 / 音乐暂停三者不能重复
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
  for (const e of list) {
    if (Number(e.mod) === m && Number(e.key) === k) {
      return `⚠ 冲突：${hotkeyName(m, k)} 已被「${e.name}」占用，请换一个组合键`;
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
    try {
      const r = await api.setTimer(timerState);
      if (r && r.ok === false) {
        if (tip) showToast(r.error || '设置失败');
        return r;
      }
      await api.applyKeybind();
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
async function refreshAiInfo() {
  try {
    const info = await api.getAiInfo();
    if (!info || !info.ok) return;
    const inp = $('war3ExeInput');
    if (inp && document.activeElement !== inp) inp.value = info.war3ExePath || '';
    const pathInfo = $('aiPathInfo');
    if (pathInfo) {
      if (info.war3ExePath) pathInfo.textContent = '当前：' + info.war3ExePath;
      else if (info.war3Dirs && info.war3Dirs.length) pathInfo.textContent = '已识别魔兽目录：' + info.war3Dirs[0];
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
  if (autoBtn) autoBtn.addEventListener('click', async () => {
    autoBtn.disabled = true;
    const orig = autoBtn.textContent;
    autoBtn.textContent = '搜索中…';
    let r = null;
    try { r = await api.autoDetectWar3(); } catch (e) {}
    autoBtn.disabled = false;
    autoBtn.textContent = orig;
    if (r && r.ok) {
      const n = r.foundCount || 1;
      showToast(n > 1 ? `已自动搜索到魔兽（共发现 ${n} 个，已选最优）` : '已自动搜索到魔兽');
      refreshAiInfo();
    } else showToast((r && r.error) || '未找到魔兽');
  });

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

  const launchBtn = $('aiLaunchBtn');
  if (launchBtn) launchBtn.addEventListener('click', async () => {
    launchBtn.disabled = true;
    const orig = launchBtn.textContent;
    launchBtn.textContent = '启动中…';
    let r = null;
    try { r = await api.launchWar3(); } catch (e) {}
    launchBtn.disabled = false;
    launchBtn.textContent = orig;
    if (r && r.ok) showToast('已启动魔兽争霸3');
    else showToast((r && r.error) || '启动失败，请先设置路径');
  });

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
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  const toggle = () => {
    const y = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    btn.classList.toggle('show', y > 300);
  };
  window.addEventListener('scroll', toggle, { passive: true });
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
const AUTHOR_DOUYIN_HOME = 'https://www.douyin.com/user/MS4wLjABAAAAenYFGWUV-2KRnrLetaRyg5VJLqnyJ927JkjJalOVOQXSAp9V_168Z-gKhCm9Kdr2?from_tab_name=main&vid=7713175581127191985';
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

    // 录制教程时隐藏整行（最新版下载 / 统一下载）
    const hideEntryBtn = e.target.closest('[data-hide-entry]');
    if (hideEntryBtn) {
      e.preventDefault();
      const card = $(hideEntryBtn.getAttribute('data-hide-entry'));
      if (!card) return;
      const hidden = card.classList.toggle('hide-entry');
      hideEntryBtn.textContent = hidden ? '显示' : '隐藏';
      hideEntryBtn.title = hidden ? '显示这一行' : '录制教程时隐藏这一行';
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
  const pwd = await promptText('解锁分类「' + cat + '」', '请输入密码（忘记密码可联系作者微信 zhensan688）', '', { isPassword: true });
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
          <div class="muted" style="font-size:12px;margin-top:8px;">🔒 上锁分类的条目不会在列表显示，输入密码（或超级密码）可临时查看 10 秒，超时自动重新上锁。忘记密码可联系作者微信 zhensan688。</div>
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

// 魔兽视频作者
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
    // 重命名作者
    item.querySelector('.live-item-rename').addEventListener('click', async () => {
      const nm = await promptText('重命名作者', '输入新的作者名', a.name);
      if (nm === null || !nm.trim()) return;
      const r = await api.renameVideoAuthor(a.id, nm.trim());
      if (r && r.ok) { showToast('已重命名'); await refreshAuthors(); }
      else showToast(r && r.error ? r.error : '重命名失败');
    });
    item.querySelector('.live-item-del').addEventListener('click', async () => {
      await api.removeVideoAuthor(a.id);
      showToast('已删除作者');
      await refreshAuthors();
    });
    listEl.appendChild(item);
  };

  const renderList = (authors) => {
    if (!authors || authors.length === 0) {
      listEl.innerHTML = '<div class="live-empty muted">还没有添加视频作者，输入作者名和主页链接后点「添加作者」</div>';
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
      listEl.innerHTML = '<div class="live-empty muted">' + (selCat ? '该分类已上锁或没有视频作者' : '当前没有可显示的视频作者') + '</div>';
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
      showToast('已添加作者');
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
    const changed = await manageCategories('video', '视频作者分类');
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

// 开启「显蓝冲突检测」前的说明弹窗
function confirmManaConflictEnable() {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box mana-conflict-box">
        <div class="modal-title">显蓝冲突检测</div>
        <div class="modal-body">
          <div class="mana-conflict-text">勾选后，你可能无法开启其他显蓝工具，关闭后，恢复正常。</div>
        </div>
        <div class="modal-actions">
          <button class="btn-mini modal-cancel" type="button">取消</button>
          <button class="btn btn-primary modal-ok" type="button">开启</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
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

// ===== 设置与恢复 =====
function initSettingsReset() {
  const panel = $('settingsResetPanel');
  const resetBtn = $('resetSettingsBtn');
  const factoryBtn = $('factoryResetBtn');
  const hideBtn = $('hideSettingsResetBtn');
  if (!panel) return;

  // 恢复初始设置（保留视频链接、直播链接与新建的改键方案）
  if (resetBtn) {
    resetBtn.addEventListener('click', async () => {
      const ok = await api.confirmDialog('确定要恢复软件初始设置吗？\n\n以下内容会保留：\n• 魔兽视频标签页里的视频链接\n• 直播监控标签页里的直播链接\n• 改键与计时器里你新建的改键方案');
      if (!ok || !ok.ok) return;
      const r = await api.resetSettings();
      if (r && r.ok) {
        showToast('已恢复初始设置（视频链接、直播链接、新建的改键方案已保留）');
        setTimeout(() => window.location.reload(), 800);
      } else {
        showToast(r && r.error ? r.error : '恢复失败');
      }
    });
  }

  // 一键恢复最原始预设（清除所有自定义内容）
  if (factoryBtn) {
    factoryBtn.addEventListener('click', async () => {
      const ok = await api.confirmDialog('确定要一键恢复最原始的预设吗？\n\n⚠️ 重要提醒：\n你自己添加的视频链接、直播链接，以及新建的改键方案将全部清除，计时器、音乐、开机自启等所有设置也会恢复到初始状态。\n\n软件将自动重启。');
      if (!ok || !ok.ok) return;
      const r = await api.factoryReset();
      if (r && r.ok) {
        showToast('已恢复出厂设置，软件正在重启…');
      } else {
        showToast(r && r.error ? r.error : '恢复失败');
      }
    });
  }

  // 隐藏设置与恢复区块（软件运行 30 秒后自动隐藏）
  if (hideBtn) {
    let userToggled = false;
    const applyHidden = (hidden) => {
      panel.classList.toggle('settings-reset-hidden', hidden);
      hideBtn.textContent = hidden ? '显示' : '隐藏';
    };
    applyHidden(false);
    hideBtn.addEventListener('click', () => {
      userToggled = true;
      const hidden = !panel.classList.contains('settings-reset-hidden');
      applyHidden(hidden);
      showToast(hidden ? '已隐藏设置与恢复' : '已显示设置与恢复');
    });
    setTimeout(() => { if (!userToggled) applyHidden(true); }, 30000);
  }
}

init();
