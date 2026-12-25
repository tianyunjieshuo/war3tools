// 外观皮肤 / 荣耀称号 / 商城奖牌 / 投稿奖励 配置（主进程、渲染进程、构建脚本与单元测试共用）
// 定价基准：每日功勋获取上限 180，按 1 个月 = 30 天 = 5400 功勋值计算：
//   普通级 >= 5400（1 个月）｜史诗级 >= 32400（6 个月）｜传说级 >= 64800（1 年）｜至尊级 = 194400（3 年）

const MERIT_MONTH_1 = 180 * 30; // 5400
const DAYS = { month: 30, halfYear: 180, year: 365, threeYears: 1095 };

const THEME_MODES = [
  { id: 'light', name: '浅色', icon: '☀️' },
  { id: 'dark', name: '深色', icon: '🌙' },
  { id: 'system', name: '跟随系统', icon: '🖥️' },
];

const SKIN_TIERS = {
  common: { name: '普通级', color: '#9fb4c7', order: 1 },
  epic: { name: '史诗级', color: '#b07cff', order: 2 },
  legendary: { name: '传说级', color: '#ffb347', order: 3 },
  supreme: { name: '至尊级', color: '#ff5d4a', order: 4 },
};

// 10 款主题系列外观（classic 为默认外观，其余 9 款可在兑换中心用功勋值兑换）
// 四时系列（春/夏/秋/冬）→ 三国无双系列（卧龙/武圣/子龙/魔神）→ 国风典藏 → 星汉神话 → 至尊限定
const SKINS = [
  {
    id: 'classic', name: '经典·石墨鎏金', series: '经典系列', glyph: '典', emblem: '🌙', tier: 'common', price: 0, free: true,
    desc: '默认标准外观：石墨炭黑配鎏金橙，干净耐看、文字清晰',
    colors: ['#1f2024', '#8a4a12', '#ffe3b8'], accent: '#ff9a3d',
  },
  {
    id: 'iron', name: '夏·赤焰流萤', series: '四时系列', glyph: '夏', emblem: '🔥', tier: 'common', price: 5400,
    desc: '赤焰焚天，流萤绕刃，盛夏热浪席卷战场',
    colors: ['#241006', '#c94812', '#ffe38f'], accent: '#ff9d3c',
  },
  {
    id: 'forest', name: '秋·枫华绝代', series: '四时系列', glyph: '秋', emblem: '🍁', tier: 'common', price: 6000,
    desc: '漫天枫火染金甲，一叶知秋镇山河',
    colors: ['#211107', '#a63e12', '#ffd36b'], accent: '#ffae45',
  },
  {
    id: 'frost', name: '冬·霜雪王座', series: '四时系列', glyph: '冬', emblem: '❄️', tier: 'common', price: 7200,
    desc: '千里冰封，雪落王座，凛冬之威震慑四方',
    colors: ['#081826', '#2b74b0', '#d9f4ff'], accent: '#7bd8ff',
  },
  {
    id: 'arcane', name: '三国无双·卧龙观星', series: '三国无双系列', glyph: '谋', emblem: '☯️', tier: 'epic', price: 32400,
    desc: '羽扇纶巾夜观星象，东风一起火烧连营',
    colors: ['#071b1e', '#1c6770', '#ffe9a8'], accent: '#63e6d2',
  },
  {
    id: 'sunwell', name: '三国无双·武圣青龙', series: '三国无双系列', glyph: '武', emblem: '⚔️', tier: 'epic', price: 36000,
    desc: '青龙偃月过关斩将，武圣之名威震华夏',
    colors: ['#07190f', '#1e7040', '#ffe08a'], accent: '#ffcf5c',
  },
  {
    id: 'dragon', name: '三国无双·常山子龙', series: '三国无双系列', glyph: '龙', emblem: '🗡️', tier: 'epic', price: 42000,
    desc: '银枪白马七进七出，一身是胆照汗青',
    colors: ['#0a1322', '#2f5c9e', '#eaf4ff'], accent: '#7fb8ff',
  },
  {
    id: 'sky', name: '国风·锦绣山河', series: '国风典藏系列', glyph: '锦', emblem: '🏮', tier: 'legendary', price: 64800,
    desc: '锦绣山河青金交织，解说专属典藏外观',
    colors: ['#061b26', '#1a7696', '#ffe29a'], accent: '#ffc857',
  },
  {
    id: 'void', name: '星汉·九天龙吟', series: '星汉神话系列', glyph: '星', emblem: '🌌', tier: 'legendary', price: 78000,
    desc: '星河倒悬龙吟九霄，紫电星辉加身',
    colors: ['#0a0924', '#3c2ca0', '#c9d8ff'], accent: '#9aaeff',
  },
  {
    id: 'supreme', name: '三国无双·魔神吕布', series: '至尊限定系列', glyph: '魔', emblem: '👑', tier: 'supreme', price: 194400,
    desc: '黑金魔甲赤焰吞天，至尊限定·魔神降世',
    colors: ['#100805', '#7e1c0a', '#ffd36b'], accent: '#ff9b2f',
  },
];

