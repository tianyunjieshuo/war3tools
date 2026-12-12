// War3Tools 显蓝 - 主进程（W3ManaBars.mix 显蓝方案）
// 显蓝原理：魔兽争霸3 启动时会自动加载同目录下的 .mix 文件（改后缀的 32 位 DLL）。
// 我们把逆向移植好的 W3ManaBars.mix + W3ManaBars.ini 放到魔兽目录，游戏启动即自动显蓝。
//
// 与零度助手一致的逻辑：
//   1. 显蓝常驻，不允许停用（没有开关）。
//   2. 可自定义蓝条颜色、蓝条高度。
//   3. 魔兽运行后禁止修改（.mix 是启动时读 ini，运行中改了也不生效）。
//
// 性能要点：进程检测全部异步（execFile），结果缓存，绝不阻塞主进程导致 UI 假死。
// 多魔兽支持：记住所有见过的魔兽目录，检测到新目录自动部署，改设置同步到所有目录。

const { app, BrowserWindow, ipcMain, Tray, Menu, clipboard, shell, Notification, desktopCapturer, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const https = require('https');
const crypto = require('crypto');

app.disableHardwareAcceleration();
// Windows 通知/任务栏显示的应用名：显式设置 AppUserModelID，避免通知来源显示 "electron.app"
app.setAppUserModelId('com.tianyunying.war3tools');

// ---------------------------------------------------------------------------
// 日志系统
// ---------------------------------------------------------------------------
let logFilePath = '';
const logQueue = [];

function log(level, msg) {
  const ts = new Date().toISOString();
  const line = `[${ts}] [${level}] ${msg}`;
  logQueue.push(line);
  if (logQueue.length > 500) logQueue.shift();
  if (logFilePath) {
    try { fs.appendFileSync(logFilePath, line + '\n', 'utf8'); } catch (e) {}
  }
  if (level === 'ERROR') console.error(line);
  else console.log(line);
}

function initLog() {
  try {
    const dir = path.join(app.getPath('userData'), 'logs');
    fs.mkdirSync(dir, { recursive: true });
    const d = new Date();
    const name = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.log`;
    logFilePath = path.join(dir, name);
  } catch (e) { logFilePath = ''; }
  log('INFO', `=== 显蓝工具启动 === 版本 ${app.getVersion()} 进程PID ${process.pid}`);
}

// ---------------------------------------------------------------------------
// 进程检测（异步）
// ---------------------------------------------------------------------------
const hook = require('./hook');
const detectWar3Async = hook.detectWar3Async;

// ---------------------------------------------------------------------------
// 配置（颜色 + 高度 + 记住的所有魔兽目录）
// ---------------------------------------------------------------------------
// 标签页默认顺序（2026-12-12 按用户截图统一）
const DEFAULT_TAB_ORDER = ['mana', 'keybind', 'record', 'livemonitor', 'ai', 'mhcd', 'camera', 'skillcd', 'anticrash', 'resources', 'videolist', 'music'];

let configPath = '';
let config = {
  manaColor: '2F6BFF',   // 蓝条颜色 RRGGBB，默认浅蓝
  manaHeight: 100,       // 蓝条高度（血条高度的百分比，20..300）
  war3Dirs: [],          // 所有见过的魔兽目录（支持多版本/多安装）
  war3ExePath: '',       // 用户指定的 war3.exe 路径（单机AI用）
  detectionEnabled: false, // 直播监控检测开关（默认关闭：启动后不检测任何直播，用户点击才检测，省 CPU）
  disclaimerAgreed: false, // 是否已阅读并同意免责声明
  keybind: { enabled: false, chatSafe: true, current: 1, schemes: null }, // 改键配置
  timer: { enabled: false, mod: 1, key: 80 }, // 魔兽计时器（mod:1=Alt,2=Ctrl,4=Shift；key=虚拟键码，80=P，默认 Alt+P）
  cameraEnabled: true,   // 拉视野开关（默认开启，需在魔兽启动前设置）
  hasLaunched: false,    // 是否已启动过（首次启动时全屏显示，避免信息被错过）
  liveRooms: [],         // 直播监控房间列表 [{ id, name, url, category, platform }]
  liveCategories: [],    // 直播监控分类列表 [{ name, password }]（name 唯一，password 空=无锁）
  livePlatforms: [],     // 直播监控平台列表 [{ name }]
  videoAuthors: [],      // 魔兽视频作者列表 [{ id, name, url, category }]
  videoCategories: [],   // 魔兽视频作者分类列表 [{ name, password }]
  usedSuperPasswords: [], // 已作废的超级密码（一次性，用过的记录于此）
  liveNotify: false,     // 开播系统通知开关（弹窗带声音，默认关）
  notifySound: true,     // 通知是否带声音
  liveMilestoneNotify: true, // 在线人数破档位提醒（默认开，用户可关闭）
  showLiveViewers: true, // 列表显示在线人数徽标（默认开，用户可关闭）
  hideLiveUrl: false,    // 隐藏直播间链接（录教程防露出平台链接）
  tabOrder: DEFAULT_TAB_ORDER.slice(), // 标签页顺序（用户拖动排序后保存）
  tabOrderV2: true,      // 一次性迁移标记：老配置首次启动时强制换成上面的默认顺序
  videoAuthors: [],      // 魔兽视频作者列表 [{ id, name, url }]
  livePresetDone: false, // 是否已预置真三主播列表
  videoPresetDone: false, // 是否已预置视频作者列表
  // 录制面板参数（用户可改，自动保存）
  recordSettings: {
    format: 'mp4', fps: 30, res: '1280x720', quality: 'low',
    audioMode: 'both', watermark: true, gamma: 0.1,
    saveDir: '',  // 自定义保存目录，空=系统「视频」文件夹
  },
  // 通用设置（V6.0.1 新增）
  language: 'zh-CN',       // 界面语言 zh-CN | zh-TW | en | ru
  languageTouched: false,  // 用户是否在软件内手动切换过语言（true 则不再读安装器语言）
  minimizeToTray: true,    // 最小化到托盘
  lastUpdateCheck: 0,      // 上次检查更新时间戳（0=从未检查）
  updateUrl: '',           // 更新检测地址（version.json 固定链接，空=不检测）
  musicFiles: [],          // 本地音乐列表 [{ name, path }]
  musicMode: 'order',      // 播放模式 order | random | loop-one
  musicVolume: 80,         // 音量 0-100
  musicAutoPlayed: false,  // 是否已自动播放过（首次点开音乐才自动播放一次）
  configMigratedV602: false, // 6.0.2 一次性迁移标记：修复诸葛亮1 E键错值 + 两个开关默认关闭
};
// 出厂快照：在 loadConfig 覆盖之前保存，供「一键恢复最原始预设」直接还原
const FACTORY_CONFIG = JSON.parse(JSON.stringify(config));

function loadConfig() {
  try {
    if (fs.existsSync(configPath)) {
      const saved = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      config = { ...config, ...saved };
    }
  } catch (e) {}
  if (typeof config.manaColor !== 'string' || !/^[0-9a-fA-F]{6}$/.test(config.manaColor)) {
    config.manaColor = '2F6BFF';
  }
  config.manaHeight = Math.min(300, Math.max(20, parseInt(config.manaHeight, 10) || 100));
  if (!Array.isArray(config.war3Dirs)) config.war3Dirs = [];
  if (typeof config.war3ExePath !== 'string') config.war3ExePath = '';
  config.detectionEnabled = config.detectionEnabled === true;  // 直播检测默认关闭
  config.disclaimerAgreed = config.disclaimerAgreed === true;
  // 改键配置校验
  if (!config.keybind || typeof config.keybind !== 'object') config.keybind = {};
  if (typeof config.keybind.enabled !== 'boolean') config.keybind.enabled = false;
  config.keybind.chatSafe = config.keybind.chatSafe !== false;
  if (typeof config.keybind.current !== 'number') config.keybind.current = 1;
  if (!Array.isArray(config.keybind.schemes) || config.keybind.schemes.length < 30) {
    config.keybind.schemes = defaultKeybindSchemes();
  }
  // ===== 6.0.2 一次性迁移（只跑一次，不覆盖用户之后的自定义）=====
  // 1) 诸葛亮1 方案 E 键（源键 69）历史被写坏成 65+-11 / A+-11，按 zg1.ini 的「69 = 101」修正为 Num5。
  //    必须先修这里：只改默认预设没用，老用户的 war3tools-config.json 会把错值一直带进界面。
  // 2) 用户要求「启用改键」「启用计时器」默认关闭，历史配置里是开的也一并归零。
  if (config.configMigratedV602 !== true) {
    const zg1 = config.keybind.schemes.find((s) => s && s.id === 10 && s.name === '诸葛亮1');
    if (zg1 && zg1.mappings && typeof zg1.mappings === 'object') {
      const oldE = String(zg1.mappings['69'] || '');
      if (!oldE || oldE.indexOf('-11') >= 0 || oldE === '65' || oldE === 'A') {
        zg1.mappings['69'] = '101';
      }
    }
    config.keybind.enabled = false;
    if (!config.timer || typeof config.timer !== 'object') config.timer = { enabled: false, mod: 1, key: 80 };
    config.timer.enabled = false;
    config.configMigratedV602 = true;
    saveConfig();
  }
  // 保留计时器字段的合法性（老配置可能没有 timer 对象）
  if (!config.timer || typeof config.timer !== 'object') config.timer = { enabled: false, mod: 1, key: 80 };
  config.timer.enabled = config.timer.enabled === true;
  // 默认热键改为 Alt+P：历史配置里还是旧默认 Alt+F7（118）的，统一迁移到 P（80）
  if (config.timer.key === 118) config.timer.key = 80;
  if (!config.timer.mod) config.timer.mod = 1;
  // 修正历史记录：单机AI 的 war3.exe 不能是 YY 目录下的（单机模式无法启动），自动改为魔兽根目录
  if (config.war3ExePath) {
    try {
      if (path.basename(path.dirname(config.war3ExePath)).toUpperCase() === 'YY') {
        const root = path.dirname(path.dirname(config.war3ExePath));
        const cand = path.join(root, 'war3.exe');
        config.war3ExePath = fs.existsSync(cand) ? cand : '';
      }
    } catch (e) {}
  }
  config.cameraEnabled = !!config.cameraEnabled;
  config.hasLaunched = !!config.hasLaunched;
  if (!Array.isArray(config.liveRooms)) config.liveRooms = [];
  if (typeof config.liveNotify !== 'boolean') config.liveNotify = false;
  if (typeof config.notifySound !== 'boolean') config.notifySound = true;
  if (typeof config.liveMilestoneNotify !== 'boolean') config.liveMilestoneNotify = true;
  if (typeof config.showLiveViewers !== 'boolean') config.showLiveViewers = true;
  config.hideLiveUrl = !!config.hideLiveUrl;
  if (config.tabOrderV2 !== true) {
    // 老配置里保存过自定义顺序：一次性改成新默认，避免用户看到旧顺序
    config.tabOrder = DEFAULT_TAB_ORDER.slice();
    config.tabOrderV2 = true;
  } else if (!Array.isArray(config.tabOrder) || !config.tabOrder.length) {
    config.tabOrder = DEFAULT_TAB_ORDER.slice();
  }
  if (!Array.isArray(config.videoAuthors)) config.videoAuthors = [];
  config.livePresetDone = !!config.livePresetDone;
  config.videoPresetDone = !!config.videoPresetDone;
  // 分类/平台列表：规范化 + 兜底默认值（分类用名称做唯一 key）
  config.liveCategories = normalizeCategories(config.liveCategories, ['真三', '魔兽争霸3对战', 'dota', '澄海3C', 'RPG综合', '其他']);
  config.videoCategories = normalizeCategories(config.videoCategories, ['默认']);
  config.livePlatforms = normalizePlatforms(config.livePlatforms, ['抖音', 'TikTok', '快手', '虎牙', '斗鱼', 'YY', 'B站', '小红书', 'YouTube', '淘宝', '京东', '知乎']);
  // 老配置里可能存过明文一次性密码：启动时转成哈希，不再让明文留在配置里
  if (!Array.isArray(config.usedSuperPasswords)) config.usedSuperPasswords = [];
  config.usedSuperPasswords = config.usedSuperPasswords
    .map((v) => (/^[0-9a-f]{64}$/i.test(v) ? v : hashSuperPassword(v)))
    .filter(Boolean);
  // 老数据迁移：videoAuthors 若没有 category 字段则归入「默认」
  config.videoAuthors.forEach((a) => {
    if (typeof a.category !== 'string' || !a.category) a.category = '默认';
  });
  // 录制面板参数：与默认值逐项合并，兼容旧配置文件
  const defRec = {
    format: 'mp4', fps: 30, res: '1280x720', quality: 'low',
    audioMode: 'both', watermark: true, gamma: 0.1, saveDir: '',
  };
  const savedRec = (config.recordSettings && typeof config.recordSettings === 'object') ? config.recordSettings : {};
  config.recordSettings = { ...defRec, ...savedRec };
  config.recordSettings.watermark = !!config.recordSettings.watermark;
  if (typeof config.recordSettings.saveDir !== 'string') config.recordSettings.saveDir = '';
  // 过滤掉不存在的目录
  config.war3Dirs = config.war3Dirs.filter((d) => typeof d === 'string' && fs.existsSync(d));
  // 通用设置规范化（V6.0.1 新增）
  if (['zh-CN', 'zh-TW', 'en', 'ru'].indexOf(config.language) < 0) config.language = 'zh-CN';
  config.languageTouched = !!config.languageTouched;
  config.minimizeToTray = config.minimizeToTray !== false;
  config.lastUpdateCheck = parseInt(config.lastUpdateCheck, 10) || 0;
  if (typeof config.updateUrl !== 'string') config.updateUrl = '';
  if (!Array.isArray(config.musicFiles)) config.musicFiles = [];
  config.musicFiles = config.musicFiles.filter((m) => m && typeof m.name === 'string' && typeof m.path === 'string');
  if (['order', 'random', 'loop-one'].indexOf(config.musicMode) < 0) config.musicMode = 'order';
  config.musicVolume = Math.min(100, Math.max(0, parseInt(config.musicVolume, 10) || 80));
  config.musicAutoPlayed = config.musicAutoPlayed === true;
  return config;
}

function saveConfig() {
  try {
    // 恢复出厂时配置已删除，任何后台轮询/退出保存都不允许再把旧配置写回去
    if (app.isFactoryResetting) return;
    if (!configPath) return;
    fs.mkdirSync(path.dirname(configPath), { recursive: true });
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
  } catch (e) {}
}

// 超级密码：明文不进源码，也不进公开仓库。
// 密码只以 PBKDF2-SHA256 哈希存在 gitignore 的 src/assets/.superpass.json 里。
// 公开源码里没有任何密码字符串；该文件缺失时超级密码功能自动关闭。
let _superPassData = null;
function getSuperPassData() {
  if (_superPassData) return _superPassData;
  try {
    const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'assets', '.superpass.json'), 'utf8'));
    if (!d || !d.salt || !Array.isArray(d.permanent) || !Array.isArray(d.once)) throw new Error('bad superpass file');
    _superPassData = d;
  } catch (e) {
    _superPassData = { salt: '', iterations: 0, permanent: [], once: [] };
  }
  return _superPassData;
}
function hashSuperPassword(pwd) {
  const d = getSuperPassData();
  if (!d.salt) return '';
  const iterations = Number(d.iterations) || 120000;
  return crypto.pbkdf2Sync(String(pwd || ''), Buffer.from(d.salt, 'hex'), iterations, 32, 'sha256').toString('hex');
}
function verifySuperPassword(pwd) {
  const hash = hashSuperPassword(pwd);
  if (!hash) return { ok: false };
  const d = getSuperPassData();
  if (d.permanent.includes(hash)) return { ok: true, once: false, hash };
  if (d.once.includes(hash)) return { ok: true, once: true, hash };
  return { ok: false, hash };
}

// 分类列表规范化：过滤非法项、补齐 password 字段；为空则用默认值
function normalizeCategories(list, defaults) {
  if (!Array.isArray(list)) return defaults.map((n) => ({ name: n, password: '' }));
  const out = list
    .filter((c) => c && typeof c.name === 'string' && c.name.trim())
    .map((c) => ({ name: c.name.trim(), password: typeof c.password === 'string' ? c.password : '' }));
  if (out.length === 0) return defaults.map((n) => ({ name: n, password: '' }));
  // 去重（按名称）
  const seen = new Set();
  return out.filter((c) => { if (seen.has(c.name)) return false; seen.add(c.name); return true; });
}

// 平台列表规范化（无密码字段）
function normalizePlatforms(list, defaults) {
  if (!Array.isArray(list)) return defaults.map((n) => ({ name: n }));
  const out = list
    .filter((p) => p && typeof p.name === 'string' && p.name.trim())
    .map((p) => ({ name: p.name.trim() }));
  if (out.length === 0) return defaults.map((n) => ({ name: n }));
  const seen = new Set();
  return out.filter((p) => { if (seen.has(p.name)) return false; seen.add(p.name); return true; });
}

// ---------------------------------------------------------------------------
// mix/ini 部署
// ---------------------------------------------------------------------------
function buildIni() {
  return [
    '[W3ManaBars]',
    '',
    '; Height of the mana bar, in percent of the health bar height (20..300)',
    `Height=${config.manaHeight}`,
    '',
    '; Colour of the mana bar as RRGGBB',
    `ManaColor=${config.manaColor}`,
    '',
    '; Camera distance hack (拉视野): 1 = enable Alt+Left/Right zoom',
    `Camera=${config.cameraEnabled ? 1 : 0}`,
    '',
    '; 1 = write W3ManaBars.log next to the game (for bug reports)',
    'Debug=0',
    '',
  ].join('\r\n');
}

let cachedMixBuf = null;
function getMixBuffer() {
  if (cachedMixBuf) return cachedMixBuf;
  try {
    const srcMix = path.join(__dirname, 'assets', 'W3ManaBars.mix');
    cachedMixBuf = fs.readFileSync(srcMix); // asar 内文件用 readFileSync 读取
    return cachedMixBuf;
  } catch (e) {
    log('ERROR', `[显蓝] 读取内置 mix 失败: ${e.message}`);
    return null;
  }
}

// 单个目录写文件
function writeFilesToDir(dir) {
  const mixBuf = getMixBuffer();
  if (!mixBuf) return false;
  try {
    fs.writeFileSync(path.join(dir, 'W3ManaBars.mix'), mixBuf);
    fs.writeFileSync(path.join(dir, 'W3ManaBars.ini'), buildIni(), 'utf8');
    return true;
  } catch (e) {
    log('ERROR', `[显蓝] 写入 ${dir} 失败: ${e.message}`);
    return false;
  }
}

// 对战平台关键：YY 文件夹。
// 很多对战平台（11平台等）启动后，真正的核心 War3.exe 在 魔兽目录\YY 里，
// 游戏只会自动加载 YY 目录同级的 .mix。所以必须同时部署到 YY 子目录。
// 策略：部署到该目录本身 + 其下所有 YY 子目录（大小写不敏感）。
function findYYDirs(baseDir) {
  const result = [];
  try {
    for (const entry of fs.readdirSync(baseDir, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name.toUpperCase() === 'YY') {
        result.push(path.join(baseDir, entry.name));
      }
    }
  } catch (e) {}
  return result;
}

// 部署到指定魔兽根目录（含 YY 子目录）
function deployToDir(dir) {
  if (!dir) return { ok: false, reason: 'no-dir' };
  const targets = [dir, ...findYYDirs(dir)];
  let okCount = 0;
  for (const t of targets) {
    if (writeFilesToDir(t)) {
      okCount++;
      log('INFO', `[显蓝] 已部署到 ${t}${path.basename(t).toUpperCase() === 'YY' ? '（对战平台YY目录）' : ''}（颜色 ${config.manaColor}，高度 ${config.manaHeight}%）`);
    }
  }
  return okCount > 0 ? { ok: true, dir, targets } : { ok: false, reason: 'io-error' };
}

// 部署到所有已知魔兽目录（含各自的 YY 子目录）
function deployToAll() {
  if (config.war3Dirs.length === 0) {
    log('INFO', '[显蓝] 暂无已知魔兽目录，等待检测');
    return { ok: false, reason: 'no-dir' };
  }
  let okCount = 0, failCount = 0;
  for (const dir of config.war3Dirs) {
    const r = deployToDir(dir);
    okCount += r.ok ? 1 : 0;
    failCount += r.ok ? 0 : 1;
  }
  log('INFO', `[显蓝] 已同步到 ${okCount}/${config.war3Dirs.length} 个魔兽目录（含YY文件夹）`);
  return { ok: okCount > 0, count: okCount, failCount };
}

// ---------------------------------------------------------------------------
// 通用插件部署框架（消延迟 / 技能CD / 防崩溃）
// 每个插件把内置文件部署到魔兽目录 + YY 子目录；文件已存在则跳过（视为已开启）。
// ---------------------------------------------------------------------------
const PLUGINS = {
  mhcd: {
    name: '消延迟',
    files: ['MHCD.dll', 'MHCD.exe', 'strom80.mix'],
    checkFile: 'strom80.mix',
    desc: '进游戏按 F5 开启消延迟',
  },
  skillcd: {
    name: '技能CD',
    files: [],               // 特殊：复制整个 fonts/ ui/ 文件夹
    dirs: ['fonts', 'ui'],
    regFile: 'reg_on.reg',   // 需要静默导入注册表（Allow Local Files=1）
    checkFile: 'ui/feedback/cooldown/ui-cooldown-indicator.mdx',
    desc: '真三显示技能CD',
  },
  anticrash: {
    name: '防崩溃',
    files: ['AncientProtector.mdx', 'check.mixtape', 'HeroWarden.mdx', 'human-healthbar-fill.blp', 'Msseax2.m3d', 'ziggurat.mdx'],
    checkFile: 'check.mixtape',
    desc: '防止拉视野后崩溃',
  },
  // 血条优化：把 human-healthbar-fill.blp 注入 UI\Feedback\HPBarConsole\ 子目录（不存在则新建）。
  // 魔兽根目录与 YY 目录各一份；已存在则跳过；支持删除还原。
  healthbar: {
    name: '血条优化',
    files: ['human-healthbar-fill.blp'],
    subdir: 'UI/Feedback/HPBarConsole',
    checkFile: 'UI/Feedback/HPBarConsole/human-healthbar-fill.blp',
    desc: '格子血条效果',
  },
  // 拉视野：功能已集成在 W3ManaBars.dll 内（ini Camera=1 控制），无需部署额外文件。
  // 开启 = 切换 config.cameraEnabled 并重写 ini；状态检测 = config.cameraEnabled。
  camera: {
    name: '拉视野',
    files: [],
    checkFile: '',            // 特殊：不检查文件，直接看 config.cameraEnabled
    desc: 'Alt+←/→ 六档拉视野',
    isConfigDriven: true,
  },
};

// 递归复制目录
function copyDirRecursive(src, dest) {
  try {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      const s = path.join(src, entry.name);
      const d = path.join(dest, entry.name);
      if (entry.isDirectory()) copyDirRecursive(s, d);
      else fs.copyFileSync(s, d);
    }
    return true;
  } catch (e) {
    return false;
  }
}

// 检测某插件在指定目录是否"已开启"（检查标志文件是否存在）
function pluginEnabledInDir(pluginName, dir) {
  const p = PLUGINS[pluginName];
  if (!p) return false;
  try {
    return fs.existsSync(path.join(dir, p.checkFile));
  } catch (e) {
    return false;
  }
}

// 检测插件是否已在任一魔兽目录开启（含 YY）
function isPluginEnabled(pluginName) {
  const p = PLUGINS[pluginName];
  if (!p) return false;
  // 拉视野等配置驱动插件：直接看 config 开关
  if (p.isConfigDriven) return !!config[pluginName === 'camera' ? 'cameraEnabled' : pluginName];
  for (const root of config.war3Dirs) {
    const targets = [root, ...findYYDirs(root)];
    for (const t of targets) {
      if (pluginEnabledInDir(pluginName, t)) return true;
    }
  }
  return false;
}

// 部署单个插件的文件到一个目录
function deployPluginToDir(pluginName, dir) {
  const p = PLUGINS[pluginName];
  const srcBase = path.join(__dirname, 'assets', 'plugins', pluginName);
  try {
    // 目标目录：有 subdir 则复制到子目录（不存在则新建），否则复制到目录根
    const targetDir = p.subdir ? path.join(dir, p.subdir) : dir;
    if (p.subdir) fs.mkdirSync(targetDir, { recursive: true });
    // 复制单个文件
    if (p.files && p.files.length) {
      for (const f of p.files) {
        const src = path.join(srcBase, f);
        const dest = path.join(targetDir, f);
        if (fs.existsSync(dest)) continue;  // 已存在则跳过
        fs.copyFileSync(src, dest);
      }
    }
    // 复制整个文件夹
    if (p.dirs && p.dirs.length) {
      for (const d of p.dirs) {
        const src = path.join(srcBase, d);
        const dest = path.join(dir, d);
        // 目录已存在且非空则跳过
        if (fs.existsSync(dest) && fs.readdirSync(dest).length > 0) continue;
        copyDirRecursive(src, dest);
      }
    }
    return true;
  } catch (e) {
    log('ERROR', `[插件] ${p.name} 部署到 ${dir} 失败: ${e.message}`);
    return false;
  }
}

// 静默导入技能CD注册表（Allow Local Files=1），不弹确认框
function importSkillCDReg() {
  try {
    const srcReg = path.join(__dirname, 'assets', 'plugins', 'skillcd', 'reg_on.reg');
    const tmpReg = path.join(app.getPath('temp'), 'war3tools_skillcd.reg');
    fs.copyFileSync(srcReg, tmpReg);
    // regedit /s 静默导入，不弹确认框
    const { execFileSync } = require('child_process');
    execFileSync('regedit', ['/s', tmpReg], { windowsHide: true, timeout: 10000 });
    try { fs.unlinkSync(tmpReg); } catch (e) {}
    log('INFO', '[技能CD] 注册表已静默导入（Allow Local Files=1）');
    return true;
  } catch (e) {
    log('ERROR', `[技能CD] 注册表导入失败: ${e.message}`);
    return false;
  }
}

// 部署插件到所有魔兽目录 + YY，若已存在则跳过
function enablePlugin(pluginName) {
  const p = PLUGINS[pluginName];
  if (!p) return { ok: false, error: '未知插件' };

  // 拉视野（配置驱动）：切换开关 + 重写 ini 到所有目录，无需部署文件
  if (p.isConfigDriven) {
    config.cameraEnabled = !config.cameraEnabled;
    saveConfig();
    // 重写 ini 到所有已知目录 + YY，让 DLL 读取 Camera=1/0
    if (config.war3Dirs.length > 0) deployToAll();
    const enabled = config.cameraEnabled;
    log('INFO', `[拉视野] 已${enabled ? '开启' : '关闭'}（Alt+←/→ 六档缩放，需重启游戏后生效）`);
    return { ok: true, enabled, toggled: true, needRestart: true };
  }

  if (config.war3Dirs.length === 0) {
    return { ok: false, reason: 'no-dir', error: '请先启动一次魔兽争霸3，让软件识别游戏目录' };
  }
  let deployed = 0;
  for (const root of config.war3Dirs) {
    const targets = [root, ...findYYDirs(root)];
    for (const t of targets) {
      if (deployPluginToDir(pluginName, t)) deployed++;
    }
  }
  // 技能CD 需要额外导入注册表
  if (pluginName === 'skillcd') importSkillCDReg();
  const enabled = isPluginEnabled(pluginName);
  log('INFO', `[插件] ${p.name} 已部署到 ${deployed} 个目录，状态=${enabled ? '已开启' : '未开启'}`);
  return { ok: true, enabled };
}

// 删除插件文件（用于「血条优化」等可还原的插件）：删除魔兽根目录与 YY 目录下对应文件
function removePlugin(pluginName) {
  const p = PLUGINS[pluginName];
  if (!p) return { ok: false, error: '未知插件' };
  if (config.war3Dirs.length === 0) {
    return { ok: false, reason: 'no-dir', error: '请先启动一次魔兽争霸3，让软件识别游戏目录' };
  }
  let removed = 0;
  for (const root of config.war3Dirs) {
    const targets = [root, ...findYYDirs(root)];
    for (const t of targets) {
      const targetDir = p.subdir ? path.join(t, p.subdir) : t;
      for (const f of (p.files || [])) {
        const fp = path.join(targetDir, f);
        try { if (fs.existsSync(fp)) { fs.unlinkSync(fp); removed++; } } catch (e) {}
      }
    }
  }
  const enabled = isPluginEnabled(pluginName);
  log('INFO', `[插件] ${p.name} 已删除 ${removed} 个文件，状态=${enabled ? '已开启' : '未开启'}`);
  return { ok: true, removed, enabled };
}

// 设置魔兽 war3.exe 路径：记录、提取目录加入 war3Dirs、立即部署显蓝（单机AI用）
function setWar3ExePath(p) {
  const fp = String(p || '').trim();
  if (!fp) return { ok: false, error: '路径为空' };
  if (!fs.existsSync(fp)) return { ok: false, error: '文件不存在：' + fp };
  // 严禁 YY 目录：单机模式无法启动对战平台的 war3.exe
  if (path.basename(path.dirname(fp)).toUpperCase() === 'YY') {
    return { ok: false, error: '请不要选择 YY 文件夹下的 war3.exe（单机模式无法启动），请选择魔兽根目录的 war3.exe' };
  }
  config.war3ExePath = fp;
  const dir = path.dirname(fp);
  if (dir && !config.war3Dirs.includes(dir)) config.war3Dirs.push(dir);
  saveConfig();
  try { deployToDir(dir); } catch (e) {}
  try { broadcast('status-update', refreshStatusCache(statusCache.war3)); } catch (e) {}
  log('INFO', `[单机AI] 已设置魔兽路径 ${fp}`);
  return { ok: true, war3ExePath: fp, dir };
}

// ===== 改键 =====
// 前 13 套为经典英雄改键预设（源键码 → 目标键码，多键用 : 分隔），14-30 为自定义槽位
const KEYBIND_PRESETS = [
  { name: '曹操',    m: { 27:'77', 32:'100', 70:'67', 81:'103', 82:'97', 87:'101' } },
  { name: '典韦',    m: { 27:'77', 32:'100', 69:'82', 70:'84', 81:'103', 87:'101' } },
  { name: '郭嘉',    m: { 27:'77', 32:'100', 67:'98', 68:'101', 69:'104', 70:'78', 81:'103', 82:'70', 84:'97', 87:'67' } },
  { name: '关羽',    m: { 32:'100', 68:'104', 69:'66', 70:'88', 81:'103', 82:'97', 87:'68' } },
  { name: '司马懿',  m: { 27:'77', 32:'100', 68:'78', 69:'104', 81:'103', 82:'97', 84:'101', 87:'69' } },
  { name: '魏延',    m: { 32:'100', 69:'82', 70:'84', 81:'103', 87:'101' } },
  { name: '荀彧',    m: { 27:'77', 32:'100', 67:'97', 68:'101', 70:'71', 81:'103', 82:'104' } },
  { name: '张飞1',   m: { 27:'77', 32:'100', 68:'66', 69:'86', 70:'84', 81:'103', 82:'72+86+84', 87:'101' } },
  { name: '张飞2',   m: { 32:'100', 68:'66', 69:'86', 70:'86+84', 71:'84', 81:'103', 82:'72+86+84', 87:'101' } },
  { name: '诸葛亮1', m: { 27:'67+87+88+88+88', 32:'100', 69:'101', 70:'71', 71:'88', 81:'103', 82:'77', 87:'69', 113:'67+82+88+88+88', 114:'67+82+88+88+88', 115:'67+69+-4+88', 118:'67+82+69+87+88' } },
  { name: '诸葛亮2', m: { 27:'67+87+88+88+88', 32:'100', 68:'71', 69:'104', 70:'69', 71:'88', 81:'103', 82:'97', 84:'98', 87:'101', 113:'67+82+88+88+88', 114:'67+82+88+88+88', 115:'67+69+-4+88', 118:'67+82+69+87+88' } },
  { name: '赵云1',   m: { 32:'100', 69:'66', 70:'67', 81:'103', 82:'77', 87:'101' } },
  { name: '赵云2',   m: { 27:'77', 32:'100', 68:'104', 69:'72+103+66', 70:'67', 81:'103', 82:'97', 87:'101' } },
];
function defaultKeybindSchemes() {
  const arr = KEYBIND_PRESETS.map((p, i) => ({ id: i + 1, name: p.name, mappings: { ...p.m } }));
  for (let i = KEYBIND_PRESETS.length + 1; i <= 30; i++) arr.push({ id: i, name: '自定义 ' + i, mappings: {} });
  return arr;
}

// 改键后台程序（全局键盘钩子）：生成配置 + 启动/停止 keyagent.exe
let keyAgentProc = null;
function keybindConfPath() {
  return path.join(app.getPath('userData'), 'war3key.conf');
}
function activeIdPath() {
  return path.join(app.getPath('userData'), 'war3key_active.txt');
}
// 界面手动切换方案后立刻把 active id 写成新值，避免后台旧进程的旧 id 在 3 秒后把界面拉回旧方案
function writeActiveIdFile(id) {
  try { fs.writeFileSync(activeIdPath(), String(Math.max(0, Number(id) || 0)), 'utf8'); } catch (e) {}
}
function writeKeybindConf() {
  const kb = config.keybind;
  const schemes = kb.schemes || [];
  const lines = ['enabled=' + (kb.enabled ? 1 : 0), 'chatSafe=' + (kb.chatSafe ? 1 : 0), 'current=' + (kb.current || 0)];
  const tm = config.timer || {};
  lines.push('timer=' + (tm.enabled ? 1 : 0));
  lines.push('timerMod=' + (tm.mod || 1));
  lines.push('timerKey=' + (tm.key || 80));
  for (const s of schemes) {
    lines.push('[s' + s.id + ' ' + String(s.name || '').replace(/[\r\n\[\]]/g, '') + ']');
    const m = s.mappings || {};
    for (const src of Object.keys(m)) {
      const dst = String(m[src] || '').trim();
      if (src && dst) lines.push(src + '=' + dst);
    }
  }
  fs.writeFileSync(keybindConfPath(), lines.join('\n'), 'utf8');
}
// ---- 改键方案导入/导出：兼容加加助手 KeyDim 目录下的 .ini（[DimHotKey] + 源键=目标序列）----
// 与界面一致：只禁用方向键，以及原本就禁用的 Enter/Delete/Win
const IMPORT_FORBIDDEN_SRC = new Set([13, 37, 38, 39, 40, 46, 91, 92]);
function importNormalizeToken(t) {
  t = String(t || '').trim();
  if (!t) return '';
  if (/^-?\d+$/.test(t)) return t;
  if (/^\d+(ms|毫秒|秒)$/i.test(t)) return t;
  // 鼠标动作沿用内部编码：-10=右键，-11=左键（与 renderer.js / keyagent.exe 一致）
  if (/^(鼠标右键|右键|单击鼠标右键|单击右键)$/.test(t) || /^(RMB|RBUTTON|RIGHTBUTTON|MOUSERIGHT)$/i.test(t)) return '-10';
  if (/^(鼠标左键|左键|单击鼠标左键|单击左键)$/.test(t) || /^(LMB|LBUTTON|LEFTBUTTON|MOUSELEFT)$/i.test(t)) return '-11';
  const up = t.toUpperCase();
  if (/^[A-Z]$/.test(up)) return String(up.charCodeAt(0));
  let m = up.match(/^NUM(\d)$/); if (m) return String(96 + Number(m[1]));
  m = up.match(/^F(\d{1,2})$/); if (m) return String(111 + Number(m[1]));
  if (up === 'SPACE') return '32';
  if (up === 'ESC' || up === 'ESCAPE') return '27';
  return '';
}
function importSanitizeMappings(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const key of Object.keys(raw)) {
    const src = importNormalizeToken(key);
    if (!src || Number(src) <= 0 || Number(src) > 254 || IMPORT_FORBIDDEN_SRC.has(Number(src))) continue;
    const body = String(raw[key] || '').split(';')[0].trim().replace(/:/g, '+');
    const parts = body.split('+').map(importNormalizeToken).filter(Boolean);
    // 目标序列里同样不允许方向键等系统键（和界面校验保持一致）
    if (!parts.length || parts.length > 24 || parts.some((x) => IMPORT_FORBIDDEN_SRC.has(Number(x)))) continue;
    out[src] = parts.join('+');
  }
  return out;
}
function parseKeybindIni(text) {
  let inSection = false;
  const out = {};
  for (const line of String(text).replace(/\r/g, '').split('\n')) {
    const s = line.trim();
    if (!s || s[0] === ';' || s[0] === '#') continue;
    if (s[0] === '[') { inSection = /^\[DimHotKey\]/i.test(s); continue; }
    if (!inSection) continue;
    const eq = s.indexOf('=');
    if (eq <= 0) continue;
    const src = importNormalizeToken(s.slice(0, eq));
    const parts = s.slice(eq + 1).split(';')[0].trim().replace(/:/g, '+').split('+').map(importNormalizeToken).filter(Boolean);
    if (src && Number(src) > 0 && Number(src) <= 254 && !IMPORT_FORBIDDEN_SRC.has(Number(src)) && parts.length
        && !parts.some((x) => IMPORT_FORBIDDEN_SRC.has(Number(x)))) out[src] = parts.join('+');
  }
  return out;
}
function parseKeybindFile(text, filePath) {
  const trimmed = String(text).trim();
  const base = path.basename(filePath, path.extname(filePath));
  if (trimmed[0] === '{' || trimmed[0] === '[') {
    // 注意：.ini 也是以 '[' 开头（[DimHotKey]），必须先尝试 JSON.parse，
    // 失败就当作 ini 解析，不能直接按首字符判定类型。
    try {
      const data = JSON.parse(trimmed);
      if (data && Array.isArray(data.schemes)) {
        return {
          schemes: data.schemes.map((s, i) => ({
            id: Number(s.id) || i + 1,
            name: String(s.name || ('导入方案 ' + (i + 1))).slice(0, 60),
            mappings: importSanitizeMappings(s.mappings),
          })),
        };
      }
      if (data && typeof data === 'object') {
        return { name: String(data.name || base).slice(0, 60), mappings: importSanitizeMappings(data.mappings) };
      }
    } catch (e) {
      // 不是 JSON，继续按加加助手 .ini 处理
    }
  }
  return { name: base, mappings: parseKeybindIni(trimmed) };
}

function stopKeybindAgent() {
  if (keyAgentProc && !keyAgentProc.killed) {
    try { keyAgentProc.kill(); } catch (e) {}
  }
  keyAgentProc = null;
  // 兜底强制结束所有 keyagent：旧进程残留会占用键盘钩子，导致新配置必须"关掉再开"才生效
  try {
    require('child_process').execSync('taskkill /F /IM keyagent.exe', { stdio: 'ignore', windowsHide: true });
  } catch (e) {}
}
function startKeybindAgent() {
  stopKeybindAgent();
  const exe = extractRuntimeFile('keyagent.exe'); // asar 内 exe 必须先解压到真实磁盘才能执行
  if (!exe || !fs.existsSync(exe)) { log('ERROR', '[改键] keyagent.exe 缺失'); return false; }
  try {
    keyAgentProc = spawn(exe, [], { windowsHide: true, detached: false, env: { ...process.env, WAR3KEY_CONF: keybindConfPath() } });
    keyAgentProc.on('exit', (code) => { log('INFO', `[改键] keyagent 退出 code=${code}`); keyAgentProc = null; });
    log('INFO', '[改键] keyagent 已启动');
    return true;
  } catch (e) {
    log('ERROR', `[改键] 启动失败: ${e.message}`);
    return false;
  }
}

// 单机AI 相关目录列表（用户指定目录优先 + 所有已知魔兽目录）
// 严禁 YY 文件夹：对战平台的 war3.exe 在单机模式下无法启动
function aiDirs() {
  const dirs = [];
  const push = (d) => {
    if (!d) return;
    try { if (path.basename(d).toUpperCase() === 'YY') return; } catch (e) {}
    if (!dirs.includes(d)) dirs.push(d);
  };
  if (config.war3ExePath) { try { push(path.dirname(config.war3ExePath)); } catch (e) {} }
  for (const d of config.war3Dirs) push(d);
  return dirs;
}

// ---------------------------------------------------------------------------
// 状态缓存（避免频繁检测阻塞 UI）
// ---------------------------------------------------------------------------
let statusCache = {
  war3: null,          // { name, pid, path }
  war3Dirs: [],        // 所有已知目录
  deployedCount: 0,    // 已部署目录数
  manaColor: config.manaColor,
  manaHeight: config.manaHeight,
};

function refreshStatusCache(war3) {
  // 检测各插件开启状态
  const plugins = {};
  for (const name of Object.keys(PLUGINS)) {
    plugins[name] = isPluginEnabled(name);
  }
  statusCache = {
    war3: war3 || null,
    war3Dirs: [...config.war3Dirs],
    deployedCount: config.war3Dirs.length,
    manaColor: config.manaColor,
    manaHeight: config.manaHeight,
    plugins,
  };
  return statusCache;
}

// ---------------------------------------------------------------------------
// 窗口
// ---------------------------------------------------------------------------
let mainWindow = null;
let tray = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1040,
    height: 820,
    minWidth: 800,
    minHeight: 600,
    resizable: true,
    maximizable: true,
    title: '魔兽工具箱火速版丨天光云影解说',
    backgroundColor: '#1c0d07',
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#2a1008', symbolColor: '#ff9d4d', height: 36 },
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'assets', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      devTools: false,      // 发布版禁止打开 DevTools，避免 UI 逻辑被直接查看
      spellcheck: false,
    },
  });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  // 任何时候启动/重启软件都最大化窗口，避免右侧栏/底部信息被裁切
  mainWindow.maximize();
  if (!config.hasLaunched) {
    config.hasLaunched = true;
    saveConfig();
  }
  // 外部链接（如 X 链接）用系统默认浏览器打开，不在软件内新开窗口
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });
  mainWindow.on('minimize', (e) => {
    // 最小化到托盘：隐藏到托盘而非任务栏（可在设置中关闭）
    if (config.minimizeToTray) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
  mainWindow.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  tray = new Tray(path.join(__dirname, 'assets', 'icon.ico'));
  const contextMenu = Menu.buildFromTemplate([
    { label: '显示界面', click: () => mainWindow.show() },
    { type: 'separator' },
    { label: '退出', click: () => { app.isQuitting = true; app.quit(); } },
  ]);
  tray.setToolTip('魔兽工具箱火速版丨天光云影解说');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => mainWindow.show());
}

function broadcast(channel, data) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, data);
  }
}

// ---------------------------------------------------------------------------
// DLL 注入（主方案，兼容对战平台）
// 对战平台（11平台等）会重置 YY 目录、且用自定义加载器，mix 文件方案失效。
// 注入方案：游戏启动后把 W3ManaBars.dll 注入到 war3 进程，DllMain 会 hook vtable 显蓝，
// 与零度助手 mb.dll 的 DoMana 注入原理一致，不受 YY 目录重置影响。
// ---------------------------------------------------------------------------
const { spawn } = require('child_process');
let injectedPids = new Set();

// 关键：asar 内的 exe/dll 不能用虚拟路径直接执行，必须先解压到真实磁盘目录。
function getRuntimeDir() {
  const dir = path.join(app.getPath('userData'), 'runtime');
  try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
  return dir;
}
function extractRuntimeFile(name) {
  const dest = path.join(getRuntimeDir(), name);
  try {
    const src = path.join(__dirname, 'assets', name);
    const srcBuf = fs.readFileSync(src); // 读 asar 内文件
    // 目标不存在则写入
    if (!fs.existsSync(dest)) {
      fs.writeFileSync(dest, srcBuf);
      log('INFO', `[显蓝] 已释放运行时文件 ${name} 到 ${dest}`);
      return dest;
    }
    // 目标已存在且内容相同，直接用
    if (fs.readFileSync(dest).equals(srcBuf)) return dest;
    // 内容不同，尝试覆盖（更新到新版）
    try {
      fs.writeFileSync(dest, srcBuf);
      log('INFO', `[显蓝] 已更新运行时文件 ${name} 到 ${dest}`);
      return dest;
    } catch (writeErr) {
      // 覆盖失败（通常是被旧软件实例或游戏进程锁住 EBUSY）。
      // 彻底解决：释放到一个带随机后缀的新文件，绕过文件锁，保证能用最新版 DLL。
      const parsed = path.parse(dest);
      const altName = `${parsed.name}_${Date.now().toString(36)}${parsed.ext}`;
      const altDest = path.join(parsed.dir, altName);
      try {
        fs.writeFileSync(altDest, srcBuf);
        log('WARN', `[显蓝] ${name} 被占用，改用新文件名 ${altName} 注入`);
        return altDest;
      } catch (altErr) {
        // 连新文件也写不了（极端情况），回退用被锁的旧文件（旧 DLL 也能显蓝）
        if (fs.existsSync(dest)) {
          log('WARN', `[显蓝] 无法更新 ${name}（${writeErr.message}），改用旧文件继续注入`);
          return dest;
        }
        throw writeErr;
      }
    }
  } catch (e) {
    log('ERROR', `[显蓝] 释放 ${name} 失败: ${e.message}`);
    return null;
  }
}
let cachedInjectorPath = null, cachedDllPath = null;
function getInjectorPath() {
  if (!cachedInjectorPath) cachedInjectorPath = extractRuntimeFile('injector.exe');
  return cachedInjectorPath;
}
function getDllPath() {
  if (!cachedDllPath) cachedDllPath = extractRuntimeFile('W3ManaBars.dll');
  return cachedDllPath;
}

// 确保 ini 在 war3.exe 同级目录（DLL 注入后 GetModuleFileName(NULL) 拿到的是 war3.exe 路径）
function ensureIniNextToExe(war3Path) {
  if (!war3Path) return;
  try {
    const exeDir = path.dirname(war3Path);
    fs.writeFileSync(path.join(exeDir, 'W3ManaBars.ini'), buildIni(), 'utf8');
    log('INFO', `[显蓝] ini 已写入 exe 同级目录 ${exeDir}（颜色 ${config.manaColor}，高度 ${config.manaHeight}%）`);
  } catch (e) {
    log('ERROR', `[显蓝] 写 ini 到 exe 目录失败: ${e.message}`);
  }
}

function injectInto(war3) {
  if (!war3 || !war3.pid || injectedPids.has(war3.pid)) return;
  const injector = getInjectorPath();
  const dll = getDllPath();
  if (!fs.existsSync(injector) || !fs.existsSync(dll)) {
    log('ERROR', '[显蓝] 注入器或 DLL 缺失，无法注入');
    return;
  }
  // 确保 ini 在 exe 同级目录
  ensureIniNextToExe(war3.path);
  // 延迟 3 秒注入：等 Game.dll 加载、vtable 初始化
  setTimeout(() => {
    if (injectedPids.has(war3.pid)) return;
    injectedPids.add(war3.pid);
    try {
      const child = spawn(injector, [String(war3.pid), dll], { windowsHide: true, detached: false });
      let out = '', err = '';
      child.stdout.on('data', (d) => out += d);
      child.stderr.on('data', (d) => err += d);
      child.on('close', (code) => {
        if (code === 0) log('INFO', `[显蓝] 注入成功 PID ${war3.pid}: ${out.trim()}`);
        else log('ERROR', `[显蓝] 注入失败 PID ${war3.pid} (code ${code}): ${err.trim()}`);
      });
      log('INFO', `[显蓝] 已尝试注入 PID ${war3.pid}`);
    } catch (e) {
      log('ERROR', `[显蓝] 注入异常: ${e.message}`);
    }
  }, 3000);
}

// ---------------------------------------------------------------------------
// 后台异步检测（3 秒一次，不阻塞主进程）
// ---------------------------------------------------------------------------
let lastWar3Key = '';
let pollWar3Timer = null;

// 后台任务性能统计（供界面「性能诊断」查看，定位 CPU 占用来源）
const perfStats = {
  pollWar3: { label: '进程检测', count: 0, totalMs: 0, lastMs: 0, lastAt: 0, interval: '魔兽运行中 5s / 未运行 10s' },
  guardYYDirs: { label: '游戏目录守护', count: 0, totalMs: 0, lastMs: 0, lastAt: 0, interval: '魔兽运行时 3s' },
  pollLiveRooms: { label: '直播状态检测', count: 0, totalMs: 0, lastMs: 0, lastAt: 0, interval: '开启时 5min' },
};
function perfRecord(name, ms) {
  const s = perfStats[name];
  if (!s) return;
  s.count++; s.totalMs += ms; s.lastMs = ms; s.lastAt = Date.now();
}

async function pollWar3() {
  const t0 = Date.now();
  try {
    const war3List = await detectWar3Async();
    let needDeploy = false;

    // 从所有进程中选一个"主进程"用于 UI 显示 + 目录记忆：
    // 优先有路径的进程（能定位魔兽目录），其次任意进程。
    let primary = null;
    for (const p of war3List) {
      if (p.path) { primary = p; break; }
    }
    if (!primary && war3List.length > 0) primary = war3List[0];

    // 记录所有有路径进程的魔兽根目录
    for (const p of war3List) {
      if (!p.path) continue;
      let dir = path.dirname(p.path);
      if (path.basename(dir).toUpperCase() === 'YY') dir = path.dirname(dir);
      if (!config.war3Dirs.includes(dir)) {
        config.war3Dirs.push(dir);
        saveConfig();
        needDeploy = true;
        log('INFO', `[显蓝] 发现新魔兽目录 ${dir}（含YY文件夹支持）`);
      }
    }

    // 对每一个新出现的进程（尤其新启动的游戏进程）都尝试注入。
    // 11 平台会同时存在多个 war3.exe（常驻守护 + 真正游戏），必须逐个尝试，
    // 而不是只注入第一个残留进程。
    for (const p of war3List) {
      if (p.pid && !injectedPids.has(p.pid)) {
        injectInto(p);
      }
    }

    // 状态变化才推送 UI
    const key = `${primary ? primary.pid : 'none'}|${config.war3Dirs.join(';')}`;
    if (key !== lastWar3Key) {
      lastWar3Key = key;
      if (primary) needDeploy = true;
      broadcast('status-update', refreshStatusCache(primary));
    }

    // 只在必要时部署（发现新目录 / 魔兽刚启动），避免高频重复写文件
    if (needDeploy) {
      if (primary && primary.path) {
        let dir = path.dirname(primary.path);
        if (path.basename(dir).toUpperCase() === 'YY') dir = path.dirname(dir);
        deployToDir(dir);
      } else {
        deployToAll();
      }
    }
  } catch (e) {
    log('ERROR', `[显蓝] 进程检测异常: ${e.message}`);
  } finally {
    perfRecord('pollWar3', Date.now() - t0);
    // 动态间隔：魔兽运行中 5 秒检测一次；没运行 10 秒一次（减少 PowerShell 启动频率，降低 CPU 占用）
    const interval = statusCache.war3 ? 5000 : 10000;
    if (pollWar3Timer) clearTimeout(pollWar3Timer);
    pollWar3Timer = setTimeout(pollWar3, interval);
  }
}

// YY 目录守卫：对战平台（11平台等）启动时会重置 YY 目录，删掉我们放的 mix。
// 这里高频（1秒）检查已知魔兽目录下的 YY 文件夹，一旦发现 War3.exe 存在但 mix 缺失/损坏，
// 立即补写回去，尽力抓住"YY重置后、游戏加载前"的窗口。
let guardMixMd5 = '';
function guardYYDirs() {
  const mixBuf = getMixBuffer();
  if (!mixBuf) return;
  // 计算内置 mix 的简易校验（用长度+前64字节，够用且快）
  const crypto = require('crypto');
  const md5 = crypto.createHash('md5').update(mixBuf).digest('hex');
  guardMixMd5 = md5;

  for (const root of config.war3Dirs) {
    const yys = findYYDirs(root);
    for (const yy of yys) {
      // 只在 YY 里有 War3.exe 时才守卫（说明是被平台重置过的运行目录）
      const war3exe = path.join(yy, 'War3.exe');
      if (!fs.existsSync(war3exe)) continue;
      const mixPath = path.join(yy, 'W3ManaBars.mix');
      const iniPath = path.join(yy, 'W3ManaBars.ini');
      let needWrite = false;
      try {
        if (!fs.existsSync(mixPath)) needWrite = true;
        else {
          const cur = fs.readFileSync(mixPath);
          if (crypto.createHash('md5').update(cur).digest('hex') !== md5) needWrite = true;
        }
      } catch (e) { needWrite = true; }
      if (needWrite) {
        try {
          fs.writeFileSync(mixPath, mixBuf);
          fs.writeFileSync(iniPath, buildIni(), 'utf8');
          log('INFO', `[显蓝] YY守卫：已补写显蓝文件到 ${yy}`);
        } catch (e) {
          log('ERROR', `[显蓝] YY守卫写入失败 ${yy}: ${e.message}`);
        }
      }
    }
  }
}

function startPolling() {
  pollWar3();  // 首次立即检测，之后由 pollWar3 内部递归调度（运行中 5s / 未运行 10s）
  // YY 守卫：3 秒一次，只在魔兽运行且有已知目录时守卫（省 CPU）
  setInterval(() => {
    if (statusCache.war3 && config.war3Dirs.length > 0) {
      const t0 = Date.now();
      guardYYDirs();
      perfRecord('guardYYDirs', Date.now() - t0);
    }
  }, 3000);
}

// ---------------------------------------------------------------------------
// 直播监控：检测直播间是否开播（仅状态监测，不录制）
// 抖音：直接抓 live.douyin.com 页面会被反爬拦到"验证码中间页"（无"直播中"字样），
//   必须走抖音官方接口 webcast/room/web/enter，用 status 字段判断（2=直播中，4=未开播）。
// 其它平台：请求直播间页面，按返回内容里的关键标记做宽松匹配。
// ---------------------------------------------------------------------------
function httpGet(url, timeoutMs, extraHeaders, _redirects) {
  if (timeoutMs === undefined) timeoutMs = 8000;
  if (_redirects === undefined) _redirects = 5;
  return new Promise((resolve) => {
    if (_redirects <= 0) { resolve({ status: 0, body: '', headers: {} }); return; }
    const lib = url.startsWith('https://') ? https : http;
    const req = lib.get(url, {
      headers: Object.assign({
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9',
      }, extraHeaders || {}),
      timeout: timeoutMs,
    }, (res) => {
      // 跟随重定向（抖音等直播间短链会 302 跳转到真实页面，不跟随则拿不到内容）
      if ([301, 302, 303, 307, 308].includes(res.statusCode)) {
        const loc = res.headers.location;
        res.resume();
        if (loc) {
          try {
            const next = new URL(loc, url).toString();
            resolve(httpGet(next, timeoutMs, extraHeaders, _redirects - 1));
          } catch (e) {
            resolve({ status: res.statusCode, body: '', headers: res.headers });
          }
        } else {
          resolve({ status: res.statusCode, body: '', headers: res.headers });
        }
        return;
      }
      let data = '';
      res.on('data', (c) => { data += c; if (data.length > 4 * 1024 * 1024) res.destroy(); });
      res.on('end', () => resolve({ status: res.statusCode, body: data, headers: res.headers }));
    });
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, body: '', headers: {} }); });
    req.on('error', () => resolve({ status: 0, body: '', headers: {} }));
  });
}

// 把人数字段解析成数字（兼容 800 / "800" / "1.2万" / "800+"）
function parseViewersValue(v) {
  if (v == null) return null;
  if (typeof v === 'number') return v;
  const s = String(v).replace(/,/g, '').trim();
  if (!s) return null;
  if (/万/.test(s)) {
    const num = parseFloat(s);
    if (!isNaN(num)) return Math.round(num * 10000);
  }
  const n = parseInt(s, 10);
  return isNaN(n) ? null : n;
}

// 抖音官方接口需要 ttwid cookie：先访问 live.douyin.com 首页拿到 set-cookie 里的 ttwid，
// 缓存 1 小时，再带 cookie 调 webcast/room/web/enter 接口。不需要 a_bogus 签名。
let douyinCookie = '';
let douyinCookieAt = 0;

async function getDouyinCookie() {
  if (douyinCookie && Date.now() - douyinCookieAt < 3600 * 1000) return douyinCookie;
  try {
    const r = await httpGet('https://live.douyin.com/', 10000);
    const sc = (r && r.headers && r.headers['set-cookie']) || [];
    const parts = [];
    for (const c of sc) {
      const kv = String(c).split(';')[0];
      if (kv && kv.includes('=')) parts.push(kv);
    }
    if (parts.length) {
      douyinCookie = parts.join('; ');
      douyinCookieAt = Date.now();
      log('INFO', `[直播监控] 已获取抖音 cookie（${parts.length} 项）`);
    }
  } catch (e) {}
  return douyinCookie;
}

// 数字格式化：>=1万显示为 x.x万
function formatViewers(n) {
  if (n == null || isNaN(n)) return '';
  if (n >= 10000) {
    const w = n / 10000;
    return (Number.isInteger(w) ? String(w) : w.toFixed(1)) + '万';
  }
  return String(n);
}

async function checkLiveStatus(url) {
  try {
    const m = String(url || '').match(/live\.douyin\.com\/(\d+)/);
    if (!m) {
      // 非抖音链接：退回原来的宽松匹配（抓页面找"直播中"标记）
      const r = await httpGet(url, 8000);
      if (!r || !r.body) return { online: false, error: '无法访问直播间', viewers: null };
      return { online: /直播中|正在直播/.test(r.body), error: '', viewers: null };
    }
    const rid = m[1];
    const cookie = await getDouyinCookie();
    const api = 'https://live.douyin.com/webcast/room/web/enter/?aid=6383&app_name=douyin_web&live_id=1'
      + '&device_platform=web&language=zh-CN&enter_from=web_live&cookie_enabled=true'
      + '&screen_width=1920&screen_height=1080&browser_language=zh-CN&browser_platform=Win32'
      + `&browser_name=Chrome&browser_version=120.0.0.0&web_rid=${rid}`;
    const r = await httpGet(api, 12000, cookie ? { Cookie: cookie, Referer: 'https://live.douyin.com/' } : { Referer: 'https://live.douyin.com/' });
    if (!r || !r.body) return { online: false, error: '接口无响应', viewers: null };

    let j = null;
    try { j = JSON.parse(r.body); } catch (e) { return { online: false, error: '接口返回非 JSON', viewers: null }; }
    const rooms = (j && j.data && Array.isArray(j.data.data)) ? j.data.data : [];
    if (!rooms.length) return { online: false, error: '', viewers: null };
    const room = rooms[0];
    // status: 2 = 直播中，4 = 已结束/未开播（1=预告、3=暂停 均视为未开播）
    const online = Number(room.status) === 2;
    // 在线人数：优先 data.user_count（实时），其次房间对象 user_count / user_count_str（"800+"、"1.2万"）
    let viewers = parseViewersValue(j.data.user_count);
    if (viewers == null) viewers = parseViewersValue(room.user_count);
    if (viewers == null) viewers = parseViewersValue(room.user_count_str);
    return { online, title: room.title || '', viewers: (viewers == null ? 0 : viewers), error: '' };
  } catch (e) {
    return { online: false, error: e.message, viewers: null };
  }
}

// ---------------------------------------------------------------------------
// 开播系统通知：后台定时检测，发现直播间从"离线→在线"转变时发系统通知（带声音）。
// 通知权限：仅当用户开启 liveNotify 开关后才发，自由度由用户控制。
// ---------------------------------------------------------------------------
const livePrevState = new Map();  // 记录每个直播间上一次是否在线（用于检测"开播"边沿）
const liveMilestoneState = new Map(); // roomId -> 已提醒过的最高档位（人数）

// 在线人数里程碑档位：1000~10000 逐千，3万~10万逐万，20万/30万/40万/50万/100万
const LIVE_MILESTONES = [
  1000, 2000, 3000, 4000, 5000, 10000,
  30000, 40000, 50000, 60000, 70000, 80000, 90000, 100000,
  200000, 300000, 400000, 500000, 1000000,
];

function sendLiveNotification(room) {
  try {
    const title = `${room.name} 开播了`;
    const body = `${room.name} 正在直播，点击查看直播间`;
    if (Notification.isSupported()) {
      const n = new Notification({
        title,
        body,
        silent: !config.notifySound,   // 带声音（除非用户关闭声音）
      });
      n.on('click', () => {
        if (room.url && /^https?:\/\//.test(room.url)) shell.openExternal(room.url);
      });
      n.show();
    }
    log('INFO', `[直播监控] 通知：${title}`);
  } catch (e) {
    log('ERROR', `[直播监控] 发送通知失败: ${e.message}`);
  }
}

function sendMilestoneNotification(room, viewers) {
  try {
    const title = `${room.name} 在线破 ${formatViewers(viewers)}`;
    const body = `${room.name} 当前在线人数已超过 ${formatViewers(viewers)} 人，点击查看直播间`;
    if (Notification.isSupported()) {
      const n = new Notification({
        title,
        body,
        // 用户关掉「开播通知」后，里程碑提醒也一并静音（避免关了通知还被吵）
        silent: !config.notifySound || !config.liveNotify,
      });
      n.on('click', () => {
        if (room.url && /^https?:\/\//.test(room.url)) shell.openExternal(room.url);
      });
      n.show();
    }
    log('INFO', `[直播监控] 里程碑通知：${title}`);
  } catch (e) {
    log('ERROR', `[直播监控] 里程碑通知失败: ${e.message}`);
  }
}

// 检测是否跨过新的在线人数档位；只取本次跨过的最高档位通知一次（避免一次跳多档狂弹）
function checkMilestones(room, viewers) {
  const highest = liveMilestoneState.get(room.id) || 0;
  let reached = 0;
  for (const m of LIVE_MILESTONES) {
    if (viewers >= m && m > highest) reached = m;
  }
  if (reached > 0) {
    liveMilestoneState.set(room.id, reached);
    sendMilestoneNotification(room, reached);
  }
}

let livePolling = false;
const liveStatusCache = new Map(); // roomId -> { online, viewers, title, checkedAt }

async function pollLiveRooms() {
  if (!config.detectionEnabled) return;  // 检测已停止，跳过
  if (!config.liveRooms || config.liveRooms.length === 0) return;
  if (livePolling) return;  // 上一轮还没结束，跳过本轮避免重叠
  livePolling = true;
  const t0 = Date.now();
  try {
    // 串行检测（逐个请求，间隔 800ms），避免瞬时并发触发抖音风控
    for (const room of config.liveRooms) {
      let st;
      try {
        st = await checkLiveStatus(room.url);
        if (!st.error) {
          liveStatusCache.set(room.id, { online: st.online, viewers: st.viewers, title: st.title, checkedAt: Date.now() });
        } else {
          // 本次检测失败：沿用上次成功状态，界面不闪「检测失败」
          const prev = liveStatusCache.get(room.id);
          if (prev) st = { online: prev.online, viewers: prev.viewers, title: prev.title, error: '' };
        }
      } catch (e) {
        const prev = liveStatusCache.get(room.id);
        st = prev ? { online: prev.online, viewers: prev.viewers, title: prev.title, error: '' } : { online: false, error: '', viewers: null };
      }
      const prev = livePrevState.get(room.id);
      // 只有从"离线"变为"在线"才通知（开播边沿触发），且用户已开启通知
      if (st.online && !prev && config.liveNotify) {
        sendLiveNotification(room);
      }
      livePrevState.set(room.id, st.online);
      // 在线人数里程碑提醒（用户可在界面关闭）
      if (st.online && config.liveMilestoneNotify && typeof st.viewers === 'number' && st.viewers > 0) {
        checkMilestones(room, st.viewers);
      }
      await new Promise((r) => setTimeout(r, 800));
    }
  } finally {
    livePolling = false;
    perfRecord('pollLiveRooms', Date.now() - t0);
  }
}

function startLivePolling() {
  // 启动 5 秒后先检测一次，之后每 5 分钟一轮（串行 + 低频，彻底避免触发抖音风控）
  setTimeout(pollLiveRooms, 5000);
  setInterval(pollLiveRooms, 300000);
}

// 预置真三主播列表（首次启动时自动加入，之后由用户自由增删）
function presetLiveRooms() {
  if (config.livePresetDone) return;
  const preset = [
    { name: '真三微笑', url: 'https://live.douyin.com/86813176168' },
    { name: '真三小枫456', url: 'https://live.douyin.com/474197903951' },
    { name: '真三小莫', url: 'https://live.douyin.com/381205466424' },
    { name: '真三baby博', url: 'https://live.douyin.com/117324968287' },
    { name: '真三Cz小背叛', url: 'https://live.douyin.com/76049404628' },
    { name: '真三_寒梦', url: 'https://live.douyin.com/907325103813' },
    { name: '真三贝尔', url: 'https://live.douyin.com/99643027718' },
    { name: '真三不解释', url: 'https://live.douyin.com/747279293148' },
    { name: '天光云影解说', url: 'https://live.douyin.com/81415891498' },
  ];
  for (const p of preset) {
    config.liveRooms.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: p.name,
      url: p.url,
      category: '真三',
      platform: '抖音',
    });
  }
  config.livePresetDone = true;
  saveConfig();
  log('INFO', `[直播监控] 已预置 ${preset.length} 个真三主播`);
}

// 预置魔兽视频作者（天光云影解说的抖音主页）
function presetVideoAuthors() {
  if (config.videoPresetDone) return;
  config.videoAuthors.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: '天光云影解说',
    url: 'https://www.douyin.com/user/MS4wLjABAAAAenYFGWUV-2KRnrLetaRyg5VJLqnyJ927JkjJalOVOQXSAp9V_168Z-gKhCm9Kdr2?from_tab_name=main&vid=7713175581127191985',
    category: '默认',
  });
  config.videoPresetDone = true;
  saveConfig();
  log('INFO', '[魔兽视频] 已预置作者：天光云影解说');
}

// ---------------------------------------------------------------------------
// 通用设置（V6.0.1 新增）：内置音乐 / 更新日志 / 更新检测 / 多语言 / 托盘
// ---------------------------------------------------------------------------

// 内置经典音乐：把 asar 内的亡灵序曲释放到 userData/music，返回真实路径
function getMusicDir() {
  const dir = path.join(app.getPath('userData'), 'music');
  try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
  return dir;
}

function getBuiltinMusic() {
  const dest = path.join(getMusicDir(), 'undead-overture.mp3');
  try {
    if (!fs.existsSync(dest)) {
      const src = path.join(__dirname, 'assets', 'music', 'undead-overture.mp3');
      fs.writeFileSync(dest, fs.readFileSync(src));
      log('INFO', '[音乐] 已释放内置音乐《亡灵序曲》到 ' + dest);
    }
    return dest;
  } catch (e) {
    log('ERROR', '[音乐] 释放内置音乐失败: ' + e.message);
    return '';
  }
}

// 版本号比较：按数字段逐段比较，返回 1（a>b）/ -1（a<b）/ 0（相等）
function compareVersion(a, b) {
  const pa = String(a || '').replace(/^[vV]/, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '').replace(/^[vV]/, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const x = pa[i] || 0, y = pb[i] || 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}

// 拉取远端 version.json（带超时），返回解析后的对象或 null
function fetchVersionJson(url) {
  return new Promise((resolve) => {
    if (!url || !/^https?:\/\//.test(url)) return resolve(null);
    const mod = url.startsWith('https://') ? https : http;
    let done = false;
    const req = mod.get(url, { headers: { 'User-Agent': 'war3tools-update-checker' } }, (res) => {
      if (done) return;
      if (res.statusCode !== 200) { done = true; res.resume(); return resolve(null); }
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (c) => {
        body += c;
        if (body.length > 1024 * 1024) { done = true; req.destroy(); resolve(null); }
      });
      res.on('end', () => {
        if (done) return;
        done = true;
        try {
          const j = JSON.parse(body);
          resolve(j && typeof j === 'object' ? j : null);
        } catch (e) { resolve(null); }
      });
    });
    req.on('error', () => { if (!done) { done = true; resolve(null); } });
    req.setTimeout(10000, () => { if (!done) { done = true; req.destroy(); resolve(null); } });
  });
}

// 检查更新：返回 { hasUpdate, forceUpdate, current, latest, minVersion, downloadUrl, notes }
async function checkForUpdate() {
  const current = app.getVersion();
  if (!config.updateUrl) return { ok: true, hasUpdate: false, forceUpdate: false, current, reason: 'no-url' };
  const j = await fetchVersionJson(config.updateUrl);
  if (!j || typeof j.version !== 'string' || !j.version) {
    return { ok: false, current, error: 'fetch-failed' };
  }
  const latest = j.version;
  const hasUpdate = compareVersion(latest, current) > 0;
  // 强制更新开关：version.json 里 minVersion 为「最低可用版本」，低于它则必须升级；
  // 或 forceUpdate 为 true 时，任何低于 latest 的版本都必须升级。
  let minVersion = typeof j.minVersion === 'string' ? j.minVersion : '';
  if (!minVersion && j.forceUpdate === true) minVersion = latest;
  const forceUpdate = !!minVersion && compareVersion(current, minVersion) < 0;
  return { ok: true, hasUpdate, forceUpdate, current, latest, minVersion, downloadUrl: j.downloadUrl || '', notes: j.notes || '' };
}

// 每 7 天自动检测更新（有更新则弹系统通知提醒）
const UPDATE_CHECK_INTERVAL = 7 * 24 * 60 * 60 * 1000; // 7 天
function maybeAutoCheckUpdate() {
  if (!config.updateUrl) return;
  const elapsed = Date.now() - (config.lastUpdateCheck || 0);
  if (elapsed < UPDATE_CHECK_INTERVAL) return;
  setTimeout(async () => {
    const r = await checkForUpdate();
    config.lastUpdateCheck = Date.now();
    saveConfig();
    if (r.ok && r.hasUpdate) {
      try {
        const n = new Notification({
          title: '魔兽工具箱火速版 有更新',
          body: `发现新版本 V${r.latest}（当前 V${r.current}），点击查看。`,
          icon: path.join(__dirname, 'assets', 'icon.ico'),
        });
        n.on('click', () => { if (mainWindow) { mainWindow.show(); mainWindow.focus(); } });
        n.show();
        log('INFO', `[更新] 检测到新版本 V${r.latest}，已弹通知`);
      } catch (e) {
        log('WARN', `[更新] 弹通知失败: ${e.message}`);
      }
    }
  }, 5000);
}

// 首次启动时读取安装器选择的语言（注册表 HKCU\Software\TianGuangYun\war3tools\language）
function applyInstallerLanguage() {
  if (config.languageTouched) return; // 用户已在软件内改过，以用户为准
  const { execFile } = require('child_process');
  execFile('reg', ['query', 'HKCU\\Software\\TianGuangYun\\war3tools', '/v', 'language'], { windowsHide: true, timeout: 5000 }, (err, stdout) => {
    if (err || !stdout) return;
    const m = String(stdout).match(/language\s+REG_SZ\s+(\S+)/);
    if (m && ['zh-CN', 'zh-TW', 'en', 'ru'].indexOf(m[1]) >= 0 && m[1] !== config.language) {
      config.language = m[1];
      saveConfig();
      log('INFO', `[语言] 已应用安装器选择的语言：${m[1]}`);
      broadcast('language-changed', config.language);
    }
  });
}

// ---------------------------------------------------------------------------
// IPC 处理（用缓存，不阻塞）
// ---------------------------------------------------------------------------
function registerIpc() {
  ipcMain.handle('get-config', () => ({
    manaColor: config.manaColor,
    manaHeight: config.manaHeight,
    cameraEnabled: config.cameraEnabled,
  }));

  ipcMain.handle('get-status', () => ({ ...statusCache }));

  // 录制面板参数：读取 / 保存（自动持久化）
  ipcMain.handle('get-record-settings', () => ({
    ...config.recordSettings,
    defaultDir: app.getPath('videos'),
    effectiveDir: (config.recordSettings.saveDir || app.getPath('videos')),
  }));
  ipcMain.handle('save-record-settings', (e, settings) => {
    try {
      if (settings && typeof settings === 'object') {
        config.recordSettings = { ...config.recordSettings, ...settings };
        config.recordSettings.watermark = !!config.recordSettings.watermark;
        saveConfig();
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('copy-text', (e, text) => {
    try { clipboard.writeText(String(text || '')); return { ok: true }; }
    catch (err) { return { ok: false, error: err.message }; }
  });

  ipcMain.handle('read-text', () => {
    try { return { ok: true, text: clipboard.readText() }; }
    catch (err) { return { ok: false, text: '', error: err.message }; }
  });

  ipcMain.handle('set-color', (e, color) => {
    if (statusCache.war3) {
      return { ok: false, error: '游戏运行中，禁止修改。请先退出游戏。' };
    }
    if (typeof color !== 'string' || !/^[0-9a-fA-F]{6}$/.test(color)) {
      return { ok: false, error: '颜色格式错误' };
    }
    config.manaColor = color.toUpperCase();
    saveConfig();
    const r = deployToAll();
    broadcast('status-update', refreshStatusCache(statusCache.war3));
    log('INFO', `[显蓝] 用户设置颜色 ${config.manaColor}`);
    if (r.ok || r.reason === 'no-dir') return { ok: true, pending: r.reason === 'no-dir' };
    return { ok: false, error: '部署失败' };
  });

  ipcMain.handle('set-height', (e, height) => {
    if (statusCache.war3) {
      return { ok: false, error: '游戏运行中，禁止修改。请先退出游戏。' };
    }
    const h = Math.min(300, Math.max(20, parseInt(height, 10) || 100));
    config.manaHeight = h;
    saveConfig();
    const r = deployToAll();
    broadcast('status-update', refreshStatusCache(statusCache.war3));
    log('INFO', `[显蓝] 用户设置高度 ${config.manaHeight}%`);
    if (r.ok || r.reason === 'no-dir') return { ok: true, pending: r.reason === 'no-dir' };
    return { ok: false, error: '部署失败' };
  });

  // 强制关闭所有魔兽进程（含 11 平台残留的僵尸 war3.exe）
  ipcMain.handle('kill-war3', async () => {
    const { execFile } = require('child_process');
    const names = ['war3.exe', 'Warcraft III.exe', 'frozen throne.exe', 'war3x.exe'];
    const runTaskkill = (name) => new Promise((res) => {
      execFile('taskkill', ['/F', '/IM', name], { windowsHide: true, timeout: 10000 }, (err, stdout) => {
        res({ err, stdout: stdout || '' });
      });
    });
    let totalKilled = 0;
    const msgs = [];
    for (const name of names) {
      const r = await runTaskkill(name);
      const m = r.stdout.match(/PID\s+(\d+)/g);
      const count = m ? m.length : 0;
      totalKilled += count;
      if (count > 0) msgs.push(`${name}: ${count} 个`);
    }
    // 清空注入记录，便于下次重新注入
    injectedPids.clear();
    log('INFO', `[显蓝] 强制关闭魔兽：共结束 ${totalKilled} 个进程`);
    return { ok: true, killed: totalKilled, message: totalKilled > 0 ? `已强制关闭 ${msgs.join('、')}` : '未发现魔兽进程' };
  });

  // 开启插件（消延迟/技能CD/防崩溃/血条优化）
  ipcMain.handle('enable-plugin', (e, name) => {
    if (!PLUGINS[name]) return { ok: false, error: '未知插件' };
    const r = enablePlugin(name);
    broadcast('status-update', refreshStatusCache(statusCache.war3));
    return r;
  });

  // 删除插件（血条优化等可还原插件）
  ipcMain.handle('remove-plugin', (e, name) => {
    if (!PLUGINS[name]) return { ok: false, error: '未知插件' };
    const r = removePlugin(name);
    broadcast('status-update', refreshStatusCache(statusCache.war3));
    return r;
  });

  // ===== 单机AI =====

  // 获取单机AI 信息（路径、目录、工具是否存在）
  ipcMain.handle('get-ai-info', () => {
    const dirs = aiDirs();
    const findTool = (name) => {
      for (const d of dirs) {
        try { const fp = path.join(d, name); if (fs.existsSync(fp)) return fp; } catch (e) {}
      }
      return '';
    };
    return {
      ok: true,
      war3ExePath: config.war3ExePath || '',
      war3Dirs: [...config.war3Dirs],
      versionConverter: findTool('版本转换器.exe'),
      resTool: findTool('War3分辨率设置.exe'),
    };
  });

  // 浏览选择 war3.exe
  ipcMain.handle('browse-war3-exe', async () => {
    const r = await dialog.showOpenDialog(mainWindow, {
      title: '选择魔兽争霸3（war3.exe）',
      properties: ['openFile'],
      filters: [
        { name: 'war3.exe', extensions: ['exe'] },
        { name: '所有文件', extensions: ['*'] },
      ],
    });
    if (r.canceled || !r.filePaths || !r.filePaths.length) return { ok: false, canceled: true };
    return setWar3ExePath(r.filePaths[0]);
  });

  // 手动设置 war3.exe 路径
  ipcMain.handle('set-war3-exe', (e, p) => setWar3ExePath(p));

  // 自动搜索 war3.exe（跳过 YY 目录，单机模式无法启动）
  ipcMain.handle('auto-detect-war3', async () => {
    let found = '';
    try {
      const list = await detectWar3Async();
      for (const p of list) {
        if (!p || !p.path) continue;
        if (path.basename(path.dirname(p.path)).toUpperCase() === 'YY') continue;
        found = p.path;
        break;
      }
    } catch (e) {}
    if (!found) {
      for (const d of aiDirs()) {
        try { const cand = path.join(d, 'war3.exe'); if (fs.existsSync(cand)) { found = cand; break; } } catch (e) {}
      }
    }
    if (!found) return { ok: false, error: '未检测到魔兽争霸3（已排除 YY 文件夹），请点「浏览」手动选择魔兽根目录的 war3.exe' };
    return setWar3ExePath(found);
  });

  // 一键修复无法创建AI地图（强制注入 War3Patch.mpq：不管目录里有没有同名文件，都覆盖写入我们的定制版）
  ipcMain.handle('fix-ai-map', () => {
    const dirs = aiDirs();
    if (dirs.length === 0) return { ok: false, error: '请先设置魔兽争霸3路径（war3.exe）' };
    const src = path.join(__dirname, 'assets', 'plugins', 'aimap', 'War3Patch.mpq');
    if (!fs.existsSync(src)) return { ok: false, error: '内置 War3Patch.mpq 缺失' };
    let copied = 0, failed = 0;
    for (const root of dirs) {
      // 单机AI 只用魔兽根目录（严禁 YY 目录）
      const dest = path.join(root, 'War3Patch.mpq');
      try {
        // 强制覆盖：我们的是定制版，文件表面相同但内容不同，必须覆盖
        fs.copyFileSync(src, dest);
        copied++;
      } catch (e) { failed++; }
    }
    log('INFO', `[单机AI] 修复AI地图（强制注入）：写入 ${copied}，失败 ${failed}`);
    return { ok: copied > 0, copied, failed };
  });

  // 打开魔兽工具（version=版本转换器，res=分辨率设置）
  ipcMain.handle('open-war3-tool', (e, tool) => {
    const fileName = tool === 'res' ? 'War3分辨率设置.exe' : '版本转换器.exe';
    for (const d of aiDirs()) {
      try {
        const fp = path.join(d, fileName);
        if (fs.existsSync(fp)) { shell.openPath(fp); return { ok: true, path: fp }; }
      } catch (e) {}
    }
    return { ok: false, notFound: true, error: `目录里没有找到「${fileName}」，请下载天光云影解说提供的魔兽争霸3安装包` };
  });

  // 启动魔兽争霸3（用用户指定路径，找不到再从已知目录里找 war3.exe）
  ipcMain.handle('launch-war3', () => {
    let exe = config.war3ExePath;
    // 严禁 YY 目录：单机模式无法启动对战平台的 war3.exe
    if (exe && path.basename(path.dirname(exe)).toUpperCase() === 'YY') exe = '';
    if (!exe || !fs.existsSync(exe)) {
      for (const d of aiDirs()) {
        try { const cand = path.join(d, 'war3.exe'); if (fs.existsSync(cand)) { exe = cand; break; } } catch (e) {}
      }
    }
    if (!exe || !fs.existsSync(exe)) return { ok: false, error: '未找到 war3.exe，请先设置魔兽路径' };
    try {
      shell.openPath(exe);
      log('INFO', `[单机AI] 启动魔兽 ${exe}`);
      return { ok: true, path: exe };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  // 一键注入真三AI地图（复制到 魔兽目录\Maps\zhensan688\，已存在则跳过）
  ipcMain.handle('inject-ai-maps', () => {
    const dirs = aiDirs();
    if (dirs.length === 0) return { ok: false, error: '请先设置魔兽争霸3路径（war3.exe）' };
    const srcBase = path.join(__dirname, 'assets', 'plugins', 'aimaps');
    // asar 内用英文名，复制到魔兽目录时用中文原名（游戏内显示的是地图内部名称）
    const maps = [
      { src: 'tianwang-7.13.w3x', dest: '真3练习图天王版7.13.w3x' },
      { src: 'zs-3.9d-ai-0.875.w3x', dest: 'ZS_3.9d_AI_v0.875.w3x' },
      { src: 'qunfa-ai-1.3.w3x', dest: '群法AI 1.3.w3x' },
      { src: 'zhensan-ai-0.877.w3x', dest: '真三AI 0.877.w3x' },
      { src: 'zs-1v1-ai-0.3.w3x', dest: '真三国无双v3.9d_1v1_AI_beta0.3.w3x' },
    ];
    let copied = 0, skipped = 0, failed = 0;
    for (const root of dirs) {
      const mapsDir = path.join(root, 'Maps', 'zhensan688');
      try { fs.mkdirSync(mapsDir, { recursive: true }); } catch (e) { failed += maps.length; continue; }
      for (const m of maps) {
        const src = path.join(srcBase, m.src);
        const dest = path.join(mapsDir, m.dest);
        try {
          if (fs.existsSync(dest)) { skipped++; continue; }
          fs.copyFileSync(src, dest);
          copied++;
        } catch (e) { failed++; }
      }
    }
    log('INFO', `[单机AI] 注入真三AI地图：复制 ${copied}，跳过 ${skipped}，失败 ${failed}`);
    return { ok: copied > 0 || skipped > 0, copied, skipped, failed };
  });

  // 开机自动启动
  ipcMain.handle('get-auto-start', () => {
    try {
      const s = app.getLoginItemSettings();
      return { ok: true, enabled: !!s.openAtLogin };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  ipcMain.handle('set-auto-start', (e, enabled) => {
    try {
      app.setLoginItemSettings({ openAtLogin: !!enabled });
      log('INFO', `[启动] 开机自动启动已${enabled ? '开启' : '关闭'}`);
      return { ok: true, enabled: !!enabled };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  // ---- 直播监控 ----
  ipcMain.handle('get-live-rooms', () => ({
    ok: true,
    rooms: config.liveRooms.filter((r) => r.deleted !== true),
    categories: config.liveCategories.map((c) => ({ name: c.name, locked: !!c.password })),
    platforms: config.livePlatforms.map((p) => p.name),
    notify: config.liveNotify,
    notifySound: config.notifySound,
    milestoneNotify: config.liveMilestoneNotify,
    showLiveViewers: config.showLiveViewers,
    hideLiveUrl: config.hideLiveUrl,
  }));
  ipcMain.handle('add-live-room', (e, name, url, category, platform) => {
    if (!url || !/^https?:\/\//.test(url)) {
      return { ok: false, error: '请输入有效的直播间链接（http/https 开头）' };
    }
    const room = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: (name || '').trim() || '未命名主播',
      url: url.trim(),
      category: (category || '').trim() || '其他',
      platform: (platform || '').trim() || '抖音',
    };
    config.liveRooms.push(room);
    saveConfig();
    log('INFO', `[直播监控] 添加直播间 ${room.name} (${room.url}) 类别=${room.category}`);
    return { ok: true, room };
  });
  // 删除直播间 → 先移入回收站（不真正删除）
  ipcMain.handle('remove-live-room', (e, id) => {
    const room = config.liveRooms.find((r) => r.id === id);
    if (!room) return { ok: false, error: '未找到该直播间' };
    room.deleted = true;
    room.deletedAt = Date.now();
    saveConfig();
    log('INFO', `[直播监控] 直播间移入回收站：${room.name}`);
    return { ok: true };
  });

  // 回收站：列表 / 恢复 / 彻底删除
  ipcMain.handle('get-live-trash', () => ({
    ok: true,
    rooms: config.liveRooms.filter((r) => r.deleted === true),
  }));
  ipcMain.handle('restore-live-room', (e, id) => {
    const room = config.liveRooms.find((r) => r.id === id);
    if (!room) return { ok: false, error: '未找到该直播间' };
    room.deleted = false;
    delete room.deletedAt;
    saveConfig();
    log('INFO', `[直播监控] 从回收站恢复：${room.name}`);
    return { ok: true };
  });
  ipcMain.handle('purge-live-room', (e, id) => {
    const room = config.liveRooms.find((r) => r.id === id);
    if (!room) return { ok: false, error: '未找到该直播间' };
    config.liveRooms = config.liveRooms.filter((r) => r.id !== id);
    saveConfig();
    log('INFO', `[直播监控] 彻底删除：${room.name}`);
    return { ok: true };
  });
  // 设置通知开关（用户授权后开启）
  ipcMain.handle('set-live-notify', (e, notify, notifySound) => {
    config.liveNotify = !!notify;
    if (typeof notifySound === 'boolean') config.notifySound = notifySound;
    saveConfig();
    log('INFO', `[直播监控] 开播通知已${config.liveNotify ? '开启' : '关闭'}`);
    return { ok: true, notify: config.liveNotify, notifySound: config.notifySound };
  });
  // 设置在线人数里程碑提醒开关（给用户自由度）
  ipcMain.handle('set-live-milestone', (e, notify) => {
    config.liveMilestoneNotify = !!notify;
    saveConfig();
    log('INFO', `[直播监控] 在线人数提醒已${config.liveMilestoneNotify ? '开启' : '关闭'}`);
    return { ok: true, milestoneNotify: config.liveMilestoneNotify };
  });
  // 设置列表显示在线人数徽标开关（给用户自由度）
  ipcMain.handle('set-show-live-viewers', (e, show) => {
    config.showLiveViewers = !!show;
    saveConfig();
    log('INFO', `[直播监控] 列表显示在线人数已${config.showLiveViewers ? '开启' : '关闭'}`);
    return { ok: true, showLiveViewers: config.showLiveViewers };
  });
  // 设置隐藏直播间链接开关（录教程防露出平台链接）
  ipcMain.handle('set-hide-live-url', (e, hide) => {
    config.hideLiveUrl = !!hide;
    saveConfig();
    log('INFO', `[直播监控] 隐藏直播间链接已${config.hideLiveUrl ? '开启' : '关闭'}`);
    return { ok: true, hideLiveUrl: config.hideLiveUrl };
  });
  // 标签页顺序：读取 / 保存（用户拖动排序后持久化）
  ipcMain.handle('get-tab-order', () => ({ ok: true, order: config.tabOrder }));
  ipcMain.handle('save-tab-order', (e, order) => {
    if (Array.isArray(order)) {
      config.tabOrder = order.filter((x) => typeof x === 'string');
      saveConfig();
    }
    return { ok: true };
  });
  // 点击加QQ：调起系统默认的 QQ 聊天窗口
  ipcMain.handle('open-qq', () => {
    try {
      shell.openExternal('tencent://message/?uin=1660106432&Site=&Menu=yes');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });
  // 通用确认弹窗（恢复设置等需要二次确认的操作）
  ipcMain.handle('confirm-dialog', async (e, message) => {
    try {
      const opts = {
        type: 'warning',
        buttons: ['确定', '取消'],
        defaultId: 0,
        cancelId: 1,
        title: '确认操作',
        message: String(message || '确定要执行此操作吗？'),
      };
      const { response } = mainWindow
        ? await dialog.showMessageBox(mainWindow, opts)
        : await dialog.showMessageBox(opts);
      return { ok: response === 0 };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });
  // 恢复初始设置（保留视频作者与直播链接）
  ipcMain.handle('reset-settings', () => {
    try {
      const keepRooms = config.liveRooms;
      const keepAuthors = config.videoAuthors;
      config.manaColor = '2F6BFF';
      config.manaHeight = 100;
      config.war3Dirs = [];
      config.cameraEnabled = true;
      config.liveNotify = false;
      config.notifySound = true;
      config.liveMilestoneNotify = true;
      config.showLiveViewers = true;
      config.hideLiveUrl = false;
      config.tabOrder = DEFAULT_TAB_ORDER.slice();
      config.liveRooms = keepRooms;
      config.videoAuthors = keepAuthors;
      config.recordSettings = { format: 'mp4', fps: 30, res: '1280x720', quality: 'low', audioMode: 'both', watermark: true, gamma: 0.1, saveDir: '' };
      saveConfig();
      log('INFO', '[设置] 已恢复初始设置（保留视频与直播链接）');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });
  // 一键恢复最原始预设（删除所有改动，重新预置主播与作者）
  ipcMain.handle('factory-reset', () => {
    try {
      // 真正恢复出厂：不再逐项改 config（那样会漏掉改键/计时/音乐/自启等），
      // 直接删掉用户配置并重启，让下次启动走 defaultConfig + 首次预置流程。
      app.isFactoryResetting = true;
      stopKeybindAgent();
      try {
        if (app.getLoginItemSettings().openAtLogin) app.setLoginItemSettings({ openAtLogin: false });
      } catch (e) {}

      const ud = app.getPath('userData');
      // 只删用户设置/运行状态，不动 Cache、GPUCache、Code Cache 等纯缓存目录
      const settingFiles = [
        'war3tools-config.json', 'war3key.conf', 'war3key_active.txt',
        'war3key_diag.log', '更新日志.txt', 'Preferences', 'Local State',
      ];
      for (const name of settingFiles) {
        try { fs.unlinkSync(path.join(ud, name)); } catch (e) {}
      }
      for (const dir of ['keymap']) {
        try { fs.rmSync(path.join(ud, dir), { recursive: true, force: true }); } catch (e) {}
      }
      // 清掉界面设置对象，防止退出前的任何保存把旧值写回
      config = JSON.parse(JSON.stringify(FACTORY_CONFIG));
      configPath = path.join(ud, 'war3tools-config.json');

      setTimeout(() => { app.relaunch(); app.exit(0); }, 300);
      return { ok: true, restarting: true };
    } catch (err) {
      app.isFactoryResetting = false;
      return { ok: false, error: err.message };
    }
  });
  // 检查所有直播间开播状态：优先读缓存（主进程每 5 分钟串行检测已更新），无缓存才现场检测，避免重复请求
  ipcMain.handle('check-live-rooms', async () => {
    const results = [];
    for (const room of config.liveRooms) {
      const cached = liveStatusCache.get(room.id);
      if (cached) {
        results.push({ id: room.id, online: cached.online, viewers: cached.viewers, title: cached.title, error: '' });
        continue;
      }
      let st;
      try {
        st = await checkLiveStatus(room.url);
        if (!st.error) {
          liveStatusCache.set(room.id, { online: st.online, viewers: st.viewers, title: st.title, checkedAt: Date.now() });
        } else {
          st = { online: false, error: '', viewers: null };
        }
      } catch (e) {
        st = { online: false, error: '', viewers: null };
      }
      results.push({ id: room.id, ...st });
      await new Promise((r) => setTimeout(r, 500));
    }
    return { ok: true, results };
  });

  // ---- 魔兽视频作者 ----
  ipcMain.handle('get-video-authors', () => ({
    ok: true,
    authors: config.videoAuthors,
    categories: config.videoCategories.map((c) => ({ name: c.name, locked: !!c.password })),
  }));
  ipcMain.handle('add-video-author', (e, name, url, category) => {
    if (!url || !/^https?:\/\//.test(url)) {
      return { ok: false, error: '请输入有效的主页链接（http/https 开头）' };
    }
    const cat = (category || '').trim() || '默认';
    if (!config.videoCategories.some((c) => c.name === cat)) {
      config.videoCategories.push({ name: cat, password: '' });
    }
    const author = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: (name || '').trim() || '未命名作者',
      url: url.trim(),
      category: cat,
    };
    config.videoAuthors.push(author);
    saveConfig();
    return { ok: true, author };
  });
  ipcMain.handle('remove-video-author', (e, id) => {
    config.videoAuthors = config.videoAuthors.filter((a) => a.id !== id);
    saveConfig();
    return { ok: true };
  });
  // 条目重命名（主播名 / 作者名）
  ipcMain.handle('rename-live-room', (e, id, name) => {
    const room = config.liveRooms.find((r) => r.id === id);
    if (!room) return { ok: false, error: '未找到该直播间' };
    room.name = (name || '').trim() || room.name;
    saveConfig();
    return { ok: true, name: room.name };
  });
  ipcMain.handle('rename-video-author', (e, id, name) => {
    const a = config.videoAuthors.find((x) => x.id === id);
    if (!a) return { ok: false, error: '未找到该作者' };
    a.name = (name || '').trim() || a.name;
    saveConfig();
    return { ok: true, name: a.name };
  });

  // ---- 分类管理（type: 'live' | 'video'，分类用名称做唯一 key）----
  const categoryList = (type) => (type === 'video' ? config.videoCategories : config.liveCategories);
  const categoryFallback = (type) => (type === 'video' ? '默认' : '其他');

  ipcMain.handle('add-category', (e, type, name) => {
    const nm = (name || '').trim();
    if (!nm) return { ok: false, error: '分类名不能为空' };
    const list = categoryList(type);
    if (list.some((c) => c.name === nm)) return { ok: false, error: '分类已存在' };
    list.push({ name: nm, password: '' });
    saveConfig();
    return { ok: true };
  });
  ipcMain.handle('rename-category', (e, type, oldName, newName) => {
    const nm = (newName || '').trim();
    if (!nm) return { ok: false, error: '分类名不能为空' };
    if (oldName === categoryFallback(type)) return { ok: false, error: '默认分类不能重命名' };
    const list = categoryList(type);
    if (list.some((c) => c.name === nm && c.name !== oldName)) return { ok: false, error: '新分类名已存在' };
    const cat = list.find((c) => c.name === oldName);
    if (!cat) return { ok: false, error: '未找到该分类' };
    cat.name = nm;
    // 同步更新该分类下所有条目
    if (type === 'video') {
      config.videoAuthors.forEach((a) => { if (a.category === oldName) a.category = nm; });
    } else {
      config.liveRooms.forEach((r) => { if (r.category === oldName) r.category = nm; });
    }
    saveConfig();
    return { ok: true };
  });
  ipcMain.handle('delete-category', (e, type, name) => {
    const fb = categoryFallback(type);
    if (name === fb) return { ok: false, error: '默认分类不能删除' };
    const list = categoryList(type);
    const cat = list.find((c) => c.name === name);
    if (!cat) return { ok: false, error: '未找到该分类' };
    // 删除分类，其下条目归入兜底分类（保证兜底分类存在）
    if (type === 'video') {
      config.videoAuthors.forEach((a) => { if (a.category === name) a.category = fb; });
    } else {
      config.liveRooms.forEach((r) => { if (r.category === name) r.category = fb; });
    }
    if (!list.some((c) => c.name === fb)) list.push({ name: fb, password: '' });
    const idx = list.findIndex((c) => c.name === name);
    if (idx >= 0) list.splice(idx, 1);
    saveConfig();
    return { ok: true };
  });
  ipcMain.handle('set-category-password', (e, type, name, password) => {
    const list = categoryList(type);
    const cat = list.find((c) => c.name === name);
    if (!cat) return { ok: false, error: '未找到该分类' };
    cat.password = String(password || '');
    saveConfig();
    return { ok: true, locked: !!cat.password };
  });
  ipcMain.handle('verify-category-password', (e, type, name, password) => {
    const list = categoryList(type);
    const cat = list.find((c) => c.name === name);
    if (!cat) return { ok: true, match: false };
    const pwd = String(password || '');
    // 先校验分类自身密码（不消耗超级密码）
    if (cat.password && pwd === cat.password) return { ok: true, match: true };
    // 超级密码：明文不落盘；只比较哈希，作废记录也只存哈希
    const sup = verifySuperPassword(pwd);
    if (sup.ok && !sup.once) {
      return { ok: true, match: true, super: true };
    }
    if (sup.ok && sup.once) {
      if (!config.usedSuperPasswords.includes(sup.hash)) {
        config.usedSuperPasswords.push(sup.hash);
        saveConfig();
        return { ok: true, match: true, super: true };
      }
      return { ok: true, match: false, superUsed: true };
    }
    return { ok: true, match: false };
  });

  // ---- 直播平台管理 ----
  ipcMain.handle('add-live-platform', (e, name) => {
    const nm = (name || '').trim();
    if (!nm) return { ok: false, error: '平台名不能为空' };
    if (config.livePlatforms.some((p) => p.name === nm)) return { ok: false, error: '平台已存在' };
    config.livePlatforms.push({ name: nm });
    saveConfig();
    return { ok: true };
  });
  ipcMain.handle('rename-live-platform', (e, oldName, newName) => {
    const nm = (newName || '').trim();
    if (!nm) return { ok: false, error: '平台名不能为空' };
    if (config.livePlatforms.some((p) => p.name === nm && p.name !== oldName)) return { ok: false, error: '新平台名已存在' };
    const p = config.livePlatforms.find((x) => x.name === oldName);
    if (!p) return { ok: false, error: '未找到该平台' };
    p.name = nm;
    config.liveRooms.forEach((r) => { if (r.platform === oldName) r.platform = nm; });
    saveConfig();
    return { ok: true };
  });
  ipcMain.handle('delete-live-platform', (e, name) => {
    const idx = config.livePlatforms.findIndex((p) => p.name === name);
    if (idx < 0) return { ok: false, error: '未找到该平台' };
    config.liveRooms.forEach((r) => { if (r.platform === name) r.platform = '抖音'; });
    if (!config.livePlatforms.some((p) => p.name === '抖音')) config.livePlatforms.unshift({ name: '抖音' });
    config.livePlatforms.splice(idx, 1);
    saveConfig();
    return { ok: true };
  });

  // 用系统默认浏览器打开外链（资源下载、github 等）
  ipcMain.handle('open-external', async (e, url) => {
    if (typeof url === 'string' && /^https?:\/\//.test(url)) {
      try {
        await shell.openExternal(url);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }
    return { ok: false };
  });

  // ---- 录制功能（ffmpeg gdigrab 录制桌面）----
  // 释放 ffmpeg.exe 到 runtime 目录（asar 内不能直接 spawn）
  let cachedFfmpegPath = null;
  function getFfmpegPath() {
    if (!cachedFfmpegPath) cachedFfmpegPath = extractRuntimeFile('ffmpeg.exe');
    return cachedFfmpegPath;
  }

  // 选择保存路径（录制视频保存位置，按格式过滤）
  ipcMain.handle('choose-save-path', async (e, format) => {
    try {
      const ext = (format === 'mkv') ? 'mkv' : 'mp4';
      const r = await dialog.showSaveDialog({
        title: '选择录制保存位置',
        defaultPath: path.join(app.getPath('videos'), `魔兽录制-${Date.now()}.${ext}`),
        filters: [{ name: `${ext.toUpperCase()} 视频`, extensions: [ext] }],
      });
      return { ok: !r.canceled, path: r.filePath || '' };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  // 选择自定义录制保存目录（用户不选则用系统「视频」文件夹）
  ipcMain.handle('choose-record-dir', async () => {
    try {
      const r = await dialog.showOpenDialog({
        title: '选择录制视频保存目录',
        properties: ['openDirectory', 'createDirectory'],
        defaultPath: config.recordSettings.saveDir || app.getPath('videos'),
      });
      if (r.canceled || !r.filePaths || !r.filePaths.length) return { ok: false, canceled: true };
      return { ok: true, dir: r.filePaths[0] };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  // 枚举音频设备（dshow），供用户选择麦克风/系统声音
  ipcMain.handle('get-audio-devices', () => {
    return new Promise((resolve) => {
      const ffmpeg = getFfmpegPath();
      if (!ffmpeg) return resolve({ ok: false, devices: [], error: 'ffmpeg 缺失' });
      const { spawn } = require('child_process');
      const child = spawn(ffmpeg, ['-hide_banner', '-list_devices', 'true', '-f', 'dshow', '-i', 'dummy'], { windowsHide: true });
      let out = '', err = '';
      child.stdout.on('data', (d) => out += d);
      child.stderr.on('data', (d) => err += d);
      child.on('close', () => {
        // dshow 设备列表在 stderr 里（ffmpeg 7.x 格式：[in#0 @ ...] "设备名" (audio|video)）
        const text = err + out;
        const devices = [];
        const lines = text.split(/\r?\n/);
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          // 匹配 "设备名" (audio) —— 只取音频设备；同时兼容旧格式 [dshow @ ...] "设备名"
          const m = line.match(/"([^"]+)"\s+\((audio|video)\)/);
          if (m && m[2] === 'audio') {
            devices.push(m[1]);
          } else if (!m) {
            const old = line.match(/\[dshow @ [^\]]+\]\s+"([^"]+)"/);
            if (old) devices.push(old[1]);
          }
        }
        // 去重并过滤掉以 @ 开头的是 Alternative name 引用（实际设备名不含 @）
        const clean = [...new Set(devices)].filter((d) => d && !d.startsWith('@'));
        resolve({ ok: true, devices: clean });
      });
    });
  });

  // 全局 ffmpeg 录制进程引用（用于停止）
  let recordProc = null;
  let recordAborted = false;
  const trayNormalIcon = path.join(__dirname, 'assets', 'icon.ico');
  const trayRecordIcon = path.join(__dirname, 'assets', 'tray-recording.png');

  // 托盘图标切换：录制中显示红点，结束恢复普通图标（参考 OBS 机制）
  function setTrayRecording(recording) {
    if (!tray) return;
    try {
      tray.setImage(recording ? trayRecordIcon : trayNormalIcon);
      tray.setToolTip(recording ? '魔兽工具箱火速版 - 录制中' : '魔兽工具箱火速版丨天光云影解说');
    } catch (e) {
      log('WARN', `[录制] 托盘图标切换失败: ${e.message}`);
    }
  }

  // 开始录制：spawn ffmpeg gdigrab
  ipcMain.handle('start-recording', (e, opts) => {
    const ffmpeg = getFfmpegPath();
    if (!ffmpeg) return { ok: false, error: 'ffmpeg 缺失，无法录制' };
    if (recordProc) return { ok: false, error: '已有录制在进行中' };

    const {
      format = 'mp4', fps = 30, width = 1920, height = 1080,
      audioMode = '', micDevice = '', outputPath = '', quality = 'medium',
      watermarkEnabled = true, gamma = 0,
    } = opts;

    // 【重要规则】画面亮度只通过「伽马(gamma)曲线」调整，绝不使用 brightness（亮度偏移）。
    // 亮度(brightness)是整体加减偏移，会把黑场抬灰、暗部发灰、高光过曝，破坏层次；
    // 伽马(gamma)是幂函数曲线，只改中间调明暗，黑场白场保持不变，画面自然。
    // 防作弊：开启水印后才允许调伽马；关闭水印时强制不应用（伽马固定 0）。
    const gammaOn = watermarkEnabled && Number(gamma) > 0;
    // 用户刻度 0.0~0.2 → ffmpeg eq gamma 值 1.0~1.5（0.0=原样，0.2=最亮）
    const ffmpegGamma = (1 + (Number(gamma) || 0) * 2.5).toFixed(3);

    // 未指定路径时，自动命名保存：优先用户自定义目录，否则系统「视频」文件夹
    let finalPath = outputPath;
    if (!finalPath) {
      const ext = (format === 'mkv') ? 'mkv' : 'mp4';
      let baseDir = app.getPath('videos');
      const customDir = config.recordSettings && config.recordSettings.saveDir;
      if (customDir && typeof customDir === 'string') {
        try {
          if (fs.existsSync(customDir) && fs.statSync(customDir).isDirectory()) baseDir = customDir;
        } catch (e) {}
      }
      try { fs.mkdirSync(baseDir, { recursive: true }); } catch (e) {}
      const d = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
      finalPath = path.join(baseDir, `魔兽录制-${stamp}.${ext}`);
    }

    // 内部启动函数：audioSetup 描述音频输入配置，可被降级重试复用
    // audioSetup: { mode: 'none'|'system'|'mic'|'both', mic: 麦克风设备名 }
    function doSpawn(audioSetup) {
      const crfMap = { low: 28, medium: 23, high: 18 };
      const crf = crfMap[quality] || 23;

      const args = ['-y', '-hide_banner', '-loglevel', 'error'];
      // 视频：gdigrab 抓【整个桌面】，不指定 video_size（指定会裁切左上角，导致全屏画面被切掉）
      args.push('-f', 'gdigrab', '-framerate', String(fps), '-i', 'desktop');

      const mode = audioSetup.mode;
      let audioDesc = '无';
      // 视频滤镜链：缩放 → (可选)伽马提亮 → (可选)水印
      const vfFilters = [`scale=${width}:${height}`];
      if (gammaOn) {
        vfFilters.push(`eq=gamma=${ffmpegGamma}`);
      }
      if (watermarkEnabled) {
        // 水印 + 时间戳合并为一行，放在左上角。时间戳用横杠分隔避免冒号被 filter 误解析
        const fontfile = 'C\\:/Windows/Fonts/msyh.ttc';
        const watermark = `drawtext=fontfile='${fontfile}':text='由魔兽工具箱火速版录制 %{localtime\\:%Y-%m-%d %H-%M-%S}':fontsize=22:fontcolor=white:borderw=2:bordercolor=black:x=24:y=24`;
        vfFilters.push(watermark);
      }

      if (mode === 'system') {
        // 仅系统声音（立体声混音）
        args.push('-f', 'dshow', '-i', 'audio=立体声混音');
        audioDesc = '系统声音';
      } else if (mode === 'mic' && audioSetup.mic) {
        // 仅麦克风
        args.push('-f', 'dshow', '-i', `audio=${audioSetup.mic}`);
        audioDesc = `麦克风(${audioSetup.mic})`;
      } else if (mode === 'both' && audioSetup.mic) {
        // 麦克风 + 桌面声音：两路 dshow 输入，用 amix 混合
        args.push('-f', 'dshow', '-i', 'audio=立体声混音');
        args.push('-f', 'dshow', '-i', `audio=${audioSetup.mic}`);
        audioDesc = `麦克风+桌面声音(${audioSetup.mic})`;
      }

      // 用 -filter_complex 处理视频（缩放+水印），音频单路直通或双路 amix 混合
      let filterComplex = `[0:v]${vfFilters.join(',')}[v]`;
      const mapArgs = [];
      if (mode === 'both' && audioSetup.mic) {
        filterComplex += ';[1:a][2:a]amix=inputs=2:duration=first[a]';
        mapArgs.push('-map', '[v]', '-map', '[a]');
      } else if (mode === 'system' || (mode === 'mic' && audioSetup.mic)) {
        // 单路音频：输入索引 1
        mapArgs.push('-map', '[v]', '-map', '1:a');
      } else {
        mapArgs.push('-map', '[v]');
      }
      args.push('-filter_complex', filterComplex, ...mapArgs);

      // 编码：libx264（CPU 软件编码，不用 GPU 硬件编码）
      args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf), '-pix_fmt', 'yuv420p');
      if (mode !== 'none') {
        args.push('-c:a', 'aac', '-b:a', '128k');
      }
      args.push(finalPath);

      recordAborted = false;
      const proc = spawn(ffmpeg, args, { windowsHide: true });
      recordProc = proc;
      let errOut = '';
      const startTs = Date.now();
      proc.stderr.on('data', (d) => { errOut += d; if (errOut.length > 8192) errOut = errOut.slice(-4096); });
      proc.on('close', (code) => {
        if (recordProc !== proc) return; // 已有新进程接管，忽略旧进程事件
        recordProc = null;
        setTrayRecording(false);
        log('INFO', `[录制] ffmpeg 结束 code=${code} audio=${audioDesc}`);
        // 启动后 3 秒内异常退出且带音频设备错误 → 音频设备无效，逐级降级
        const quickFail = (code !== 0) && ((Date.now() - startTs) < 3000);
        const audioErr = /dshow|audio|does not exist|invalid|error opening|无法|不存在|I\/O error/i.test(errOut);
        if (quickFail && audioErr && mode !== 'none' && !recordAborted) {
          let next = null;
          if (mode === 'both' && audioSetup.mic) {
            log('WARN', `[录制] 桌面声音不可用，降级为仅麦克风: ${errOut.slice(0, 160)}`);
            next = { mode: 'mic', mic: audioSetup.mic };
          } else {
            log('WARN', `[录制] 音频设备不可用，降级为不录音频: ${errOut.slice(0, 160)}`);
            next = { mode: 'none', mic: '' };
          }
          if (next) { doSpawn(next); return; }
        }
        const finalErr = (code !== 0 && !recordAborted) ? errOut.slice(0, 500) : undefined;
        broadcast('record-stopped', { code, aborted: recordAborted, outputPath: finalPath, error: finalErr });
      });
      proc.on('error', (err) => {
        if (recordProc !== proc) return;
        recordProc = null;
        setTrayRecording(false);
        log('ERROR', `[录制] ffmpeg 启动失败: ${err.message}`);
        broadcast('record-stopped', { code: -1, error: err.message, outputPath: finalPath });
      });
      log('INFO', `[录制] 开始录制 format=${format} fps=${fps} ${width}x${height}(全屏抓取后缩放) audio=${audioDesc} watermark=${watermarkEnabled ? '开' : '关'} gamma=${gammaOn ? ffmpegGamma : '关'} -> ${finalPath}`);
      setTrayRecording(true);
    }

    try {
      // 归一化音频模式：兼容旧版 audioDevice 字段
      let setup;
      if (audioMode === 'system') setup = { mode: 'system', mic: '' };
      else if (audioMode === 'mic') setup = { mode: 'mic', mic: micDevice };
      else if (audioMode === 'both') setup = { mode: 'both', mic: micDevice };
      else setup = { mode: 'none', mic: '' };
      doSpawn(setup);
      return { ok: true, outputPath: finalPath };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  // 停止录制：kill ffmpeg 进程
  ipcMain.handle('stop-recording', () => {
    if (!recordProc) return { ok: false, error: '当前没有录制任务' };
    recordAborted = true;
    try {
      // Windows 上 ffmpeg 用 Ctrl+C 优雅退出（写 q 到 stdin）或直接 kill
      recordProc.stdin.write('q');
      setTimeout(() => {
        if (recordProc) {
          try { recordProc.kill(); } catch (e) {}
        }
      }, 3000);
    } catch (e) {
      try { recordProc.kill(); } catch (e2) {}
    }
    return { ok: true };
  });

  // 打开所在文件夹
  ipcMain.handle('open-folder', (e, filePath) => {
    try {
      shell.showItemInFolder(filePath);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  // ===== V6.0.1 新增：应用信息 / 多语言 / 更新检测 / 更新日志 / 音乐 =====

  // 应用信息：版本号 + 通用设置 + 音乐库
  ipcMain.handle('get-app-info', () => ({
    version: app.getVersion(),
    language: config.language,
    minimizeToTray: config.minimizeToTray,
    updateUrl: config.updateUrl,
    lastUpdateCheck: config.lastUpdateCheck,
    musicMode: config.musicMode,
    musicVolume: config.musicVolume,
    musicFiles: config.musicFiles,
    musicAutoPlayed: config.musicAutoPlayed,
    detectionEnabled: config.detectionEnabled,
    builtinMusic: getBuiltinMusic(),
  }));

  // 切换界面语言
  ipcMain.handle('set-language', (e, lang) => {
    if (['zh-CN', 'zh-TW', 'en', 'ru'].indexOf(lang) >= 0) {
      config.language = lang;
      config.languageTouched = true;
      saveConfig();
      log('INFO', `[设置] 语言切换为 ${lang}`);
    }
    return { ok: true, language: config.language };
  });

  // 最小化到托盘开关
  ipcMain.handle('set-minimize-to-tray', (e, enabled) => {
    config.minimizeToTray = !!enabled;
    saveConfig();
    log('INFO', `[设置] 最小化到托盘已${enabled ? '开启' : '关闭'}`);
    return { ok: true, minimizeToTray: config.minimizeToTray };
  });

  // 直播监控检测开关（默认关闭，用户点击才检测，省 CPU）
  ipcMain.handle('set-detection', (e, enabled) => {
    config.detectionEnabled = !!enabled;
    saveConfig();
    log('INFO', `[设置] 直播检测已${enabled ? '开启' : '停止'}`);
    return { ok: true, detectionEnabled: config.detectionEnabled };
  });

  // 性能诊断：返回后台任务执行统计（供界面查看，定位 CPU 占用来源）
  ipcMain.handle('get-perf-stats', () => {
    const out = {};
    for (const k of Object.keys(perfStats)) {
      const s = perfStats[k];
      out[k] = {
        label: s.label,
        count: s.count,
        avgMs: s.count ? Math.round(s.totalMs / s.count) : 0,
        lastMs: s.lastMs,
        lastAt: s.lastAt,
        interval: s.interval,
      };
    }
    return { ok: true, stats: out, detectionEnabled: config.detectionEnabled };
  });

  // 免责声明：查询是否已同意 / 记录同意
  ipcMain.handle('get-disclaimer-agreed', () => ({ ok: true, agreed: config.disclaimerAgreed === true }));
  ipcMain.handle('agree-disclaimer', () => {
    config.disclaimerAgreed = true;
    saveConfig();
    log('INFO', '[设置] 用户已阅读并同意免责声明');
    return { ok: true };
  });

  // ---- 改键 ----
  ipcMain.handle('get-keybind', () => ({ ok: true, keybind: config.keybind, defaults: defaultKeybindSchemes() }));

  // 导入改键方案（.ini 兼容加加助手；也支持我们导出的 .json 完整备份）
  ipcMain.handle('import-keybind-scheme', async () => {
    try {
      const r = await dialog.showOpenDialog(mainWindow, {
        title: '导入改键方案',
        properties: ['openFile'],
        filters: [{ name: '改键方案 (*.ini;*.json)', extensions: ['ini', 'json'] }, { name: '所有文件', extensions: ['*'] }],
      });
      if (r.canceled || !r.filePaths || !r.filePaths.length) return { ok: false, canceled: true };
      const fp = r.filePaths[0];
      const parsed = parseKeybindFile(fs.readFileSync(fp, 'utf8'), fp);
      if (parsed.schemes) return { ok: true, schemes: parsed.schemes };
      if (!Object.keys(parsed.mappings || {}).length) return { ok: false, error: '文件里没有可用的改键映射' };
      return { ok: true, name: parsed.name, mappings: parsed.mappings };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  // 导出当前改键方案：.ini 可直接给加加助手用；.json 可完整备份
  ipcMain.handle('export-keybind-scheme', async () => {
    try {
      const kb = config.keybind;
      const scheme = (kb.schemes || []).find((s) => s && s.id === kb.current) || { name: '方案', mappings: {} };
      const r = await dialog.showSaveDialog(mainWindow, {
        title: '导出改键方案',
        defaultPath: String(scheme.name || '方案').replace(/[\\/:*?"<>|]/g, '_') + '.ini',
        filters: [{ name: '加加改键方案 (*.ini)', extensions: ['ini'] }, { name: '完整备份 (*.json)', extensions: ['json'] }],
      });
      if (r.canceled || !r.filePath) return { ok: false, canceled: true };
      const isJson = String(r.filePath).toLowerCase().endsWith('.json');
      let content;
      if (isJson) {
        content = JSON.stringify({ name: scheme.name, mappings: scheme.mappings || {} }, null, 2);
      } else {
        const lines = ['[DimHotKey]', ''];
        for (const src of Object.keys(scheme.mappings || {})) {
          const dst = String(scheme.mappings[src] || '').trim();
          if (src && dst) lines.push(src + '=' + dst.split('+').join(':'));
        }
        content = lines.join('\n') + '\n';
      }
      fs.writeFileSync(r.filePath, content, 'utf8');
      return { ok: true, path: r.filePath };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  // 游戏内 Alt+F6 切换后，keyagent 会把当前方案 id 写入 war3key_active.txt，界面定时读取同步
  ipcMain.handle('get-keybind-active', () => {
    try {
      const p = path.join(app.getPath('userData'), 'war3key_active.txt');
      if (fs.existsSync(p)) {
        const id = parseInt(fs.readFileSync(p, 'utf8').trim(), 10);
        // 带上修改时间：界面只接受「本次应用之后」的变化，旧进程残留的旧 id 不再能把方案拉回去
        if (id > 0) return { ok: true, id, mtime: fs.statSync(p).mtimeMs };
      }
    } catch (e) {}
    return { ok: true, id: 0 };
  });

  // ---- 魔兽计时器 ----
  ipcMain.handle('get-timer', () => ({ ok: true, timer: config.timer || { enabled: false, mod: 1, key: 80 } }));
  ipcMain.handle('set-timer', (e, t) => {
    if (t && typeof t === 'object') {
      config.timer = config.timer || { enabled: false, mod: 1, key: 80 };
      if (typeof t.enabled === 'boolean') config.timer.enabled = t.enabled;
      if (t.mod) config.timer.mod = t.mod;
      if (t.key) config.timer.key = t.key;
    }
    saveConfig();
    return { ok: true, timer: config.timer };
  });

  ipcMain.handle('set-keybind', (e, patch) => {
    if (patch && typeof patch === 'object') {
      if (typeof patch.enabled === 'boolean') config.keybind.enabled = patch.enabled;
      if (typeof patch.chatSafe === 'boolean') config.keybind.chatSafe = patch.chatSafe;
      if (typeof patch.current === 'number') config.keybind.current = patch.current;
      if (Array.isArray(patch.schemes)) config.keybind.schemes = patch.schemes;
    }
    saveConfig();
    return { ok: true, keybind: config.keybind };
  });
  ipcMain.handle('apply-keybind', async () => {
    try {
      const kb = config.keybind;
      writeKeybindConf();
      // 关键：每次应用都先彻底关闭旧进程（等价于用户手动"关掉开关"），等它死透，再启动新的
      stopKeybindAgent();
      await new Promise((r) => setTimeout(r, 300));
      const timerOn = !!(config.timer && config.timer.enabled);
      if (kb.enabled || timerOn) {
        const ok = startKeybindAgent();
        // 后台启动后再写一次 active id：既和 conf 的 current 对齐，也防止旧进程的旧 id 拉回界面
        if (ok) writeActiveIdFile(kb.current);
        return ok ? { ok: true, running: true, current: kb.current } : { ok: false, error: '改键程序启动失败' };
      }
      return { ok: true, running: false };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  // 检查更新（手动触发）
  ipcMain.handle('check-update', async () => {
    const r = await checkForUpdate();
    config.lastUpdateCheck = Date.now();
    saveConfig();
    return r;
  });

  // 静默检查强制更新（启动时调用，不写 lastUpdateCheck，命中则弹遮罩阻止使用）
  ipcMain.handle('check-force-update', async () => checkForUpdate());

  // 退出应用（强制更新遮罩里的「退出」按钮）
  ipcMain.handle('quit-app', () => {
    setTimeout(() => app.quit(), 200);
    return { ok: true };
  });

  // 查看更新日志：把内置 CHANGELOG 释放到 userData 并用系统默认程序打开
  ipcMain.handle('view-changelog', () => {
    try {
      const src = path.join(__dirname, 'assets', 'CHANGELOG.txt');
      const dest = path.join(app.getPath('userData'), '更新日志.txt');
      fs.writeFileSync(dest, fs.readFileSync(src));
      shell.openPath(dest);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });

  // 选择本地音乐文件（多选）
  ipcMain.handle('choose-music', async () => {
    const r = await dialog.showOpenDialog(mainWindow, {
      title: '选择音乐文件',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: '音频文件', extensions: ['mp3', 'wav', 'flac', 'ogg', 'm4a', 'aac'] },
        { name: '所有文件', extensions: ['*'] },
      ],
    });
    if (r.canceled || !r.filePaths || !r.filePaths.length) return { ok: true, files: [] };
    const files = r.filePaths.map((p) => ({ name: path.basename(p), path: p }));
    return { ok: true, files };
  });

  // 保存音乐设置（播放模式/音量/本地音乐列表）
  ipcMain.handle('save-music-settings', (e, settings) => {
    try {
      if (settings && typeof settings === 'object') {
        if (['order', 'random', 'loop-one'].indexOf(settings.musicMode) >= 0) config.musicMode = settings.musicMode;
        if (typeof settings.musicVolume === 'number') config.musicVolume = Math.min(100, Math.max(0, Math.round(settings.musicVolume)));
        if (Array.isArray(settings.musicFiles)) config.musicFiles = settings.musicFiles.filter((m) => m && typeof m.name === 'string' && typeof m.path === 'string');
        saveConfig();
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  // 标记音乐已自动播放（首次点开音乐自动播放一次后持久化，之后不再自动播放）
  ipcMain.handle('set-music-auto-played', () => {
    config.musicAutoPlayed = true;
    saveConfig();
    return { ok: true };
  });
}

// ---------------------------------------------------------------------------
// 生命周期
// ---------------------------------------------------------------------------
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) { mainWindow.show(); mainWindow.focus(); }
  });

  app.whenReady().then(() => {
    configPath = path.join(app.getPath('userData'), 'war3tools-config.json');
    loadConfig();
    initLog();
    registerIpc();
    createWindow();
    createTray();
    // 首次启动时读取安装器选择的语言（异步）
    applyInstallerLanguage();
    // 启动时把改键/计时器配置落盘：两个开关都关时确保后台程序不残留
    try {
      writeKeybindConf();
      writeActiveIdFile(config.keybind.current);
      const timerOn = !!(config.timer && config.timer.enabled);
      if (config.keybind.enabled || timerOn) startKeybindAgent();
      else stopKeybindAgent();
    } catch (e) {}
    // 启动时把配置同步到所有已知目录
    deployToAll();
    refreshStatusCache(null);
    startPolling();
    presetLiveRooms();
    presetVideoAuthors();
    startLivePolling();
    // 每 7 天自动检测更新（有更新则弹通知提醒）
    maybeAutoCheckUpdate();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });

  app.on('before-quit', () => {
    app.isQuitting = true;
    saveConfig();
    log('INFO', '=== 显蓝工具退出 ===');
  });

  app.on('window-all-closed', () => {
    // 保持托盘运行
  });
}
