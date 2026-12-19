const { DEFAULT_HOTKEYS } = require('./hotkeys');
const { defaultKeybindGroups } = require('./keybind-schemes');

// 标签页默认顺序
const DEFAULT_TAB_ORDER = ['mana', 'keybind', 'record', 'livemonitor', 'ai', 'mhcd', 'camera', 'skillcd', 'anticrash', 'resources', 'videolist', 'music'];

// 主进程配置默认值（唯一来源，避免对象字面量里重复声明字段）
function createDefaultConfig() {
  return {
    manaColor: '2F6BFF',   // 蓝条颜色 RRGGBB，默认浅蓝
    manaHeight: 100,       // 蓝条高度（血条高度的百分比，20..300）
    manaEnabled: true,     // 显蓝总开关
    manaConflictAutoClose: false, // 显蓝冲突检测（默认关闭：只检测并弹窗提醒；开启后自动关闭其他显蓝工具）
    hpEnabled: true,       // 显血总开关
    war3Dirs: [],          // 所有见过的魔兽目录（支持多版本/多安装）
    war3ExePath: '',       // 用户指定的 war3.exe 路径（单机AI用）
    detectionEnabled: false, // 直播监控检测开关（默认关闭：启动后不检测任何直播，用户点击才检测，省 CPU）
    disclaimerAgreed: false, // 是否已阅读并同意免责声明
    keybind: {
      enabled: false,
      chatSafe: true,
      current: 1,
      schemes: null,
      groups: defaultKeybindGroups(),
      activeGroupId: 1,
      switchMod: DEFAULT_HOTKEYS.switchScheme.mod,
      switchKey: DEFAULT_HOTKEYS.switchScheme.key,
    },
    timer: { enabled: false, mod: DEFAULT_HOTKEYS.timer.mod, key: DEFAULT_HOTKEYS.timer.key },
    musicHotkey: { mod: DEFAULT_HOTKEYS.music.mod, key: DEFAULT_HOTKEYS.music.key },
    cameraEnabled: true,   // 拉视野开关（默认开启，需在魔兽启动前设置）
    hasLaunched: false,    // 是否已启动过（首次启动时全屏显示，避免信息被错过）
    liveRooms: [],         // 直播监控房间列表 [{ id, name, url, category, platform }]
    liveCategories: [],    // 直播监控分类列表 [{ name, password }]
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
    livePresetDone: false, // 是否已预置真三主播列表
    videoPresetDone: false, // 是否已预置视频作者列表
    recordSettings: {
      format: 'mp4', fps: 30, res: '960x540', quality: 'low',
      audioMode: 'both', watermark: true, gamma: 0.1,
      saveDir: '',  // 自定义保存目录，空=系统「视频」文件夹
    },
    recordResMigrated540: false, // 一次性迁移标记：旧默认 720P 统一迁到 540P
    skillcdEnabled: false,  // 技能CD 开关（仅在工具箱运行时部署，退出即擦除，防脱离软件使用）
    language: 'zh-CN',       // 界面语言 zh-CN | zh-TW | en | ru
    languageTouched: false,  // 用户是否在软件内手动切换过语言
    minimizeToTray: true,    // 最小化到托盘
    lastUpdateCheck: 0,      // 上次检查更新时间戳（0=从未检查）
    updateUrl: '',           // 更新检测地址（空=不检测）
    musicFiles: [],          // 本地音乐列表 [{ name, path }]
    musicMode: 'order',      // 播放模式 order | random | loop-one
    musicVolume: 80,         // 音量 0-100
    musicAutoPlayed: false,  // 是否已自动播放过（首次点开音乐才自动播放一次）
    configMigratedV602: false, // 6.0.2 一次性迁移标记
    keybindSchemesMigrated60: false, // 改键方案扩充到 60 套的一次性迁移标记
  };
}

module.exports = { DEFAULT_TAB_ORDER, createDefaultConfig };