// 4 个专属称号（商城兑换，可在功勋殿堂佩戴）
const TITLES = [
  { id: 'title_novice', name: '初露锋芒', tier: '普通', price: 3600, icon: '⚔️', desc: '专属称号：初露锋芒' },
  { id: 'title_hero', name: '名动一方', tier: '精良', price: 9000, icon: '🛡️', desc: '专属称号：名动一方' },
  { id: 'title_vip', name: '荣耀贵宾', tier: '稀有', price: 36000, icon: '👑', desc: '专属称号：荣耀贵宾' },
  { id: 'title_legend', name: '无双传说', tier: '传说', price: 88000, icon: '🔥', desc: '专属称号：无双传说' },
];

// 4 枚荣耀奖牌（商城兑换，与年限成就勋章、任务勋章共同展示在勋章墙）
const SHOP_MEDALS = [
  { id: 'shop_wolf', name: '荣耀战徽', tier: '青铜', price: 8000, image: 'assets/medals/medal-shop-1.png', desc: '兑换中心荣耀奖牌：咆哮狼头盾徽' },
  { id: 'shop_griffin', name: '白银狮心', tier: '白银', price: 24000, image: 'assets/medals/medal-shop-2.png', desc: '兑换中心荣耀奖牌：银蓝狮鹫徽章' },
  { id: 'shop_gold', name: '黄金王座', tier: '黄金', price: 60000, image: 'assets/medals/medal-shop-3.png', desc: '兑换中心荣耀奖牌：太阳王冠金徽' },
  { id: 'shop_supreme', name: '至尊王冠', tier: '至尊', price: 150000, image: 'assets/medals/medal-shop-4.png', desc: '兑换中心荣耀奖牌：混沌魔龙至尊徽' },
];

// 赞助获得功勋值预设（联系微信 zhensan688 获取对应功勋码）
const SPONSOR_TIERS = [
  { id: 'sponsor_100', amount: 100, name: '初露锋芒', icon: '⚔️', note: '赞助可获得 100 功勋值' },
  { id: 'sponsor_300', amount: 300, name: '小试牛刀', icon: '🏅', note: '赞助可获得 300 功勋值' },
  { id: 'sponsor_666', amount: 666, name: '慷慨解囊', icon: '🛡️', note: '赞助可获得 666 功勋值' },
  { id: 'sponsor_6666', amount: 6666, name: '鼎力支持', icon: '👑', note: '赞助可获得 6666 功勋值' },
  { id: 'sponsor_66666', amount: 66666, name: '荣耀金主', icon: '🔥', note: '赞助可获得 66666 功勋值' },
  { id: 'sponsor_666666', amount: 666666, name: '至尊金主', icon: '💎', note: '赞助可获得 666666 功勋值' },
];

// 精彩镜头投稿奖励：分类仅用于登记，采纳后统一发放 300 功勋值（不再包含“深度解析”）
const CONTRIBUTION_UNIFIED_AMOUNT = 300;
const CONTRIBUTION_TIERS = [
  { id: 'funny', name: '搞笑镜头', amount: CONTRIBUTION_UNIFIED_AMOUNT, icon: '🤣' },
  { id: 'highlight', name: '高光时刻', amount: CONTRIBUTION_UNIFIED_AMOUNT, icon: '⚡' },
  { id: 'pro', name: '神级操作', amount: CONTRIBUTION_UNIFIED_AMOUNT, icon: '🎯' },
  { id: 'other', name: '其他精彩', amount: CONTRIBUTION_UNIFIED_AMOUNT, icon: '🎬' },
];

const SKIN_MAP = new Map(SKINS.map((x) => [x.id, x]));
const TITLE_MAP = new Map(TITLES.map((x) => [x.id, x]));
const SHOP_MEDAL_MAP = new Map(SHOP_MEDALS.map((x) => [x.id, x]));

function findSkin(id) { return SKIN_MAP.get(id) || null; }
function findTitle(id) { return TITLE_MAP.get(id) || null; }
function findShopMedal(id) { return SHOP_MEDAL_MAP.get(id) || null; }
function findShopItem(id) {
  const s = findSkin(id); if (s && !s.free) return { kind: 'skin', item: s };
  const t = findTitle(id); if (t) return { kind: 'title', item: t };
  const m = findShopMedal(id); if (m) return { kind: 'medal', item: m };
  return null;
}
function skinTierName(tierKey) { return (SKIN_TIERS[tierKey] && SKIN_TIERS[tierKey].name) || ''; }
function findContribution(idOrName) {
  const q = String(idOrName || '').trim();
  return CONTRIBUTION_TIERS.find((c) => c.id === q || c.name === q) || null;
}
function findSponsorTier(amount) {
  const n = Number(amount);
  return SPONSOR_TIERS.find((t) => t.amount === n) || null;
}

module.exports = {
  MERIT_MONTH_1, DAYS, THEME_MODES, SKIN_TIERS, SKINS, TITLES, SHOP_MEDALS, SPONSOR_TIERS,
  CONTRIBUTION_UNIFIED_AMOUNT, CONTRIBUTION_TIERS,
  findSkin, findTitle, findShopMedal, findShopItem, skinTierName, findContribution, findSponsorTier,
};