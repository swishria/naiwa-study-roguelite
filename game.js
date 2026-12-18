const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
// 排行榜暂时隐藏：等待国内可访问的提交通道确定后再改为 true
const ENABLE_LEADERBOARD = false;

// 版本与更新公告
const APP_VERSION = '2026.12.18';
const CHANGELOG = [
  {
    version: '2026.12.18', date: '2026-12-18', title: '构筑变成圆形技能栏',
    items: [
      '本局构筑从文字列表升级为发光圆形技能栏，一眼看清已获得的能力',
      '技能球按套装颜色发光，叠层显示 ×N，点开可看详细说明',
      '新增「构筑共鸣」能量条，集齐 3 个激活套装即可充满',
      '套装进度做成彩色徽章，3 件激活 ✓、5 件质变 ★'
    ]
  },
  {
    version: '2026.12.17', date: '2026-12-17', title: '底部导航栏，功能一键直达',
    items: [
      '新增常驻底部导航栏：大厅、收集、专注、宠物、成长，点一下就切换',
      '中间的「专注」按钮可快速开始新远征，或继续进行中的远征',
      '专注流程中自动收起导航栏，不打扰你的番茄钟',
      '沿用原有治愈配色与图标风格，界面更清爽好找'
    ]
  },
  {
    version: '2026.12.13', date: '2026-12-13', title: '更公平，也更自律的一次更新',
    items: [
      '伤害由真实专注分钟数决定：专注 1 分钟才有 1 点基础伤害，快速结束再也刷不出高分',
      '完成一个完整「专注 + 休息」周期，下一轮专注伤害 ×2',
      '离开页面或切到后台会自动暂停计时，后台时间不再计入专注',
      '专注与休息改为自动开始，不用再点「开始」按钮确认',
      '新增每日签到，连续 3 / 7 / 30 天有额外灵感',
      '新增更新公告，随时回看每次改动'
    ]
  }
];

// 每日签到：基础灵感 + 连续签到额外奖励
const CHECKIN_BASE = 8;
function checkinBonus(streak) {
  if (streak >= 30) return 30;
  if (streak >= 7) return 12;
  if (streak >= 3) return 5;
  return 0;
}

const enemies = [
  { name: '走神小鬼', icon: '◉', hp: 30, intent: '“就看一眼手机……”' },
  { name: '短视频魅影', icon: '◈', hp: 48, intent: '无限下滑，正在偷走你的时间。' },
  { name: '困倦史莱姆', icon: '≋', hp: 62, intent: '空气变软了，眼皮开始打架。' },
  { name: '完美主义小鬼', icon: '◇', hp: 75, intent: '“做不到最好，就别开始了。”' },
  { name: '焦虑合唱团', icon: '♫', hp: 88, intent: '好多声音同时说：你来不及了。' }
];
const bosses = [
  { name: '拖延领主', icon: '♛', hp: 110, intent: 'BOSS · “明天再做，也许更合适？”' },
  { name: '完美主义巨像', icon: '⬟', hp: 135, intent: 'BOSS · 它把每一个小缺点无限放大。' },
  { name: '信息黑洞', icon: '◉', hp: 160, intent: 'BOSS · 所有热点都想把你吸进去。' }
];
const rewards = [
  { id: 'flow', icon: '≈', name: '心流余波', desc: '下一次攻击伤害 +35%。', rare: '普通', max: 4, tags: ['延时收益'] },
  { id: 'pomodoro', icon: '◴', name: '番茄超载', desc: '伤害倍率 +25%，立刻恢复 8 点斗志。', rare: '普通', max: 5, tags: ['伤害', '恢复'] },
  { id: 'clarity', icon: '✧', name: '澄明一刻', desc: '每次攻击有 20% 概率造成双倍暴击。', rare: '稀有', max: 3, tags: ['暴击'] },
  { id: 'shield', icon: '⬡', name: '自律护盾', desc: '每回合受到的反噬伤害 -5。', rare: '普通', max: 4, tags: ['防御'] },
  { id: 'snowball', icon: '❉', name: '复利效应', desc: '每深入一层，伤害倍率 +6%。', rare: '稀有', max: 4, tags: ['成长'] },
  { id: 'secondwind', icon: '↻', name: '再来五分钟', desc: '斗志低于 40% 时，攻击伤害 +60%。', rare: '史诗', max: 1, tags: ['绝地反击'] },
  { id: 'deepwork', icon: '◆', name: '深度工作', desc: '首领战造成的伤害 +50%。', rare: '史诗', max: 2, tags: ['首领'] },
  { id: 'curiosity', icon: '?', name: '好奇心', desc: '每次击败怪物额外获得 3 点灵感。', rare: '稀有', max: 3, tags: ['经济'] },
  { id: 'momentum', icon: '»', name: '连击放大器', desc: '每层连击的伤害加成额外 +5%。', rare: '稀有', max: 3, tags: ['连击'] },
  { id: 'firststrike', icon: '➤', name: '先声夺人', desc: '每只怪物的第一击伤害 +50%。', rare: '普通', max: 3, tags: ['爆发'] },
  { id: 'focusmaster', icon: '◎', name: '专注大师', desc: '伤害倍率 +20%，让每次专注更锋利。', rare: '普通', max: 5, tags: ['稳定伤害'] },
  { id: 'ironwill', icon: '♜', name: '钢铁意志', desc: '斗志上限 +20，并立刻恢复 20 点。', rare: '稀有', max: 3, tags: ['生存', '成长'] },
  { id: 'lucky', icon: '☘', name: '蛙来运转', desc: '每次攻击有 15% 概率造成三倍伤害。', rare: '史诗', max: 1, tags: ['幸运'] },
  { id: 'nightowl', icon: '☾', name: '深夜 buff', desc: '21:00–05:00 之间，攻击伤害 +20%。', rare: '稀有', max: 2, tags: ['时段'] },
  { id: 'scholarship', icon: '✦', name: '小目标奖学金', desc: '每击败第 3、6、9…层的怪物，额外获得 12 灵感。', rare: '稀有', max: 2, tags: ['经济', '里程碑'] }
];
const rewardSets = {
  flow: 'flow', snowball: 'flow', nightowl: 'flow',
  pomodoro: 'focus', deepwork: 'focus', focusmaster: 'focus',
  clarity: 'crit', firststrike: 'crit', lucky: 'crit',
  shield: 'guard', secondwind: 'guard', ironwill: 'guard',
  curiosity: 'economy', scholarship: 'economy',
  momentum: 'combo'
};
const setDefs = {
  flow: { name: '心流', color: '#75d7b4', desc: '3件：伤害 +8% · 5件：伤害 +15%' },
  focus: { name: '专注', color: '#f3d84b', desc: '3件：伤害倍率 +20% · 5件：伤害倍率 +40%' },
  crit: { name: '锋芒', color: '#ed705c', desc: '3件：暴击率 +10% · 5件：暴击变为 2.5 倍' },
  guard: { name: '自律', color: '#8bc34a', desc: '3件：反噬 -3 · 5件：休息多恢复 5 斗志' },
  economy: { name: '灵感', color: '#c69cff', desc: '3件：胜利灵感 +3 · 5件：胜利灵感 +8' },
  combo: { name: '连击', color: '#e5b85c', desc: '3件：连击伤害额外 +5%' }
};
const routeTemplates = [
  { id: 'normal', icon: '◉', name: '普通遭遇', desc: '稳定推进，击败后获得常规奖励。', hp: 1, dust: 0, tags: ['稳定', '常规奖励'] },
  { id: 'elite', icon: '◆', name: '精英挑战', desc: '敌人生命 +35%，但奖励必出史诗或以上。', hp: 1.35, dust: 8, elite: true, tags: ['高风险', '必出史诗'] },
  { id: 'supply', icon: '✚', name: '补给站', desc: '先恢复 25 点斗志，敌人生命 -10%。', hp: .9, dust: 0, heal: 25, tags: ['恢复 25', '敌人变弱'] },
  { id: 'event', icon: '?', name: '未知事件', desc: '随机获得一个祝福或代价，赌一把今晚的运气。', hp: 1, dust: 0, event: true, tags: ['随机', '可能赚'] },
  { id: 'treasure', icon: '✦', name: '灵感宝箱', desc: '立即获得 12 灵感，敌人生命 +10%。', hp: 1.1, dust: 12, tags: ['+12 灵感', '敌人变强'] }
];
const bossRoutes = [
  { id: 'boss', icon: '♛', name: '正面决战', desc: '标准首领战，击败后获得最丰厚的灵感。', hp: 1, dust: 0, tags: ['标准', '高奖励'] },
  { id: 'flank', icon: '➤', name: '绕后突袭', desc: '首领生命 -15%，但灵感奖励减少 4 点。', hp: .85, dust: -4, tags: ['首领变弱', '奖励减少'] },
  { id: 'laststand', icon: '◆', name: '背水一战', desc: '首领生命 +25%，额外获得 15 灵感。', hp: 1.25, dust: 15, tags: ['高风险', '+15 灵感'] }
];
const eventEffects = [
  { text: '捡到一页旧笔记，获得 15 灵感。', apply: r => { r.route.dust += 15; } },
  { text: '在休息室眯了一会儿，恢复 20 斗志。', apply: r => { r.hp = Math.min(r.maxHp, r.hp + 20); } },
  { text: '找到一条捷径，本层敌人生命 -15%。', apply: r => { r.route.hp *= .85; } },
  { text: '灵感爆发，本层首击额外 +30%。', apply: r => { r.route.firstHit = .3; } },
  { text: '走错了一段路，斗志 -10，但获得 25 灵感。', apply: r => { r.hp = Math.max(1, r.hp - 10); r.route.dust += 25; } }
];
const upgradeDefs = {
  hp: { name: '基础斗志', icon: '♥', max: 10, base: 50, step: 5, cost: level => 20 + level * 15, desc: '每级让开局斗志 +5。' },
  atk: { name: '基础攻击', icon: '➤', max: 10, base: 30, step: 3, cost: level => 20 + level * 15, desc: '每级让基础攻击 +3。' },
  hpMult: { name: '斗志倍率', icon: '⬡', max: 10, base: 1, step: .05, cost: level => 25 + level * 20, desc: '每级让最终斗志 +5%。' },
  atkMult: { name: '攻击倍率', icon: '✦', max: 10, base: 1, step: .05, cost: level => 25 + level * 20, desc: '每级让最终攻击 +5%。' }
};
const SLOT_UNLOCK_COSTS = [0, 60, 150];
const MAX_STAR = 3;
const PITY_LIMIT = 80;
const DRAW_COSTS = { 1: 15, 10: 135 };
const PET_DRAW_COSTS = { 1: 20, 5: 90 };
const PET_PITY_SR = 10;
const PET_PITY_SSR = 50;
const PET_RARITY_ORDER = ['N', 'R', 'SR', 'SSR'];
const LB_REPO = 'swishria/naiwa-study-roguelite';
const LB_API = `https://api.github.com/repos/${LB_REPO}/issues?state=open&per_page=100&sort=created&direction=desc`;
const LB_TITLE_PREFIX = '[奶蛙榜单]';
const LB_CACHE_KEY = 'naiwaLeaderboardCache';
const LB_TTL = 10 * 60 * 1000;
// 免登录共享榜单：读取走 JsonStorage 公共接口（公开可读），
// 写入走 Cloudflare Worker（密钥只存在服务端，前端不持有）
const JS_USER = '92424be8-599d-4631-b085-ccfde54485ca';
const JS_ITEM = '2a792df2-c552-4b8c-a07d-74cb1edea952';
const JS_GET = `https://api.jsonstorage.net/v1/json/${JS_USER}/${JS_ITEM}`;
const LB_WORKER = 'https://naiwa-leaderboard.swishria.workers.dev';
const LB_WORKER_SUBMIT = `${LB_WORKER}/submit`;
const LB_MAX_ENTRIES = 100;
const LB_COOLDOWN_KEY = 'naiwaLbLastSubmit';
const LB_COOLDOWN_MS = 60 * 1000;
const COLLECTION_BASE_BUFF = {
  N: { hp: 3, atk: .01 },
  R: { hp: 4, atk: .02 },
  SR: { hp: 6, atk: .03 },
  SSR: { hp: 8, atk: .05 }
};
const COLLECTION_TAG_BUFF = {
  '美食': { hp: 2, atk: 0 }, '学习': { hp: 0, atk: .01 }, '日常': { hp: 1, atk: 0 },
  '睡眠': { hp: 2, atk: 0 }, '奇幻': { hp: 0, atk: .01 }, '节日': { hp: 0, atk: .01 },
  '传说': { hp: 0, atk: .02 }
};
const dailyQuestDefs = [
  { key: 'round', title: '完成 1 次专注', target: 1, reward: 5, metric: 'rounds', unit: '次' },
  { key: 'wins', title: '击败 3 只拖延怪', target: 3, reward: 10, metric: 'wins', unit: '只' },
  { key: 'minutes', title: '累计专注 25 分钟', target: 25, reward: 15, metric: 'minutes', unit: '分钟' }
];
const badgeDefs = [
  { id: 'first', icon: '✦', name: '第一步', desc: '完成首次专注', test: s => (s.totalFocus || 0) >= 1 },
  { id: 'focus25', icon: '◴', name: '番茄新手', desc: '累计专注 25 分钟', test: s => (s.totalFocus || 0) >= 25 },
  { id: 'focus100', icon: '◆', name: '心流学者', desc: '累计专注 100 分钟', test: s => (s.totalFocus || 0) >= 100 },
  { id: 'focus300', icon: '♛', name: '深夜哲学家', desc: '累计专注 300 分钟', test: s => (s.totalFocus || 0) >= 300 },
  { id: 'floor5', icon: '⬟', name: '屠龙预备', desc: '击败第 5 层首领', test: s => (s.best || 0) >= 5 },
  { id: 'floor10', icon: '◇', name: '拖延终结者', desc: '抵达第 10 层', test: s => (s.best || 0) >= 10 },
  { id: 'streak3', icon: '≋', name: '三日不断', desc: '连续学习 3 天', test: s => (s.streak || 0) >= 3 },
  { id: 'streak7', icon: '❉', name: '一周心流', desc: '连续学习 7 天', test: s => (s.streak || 0) >= 7 },
  { id: 'kills25', icon: '➤', name: '专注猎人', desc: '累计击败 25 只拖延怪', test: s => (s.totalWins || 0) >= 25 }
];

function localDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function freshDaily() {
  return { date: localDate(), rounds: 0, wins: 0, minutes: 0, claimed: [] };
}
function loadSave() {
  let data = {};
  try { data = JSON.parse(localStorage.getItem('studyRogueSave') || '{}') || {}; } catch (_) {}
  data.dust = Number(data.dust) || 0;
  data.best = Number(data.best) || 0;
  data.streak = Number(data.streak) || 0;
  data.totalFocus = Number(data.totalFocus) || 0;
  data.totalBreak = Number(data.totalBreak) || 0;
  data.totalWins = Number(data.totalWins) || 0;
  data.badges = Array.isArray(data.badges) ? data.badges : [];
  data.reflections = Array.isArray(data.reflections) ? data.reflections : [];
  data.upgrades = data.upgrades && typeof data.upgrades === 'object' ? data.upgrades : {};
  Object.keys(upgradeDefs).forEach(key => { data.upgrades[key] = Math.max(0, Math.min(upgradeDefs[key].max, Number(data.upgrades[key]) || 0)); });
  data.collectionSlots = data.collectionSlots && typeof data.collectionSlots === 'object' ? data.collectionSlots : {};
  data.collectionSlots.unlocked = Array.isArray(data.collectionSlots.unlocked) ? data.collectionSlots.unlocked.slice(0, 3) : [true, false, false];
  while (data.collectionSlots.unlocked.length < 3) data.collectionSlots.unlocked.push(false);
  data.collectionSlots.unlocked[0] = true;
  data.collectionSlots.equipped = Array.isArray(data.collectionSlots.equipped) ? data.collectionSlots.equipped.slice(0, 3) : [null, null, null];
  while (data.collectionSlots.equipped.length < 3) data.collectionSlots.equipped.push(null);
  data.collection = data.collection && typeof data.collection === 'object' ? data.collection : {};
  data.stars = data.stars && typeof data.stars === 'object' ? data.stars : {};
  Object.keys(data.stars).forEach(no => { data.stars[no] = Math.max(1, Math.min(MAX_STAR, Math.floor(Number(data.stars[no]) || 1))); });
  data.gacha = data.gacha && typeof data.gacha === 'object' ? data.gacha : {};
  data.gacha.sinceSSR = Number(data.gacha.sinceSSR) || 0;
  data.gacha.total = Number(data.gacha.total) || 0;
  data.pets = data.pets && typeof data.pets === 'object' ? data.pets : {};
  data.pets.owned = data.pets.owned && typeof data.pets.owned === 'object' ? data.pets.owned : {};
  Object.keys(data.pets.owned).forEach(no => { data.pets.owned[no] = Math.max(0, Math.min(3, Math.floor(Number(data.pets.owned[no]) || 0))); });
  data.pets.equipped = Number(data.pets.equipped) || null;
  if (data.pets.equipped && !(data.pets.owned[data.pets.equipped] > 0)) data.pets.equipped = null;
  data.pets.rolls = Number(data.pets.rolls) || 0;
  data.pets.sinceSR = Number(data.pets.sinceSR) || 0;
  data.pets.sinceSSR = Number(data.pets.sinceSSR) || 0;
  data.sound = data.sound !== false;
  data.leaderName = String(data.leaderName || '').slice(0, 16);
  data.leaderToken = String(data.leaderToken || '').trim();
  if (!data.daily || data.daily.date !== localDate()) data.daily = freshDaily();
  if (!Array.isArray(data.daily.claimed)) data.daily.claimed = [];
  data.checkin = data.checkin && typeof data.checkin === 'object' ? data.checkin : {};
  data.checkin.last = /^\d{4}-\d{2}-\d{2}$/.test(String(data.checkin.last || '')) ? data.checkin.last : '';
  data.checkin.streak = Math.max(0, Number(data.checkin.streak) || 0);
  data.seenVersion = String(data.seenVersion || '');
  return data;
}
let save = loadSave();
let run = null;
let timerId = null;
let selectedMin = 25;
let selectedMode = 'chill';
let currentScreen = 'home';
let settling = false;
let audioContext = null;
let collectionFilter = 'all';
let timerPaused = false;
let pausedRemaining = 0;
let timerEndAt = 0;
let timerRingTotal = 0;
let reflectionNext = null;
let currentCollectionItem = null;
let lbEntries = [];
let lbSort = 'floor';
let lbLoading = false;
let lastRunStats = null;
const collectionItems = Array.isArray(window.NAIWA_COLLECTION) ? window.NAIWA_COLLECTION : [];
const rarityInfo = window.NAIWA_RARITY || {};
const petItems = Array.isArray(window.NAIWA_PETS) ? window.NAIWA_PETS : [];
const petRarityInfo = window.NAIWA_PET_RARITY || {};
let petFilter = 'all';
let currentPet = null;
let petSpinning = false;
let wheelRotation = 0;
function starCost(item) { return (rarityInfo[item.rarity] || {}).starCost || 2; }
function collectionStar(item) {
  if (!item || !(save.collection[item.no] || 0)) return 0;
  const byCopies = 1 + Math.floor(((save.collection[item.no] || 1) - 1) / starCost(item));
  return Math.max(1, Math.min(MAX_STAR, Math.min(save.stars[item.no] || 1, byCopies)));
}
function starFragments(item) {
  const copies = item ? (save.collection[item.no] || 0) : 0;
  if (!copies) return 0;
  return Math.max(0, copies - 1 - (collectionStar(item) - 1) * starCost(item));
}
function collectionItemBuff(item) {
  if (!item) return { hp: 0, atk: 0 };
  const base = COLLECTION_BASE_BUFF[item.rarity] || { hp: 0, atk: 0 };
  const tag = COLLECTION_TAG_BUFF[item.tag] || { hp: 0, atk: 0 };
  const mult = 1 + (Math.max(1, collectionStar(item)) - 1) * .25;
  return { hp: Math.round((base.hp + tag.hp) * mult * 100) / 100, atk: Math.round((base.atk + tag.atk) * mult * 10000) / 10000 };
}
function starText(item) {
  const star = collectionStar(item);
  return star > 0 ? `${'★'.repeat(star)}${'☆'.repeat(MAX_STAR - star)}` : '';
}
function buffText(buff) {
  const parts = [];
  if (buff.hp) parts.push(`斗志 +${buff.hp}`);
  if (buff.atk) parts.push(`攻击 +${Math.round(buff.atk * 10000) / 100}%`);
  return parts.join(' · ') || '无加成';
}
function getLoadoutBuffs() {
  const total = { hp: 0, atk: 0 };
  save.collectionSlots.equipped.forEach((no, index) => {
    if (!save.collectionSlots.unlocked[index] || !no || !(save.collection[no] || 0)) return;
    const item = collectionItems.find(x => x.no === Number(no));
    const buff = collectionItemBuff(item);
    total.hp += buff.hp;
    total.atk += buff.atk;
  });
  return total;
}
function petStar(item) {
  if (!item || !(save.pets.owned[item.no] || 0)) return 0;
  return Math.max(1, Math.min(MAX_STAR, save.pets.owned[item.no]));
}
function petBuff(item, star = petStar(item)) {
  if (!item || !star) return { hp: 0, atk: 0, dust: 0 };
  const mult = 1 + (star - 1) * .25;
  return {
    hp: Math.round(item.buff.hp * mult * 100) / 100,
    atk: Math.round(item.buff.atk * mult * 10000) / 10000,
    dust: Math.round(item.buff.dust * mult * 10000) / 10000
  };
}
function getPetBuff() {
  const item = petItems.find(x => x.no === save.pets.equipped);
  return petBuff(item);
}
function getPermanentStats() {
  const up = save.upgrades;
  const loadout = getLoadoutBuffs();
  const pet = getPetBuff();
  const baseHp = 50 + (up.hp || 0) * 5 + loadout.hp + pet.hp;
  const baseAtk = 30 + (up.atk || 0) * 3;
  const hpMult = 1 + (up.hpMult || 0) * .05;
  const atkMult = 1 + (up.atkMult || 0) * .05 + loadout.atk + pet.atk;
  return { baseHp, maxHp: Math.round(baseHp * hpMult), baseAtk, attackMult: atkMult, loadout, pet };
}
function renderPetCompanion() {
  const el = $('#petCompanion');
  if (!el) return;
  const item = petItems.find(x => x.no === save.pets.equipped);
  if (!item || !(save.pets.owned[item.no] || 0)) { el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  $('#petCompanionImg').src = `assets/pets/${item.file}`;
  $('#petCompanionImg').alt = item.name;
  $('#petCompanionName').textContent = item.name;
}

function persist() {
  try { localStorage.setItem('studyRogueSave', JSON.stringify(save)); } catch (_) {}
}
const NAV_SCREENS = ['home', 'collection', 'pets', 'upgrade'];
function syncBottomNav(id) {
  const nav = $('#bottomNav');
  if (!nav) return;
  nav.classList.toggle('hidden', !NAV_SCREENS.includes(id));
  const map = { home: 'home', collection: 'collection', pets: 'pets', upgrade: 'upgrade' };
  const active = map[id] || 'focus';
  $$('#bottomNav .tab').forEach(t => t.classList.toggle('active', t.dataset.tab === active));
}
function show(id) {
  currentScreen = id;
  $$('.screen').forEach(x => x.classList.remove('active'));
  $('#' + id).classList.add('active');
  syncBottomNav(id);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toast._id);
  toast._id = setTimeout(() => el.classList.remove('show'), 2200);
}
const mascotFiles = { stand: 'naidan.png', naidan: 'naidan.png', small: 'small.png', happy: 'happy.png', cheer: 'small.png', focus: 'small.png', sad: 'sad.png', wink: 'wink.png', break: 'naidan.png' };
function mascotMarkup(mood = 'happy') {
  const file = mascotFiles[mood] || mascotFiles.happy;
  const label = file === 'naidan.png' ? '奶蛋' : file === 'small.png' ? '小奶蛙' : '奶蛙';
  return `<img class="naiwa-img" src="assets/naiwa/${file}" alt="${label}" draggable="false">`;
}
function setMascots() {
  const moods = { '#brandMascot': 'naidan', '#homeMascot': 'naidan', '#battleMascot': 'small', '#rewardMascot': 'small', '#resultMascot': 'small' };
  Object.entries(moods).forEach(([sel, mood]) => { const el = $(sel); if (el) el.innerHTML = mascotMarkup(mood); });
}
function mascotReact(sel, mood = 'cheer') {
  const el = $(sel);
  if (!el) return;
  el.innerHTML = mascotMarkup(mood);
  el.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-12px) scale(1.08)' }, { transform: 'translateY(0) scale(1)' }], { duration: 480, easing: 'ease-out' });
}
function beep(freq = 540, dur = .1, type = 'sine') {
  if (!save.sound) return;
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    const o = audioContext.createOscillator(), g = audioContext.createGain();
    o.type = type; o.connect(g); g.connect(audioContext.destination);
    o.frequency.setValueAtTime(freq, audioContext.currentTime);
    g.gain.setValueAtTime(.035, audioContext.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + dur);
    o.start(); o.stop(audioContext.currentTime + dur);
  } catch (_) {}
}
function playSound(kind) {
  if (kind === 'victory') { beep(660, .12); setTimeout(() => beep(880, .18), 100); }
  else if (kind === 'reward') beep(520, .08, 'triangle');
  else if (kind === 'hurt') beep(150, .18, 'sawtooth');
  else if (kind === 'pat') { beep(720, .07); setTimeout(() => beep(940, .08), 60); }
  else beep(540, .07);
}
function confetti(count = 28) {
  const box = $('#confetti');
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.style.left = Math.random() * 100 + '%';
    bit.style.animationDelay = Math.random() * .35 + 's';
    bit.style.animationDuration = 1.3 + Math.random() * .9 + 's';
    box.appendChild(bit);
    setTimeout(() => bit.remove(), 2800);
  }
}
function levelFor(minutes) { return Math.floor((Number(minutes) || 0) / 25) + 1; }
function breakSecondsFor(minutes) {
  if (minutes <= 15) return 180;
  if (minutes <= 25) return 300;
  return 600;
}
function isLongBreak() { return run && run.completedFocus > 0 && run.completedFocus % 4 === 0; }
function setCount(key) {
  if (!run) return 0;
  return Object.entries(rewardSets).reduce((total, [id, set]) => total + (set === key ? (run.build[id] || 0) : 0), 0);
}
function hasSet(key, threshold) { return setCount(key) >= threshold; }
function phaseSeconds() {
  if (!run) return 0;
  if (run.phase === 'break') return breakSecondsFor(run.minutes) * (isLongBreak() ? 2 : 1);
  return run.minutes * 60;
}
function hydrateRun(r) {
  r.build = r.build || {};
  r.combo = Number(r.combo) || 0;
  r.maxCombo = Number(r.maxCombo) || 0;
  r.kills = Number(r.kills) || 0;
  r.dust = Number(r.dust) || 0;
  r.focusMinutes = Number(r.focusMinutes) || 0;
  r.baseAttack = Number(r.baseAttack) || 30;
  r.attackMult = Number(r.attackMult) || 1;
  r.breakMinutes = Number(r.breakMinutes) || 0;
  r.completedFocus = Number(r.completedFocus) || 0;
  r.completedBreaks = Number(r.completedBreaks) || 0;
  r.phase = r.phase === 'break' ? 'break' : 'focus';
  r.mode = r.mode || 'chill';
  r.rerollsLeft = r.rerollsLeft === undefined ? 1 : r.rerollsLeft;
  r.opened = !!r.opened;
  r.flow = !!r.flow;
  r.notifiedDaily = r.notifiedDaily || [];
  r._focusElapsed = Number(r._focusElapsed) || 0;
  r.cycleDoubled = !!r.cycleDoubled;
  r.awaitingRoute = !!r.awaitingRoute;
  r.pendingReward = !!r.pendingReward;
  r.route = r.route || null;
  r.mapOptions = Array.isArray(r.mapOptions) ? r.mapOptions : null;
  return r;
}
function refreshMeta() {
  $('#streak').textContent = save.streak || 0;
  $('#dust').textContent = save.dust || 0;
  $('#level').textContent = levelFor(save.totalFocus);
  $('#totalFocusHome').textContent = save.totalFocus || 0;
  $('#bestFloorHome').textContent = save.best || 0;
  $('#continueBtn').classList.toggle('hidden', !save.activeRun);
  $('#soundBtn').textContent = save.sound ? '♪' : '×';
  const unique = collectionItems.filter(item => (save.collection[item.no] || 0) > 0).length;
  $('#collectionProgressHome').textContent = `${unique}/${collectionItems.length}`;
  const petUnique = petItems.filter(item => (save.pets.owned[item.no] || 0) > 0).length;
  $('#petProgressHome').textContent = `${petUnique}/${petItems.length}`;
  renderPetCompanion();
  const stats = getPermanentStats();
  $('#upgradeSummaryHome').textContent = `斗志 ${stats.maxHp} · 攻击 ×${stats.attackMult.toFixed(2)}`;
  renderDaily();
  renderCheckin();
}
function renderDaily() {
  const daily = save.daily;
  $('#dailyCount').textContent = dailyQuestDefs.filter(q => (daily[q.metric] || 0) >= q.target).length + '/3';
  $('#dailyQuests').innerHTML = dailyQuestDefs.map(q => {
    const value = Math.min(q.target, daily[q.metric] || 0);
    const done = value >= q.target;
    const claimed = daily.claimed.includes(q.key);
    return `<div class="daily-quest"><b>${q.title}</b><small>${value}/${q.target} ${q.unit} · 奖励 ${q.reward} 灵感</small><div class="quest-progress"><i style="width:${value / q.target * 100}%"></i></div><button class="quest-claim" data-claim="${q.key}" ${claimed || !done ? 'disabled' : ''}>${claimed ? '已领取' : done ? '领取' : '进行中'}</button></div>`;
  }).join('');
  $$('[data-claim]').forEach(btn => btn.onclick = () => claimDaily(btn.dataset.claim));
}
function renderCheckin() {
  const today = localDate();
  const done = save.checkin.last === today;
  const streak = save.checkin.streak || 0;
  $('#checkinStreak').textContent = streak;
  $('#checkinHint').textContent = done
    ? (streak >= 7 ? '今天已签到，连续 7 天以上，奶蛙为你骄傲' : '今天已签到，明天再来连得更长')
    : '今天还没签到，领走你的灵感';
  const btn = $('#checkinBtn');
  btn.disabled = done;
  btn.textContent = done ? '今日已签 ✓' : `签到 +${CHECKIN_BASE}`;
}
function doCheckin() {
  const today = localDate();
  if (save.checkin.last === today) { toast('今天已经签到过了，明天再来'); return; }
  const yesterday = localDate(new Date(Date.now() - 86400000));
  save.checkin.streak = save.checkin.last === yesterday ? (save.checkin.streak || 0) + 1 : 1;
  save.checkin.last = today;
  const bonus = checkinBonus(save.checkin.streak);
  const gain = CHECKIN_BASE + bonus;
  save.dust += gain;
  persist(); refreshMeta(); playSound('reward'); confetti(18);
  toast(`签到成功：灵感 +${gain}${bonus ? `（连续 ${save.checkin.streak} 天额外 +${bonus}）` : ''}`);
  $('#checkinHint').textContent = `连续 ${save.checkin.streak} 天，明天继续保持`;
}
function renderChangelog() {
  $('#changelogList').innerHTML = CHANGELOG.map(c => `
    <article class="changelog-entry">
      <div class="ce-head"><span class="ce-ver">v${c.version}</span><span class="ce-date">${c.date}</span></div>
      <h3>${c.title}</h3>
      <ul>${c.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
    </article>`).join('');
}
function openChangelog(markSeen = true) {
  renderChangelog();
  $('#changelogDialog').showModal();
  if (markSeen) { save.seenVersion = APP_VERSION; persist(); }
}
function upgradeValue(key, level) {
  const def = upgradeDefs[key];
  return def.base + def.step * level;
}
function upgradeValueText(key, level) {
  const value = upgradeValue(key, level);
  return key.endsWith('Mult') ? `×${value.toFixed(2)}` : String(Math.round(value));
}
function renderUpgrades() {
  const stats = getPermanentStats();
  $('#upgradeDust').textContent = save.dust;
  $('#upgradeSummaryHome').textContent = `斗志 ${stats.maxHp} · 攻击 ×${stats.attackMult.toFixed(2)}`;
  $('#upgradeGrid').innerHTML = Object.entries(upgradeDefs).map(([key, def]) => {
    const level = save.upgrades[key] || 0;
    const maxed = level >= def.max;
    const cost = def.cost(level);
    return `<article class="upgrade-card"><span class="upgrade-icon">${def.icon}</span><h3>${def.name}</h3><p>${def.desc}</p><div class="upgrade-value">${upgradeValueText(key, level)}<small>Lv.${level}</small></div><div class="upgrade-next">${maxed ? '已达到最高等级' : `下一级：${upgradeValueText(key, level + 1)}`}</div><div class="upgrade-bar"><i style="width:${level / def.max * 100}%"></i></div><button class="ghost" data-upgrade="${key}" ${maxed || save.dust < cost ? 'disabled' : ''}>${maxed ? '已满级' : `升级 · ${cost} 灵感`}</button></article>`;
  }).join('');
  $$('#upgradeGrid [data-upgrade]').forEach(btn => btn.onclick = () => buyUpgrade(btn.dataset.upgrade));
}
function buyUpgrade(key) {
  const def = upgradeDefs[key];
  if (!def) return;
  const level = save.upgrades[key] || 0;
  if (level >= def.max) return;
  const cost = def.cost(level);
  if (save.dust < cost) { toast(`灵感不够，还需要 ${cost - save.dust} 点`); return; }
  save.dust -= cost;
  save.upgrades[key] = level + 1;
  persist(); refreshMeta(); renderUpgrades(); playSound('reward');
  toast(`${def.name} 升到 Lv.${level + 1}，下一次远征生效`);
}
function renderLoadout() {
  const buffs = getLoadoutBuffs();
  const summary = buffs.hp || buffs.atk ? `助战加成：${buffText(buffs)}` : '装备已收集的奶蛙，为下一次远征提供永久加成。';
  $('#loadoutSummary').textContent = summary;
  $('#loadoutSlots').innerHTML = save.collectionSlots.equipped.map((no, index) => {
    const unlocked = save.collectionSlots.unlocked[index];
    if (!unlocked) return `<button class="loadout-slot locked" data-slot="${index}"><span class="slot-lock">✦</span><span><b>槽位 ${index + 1} 未开启</b>消耗 ${SLOT_UNLOCK_COSTS[index]} 灵感开启</span></button>`;
    const item = collectionItems.find(x => x.no === Number(no));
    if (!item || !(save.collection[item.no] || 0)) return `<button class="loadout-slot empty" data-slot="${index}">＋ 选择收藏<br><span>槽位 ${index + 1}</span></button>`;
    return `<button class="loadout-slot" data-slot="${index}"><img src="assets/collection/${item.file}" alt="${item.name}"><span><b>${item.name}</b>${buffText(collectionItemBuff(item))}</span></button>`;
  }).join('');
  $$('#loadoutSlots [data-slot]').forEach(btn => btn.onclick = () => openSlotDialog(Number(btn.dataset.slot)));
}
let slotEditing = 0;
function openSlotDialog(index) {
  slotEditing = index;
  if (!save.collectionSlots.unlocked[index]) {
    const cost = SLOT_UNLOCK_COSTS[index];
    if (save.dust < cost) { toast(`开启这个槽位还需要 ${cost - save.dust} 点灵感`); return; }
    if (!confirm(`消耗 ${cost} 灵感开启第 ${index + 1} 个助战槽位？`)) return;
    save.dust -= cost;
    save.collectionSlots.unlocked[index] = true;
    persist(); refreshMeta(); renderCollection(); playSound('reward');
    toast(`第 ${index + 1} 个助战槽位已开启`);
    return;
  }
  const equipped = save.collectionSlots.equipped[index];
  $('#slotTitle').textContent = `第 ${index + 1} 个助战槽`;
  $('#slotHint').textContent = '选择一只已收集的奶蛙。相同收藏不能重复装备，加成只在新远征生效。';
  const owned = collectionItems.filter(item => (save.collection[item.no] || 0) > 0);
  $('#slotOptions').innerHTML = owned.length ? owned.map(item => {
    const other = save.collectionSlots.equipped.findIndex((no, slot) => slot !== index && Number(no) === item.no);
    return `<button class="slot-option ${equipped === item.no ? 'equipped' : ''}" data-no="${item.no}" ${other >= 0 ? 'disabled' : ''}><img src="assets/collection/${item.file}" alt="${item.name}"><b>${item.name}</b><span>${other >= 0 ? `已在槽位 ${other + 1}` : buffText(collectionItemBuff(item))}</span></button>`;
  }).join('') : '<p class="reflect-empty">还没有可装备的收藏，先去抽奖吧。</p>';
  $$('#slotOptions [data-no]').forEach(btn => btn.onclick = () => {
    save.collectionSlots.equipped[index] = Number(btn.dataset.no);
    persist(); refreshMeta(); renderCollection(); playSound('reward'); $('#slotDialog').close();
    toast(`已装备：${collectionItems.find(x => x.no === Number(btn.dataset.no)).name}`);
  });
  $('#clearSlot').style.display = equipped ? 'block' : 'none';
  $('#slotDialog').showModal();
}
function renderCollection() {
  if (!collectionItems.length) return;
  const unique = collectionItems.filter(item => (save.collection[item.no] || 0) > 0).length;
  const maxed = collectionItems.filter(item => collectionStar(item) === MAX_STAR).length;
  $('#colUnique').textContent = unique;
  $('#colProgressFill').style.width = unique / collectionItems.length * 100 + '%';
  $('#collectionProgressHome').textContent = `${unique}/${collectionItems.length}`;
  $('#wallCount').textContent = `${unique} / ${collectionItems.length} 已发现 · ${maxed} 满星`;
  renderLoadout();
  $('#gachaMascot').innerHTML = mascotMarkup('naidan');
  $('#gachaRates').innerHTML = ['N', 'R', 'SR', 'SSR'].map(key => `<div class="rate-pill rarity-${key}"><span>${rarityInfo[key].label}</span><b>${rarityInfo[key].weight}%</b></div>`).join('');
  $('#draw1').disabled = save.dust < DRAW_COSTS[1];
  $('#draw10').disabled = save.dust < DRAW_COSTS[10];
  $('#pityText').textContent = `${save.gacha.sinceSSR}/${PITY_LIMIT}`;
  $('#pityFill').style.width = Math.min(100, save.gacha.sinceSSR / PITY_LIMIT * 100) + '%';
  $$('#rarityFilters button').forEach(btn => btn.classList.toggle('selected', btn.dataset.rarity === collectionFilter));
  const visible = collectionItems.filter(item => collectionFilter === 'all' || item.rarity === collectionFilter);
  $('#collectionGrid').innerHTML = visible.length ? visible.map(item => {
    const count = save.collection[item.no] || 0;
    const owned = count > 0;
    return `<button class="collect-card rarity-${item.rarity} ${owned ? '' : 'locked'}" data-no="${item.no}" aria-label="${owned ? item.name : '未发现的收藏'}">
      <div class="collect-thumb"><img src="assets/collection/${item.file}" alt="${owned ? item.name : ''}" loading="lazy">${collectionStar(item) > 1 ? `<span class="collect-star">${starText(item)}</span>` : ''}${owned ? `<span class="collect-count">×${count}</span>` : ''}</div>
      <div class="collect-meta"><h3>${owned ? item.name : '未发现'}</h3><p><span>#${String(item.no).padStart(2, '0')}</span><span class="rarity-tag">${rarityInfo[item.rarity].label}</span></p></div>
    </button>`;
  }).join('') : '<div class="collection-empty">这个品质还没有可展示的收藏。</div>';
  $$('.collect-card').forEach(card => card.onclick = () => {
    const item = collectionItems.find(x => x.no === Number(card.dataset.no));
    if (!item) return;
    if (!(save.collection[item.no] || 0)) { toast('这张还没有收集到，去抽奖碰碰运气吧'); return; }
    openCollectionItem(item);
  });
}
function openTaskDialog() {
  if (!run) return;
  $('#taskDialogInput').value = run.task;
  $('#taskDialog').showModal();
  setTimeout(() => $('#taskDialogInput').focus(), 40);
}
function applyNextTask(value) {
  if (!run) return false;
  const next = String(value || '').trim().slice(0, 32);
  if (!next) { toast('先写一个具体的小目标吧'); return false; }
  run.task = next;
  if (run.phase === 'focus' && !timerId && !timerPaused) $('#taskLabel').textContent = next;
  persist();
  toast(`下一轮目标已更新：${next}`);
  return true;
}
function openCollectionItem(item) {
  const info = rarityInfo[item.rarity];
  currentCollectionItem = item;
  const star = collectionStar(item);
  const cost = starCost(item);
  const frag = starFragments(item);
  const maxed = star >= MAX_STAR;
  $('#itemImage').src = `assets/collection/${item.file}`;
  $('#itemImage').alt = item.name;
  $('#itemRarity').textContent = `${info.label} · #${String(item.no).padStart(2, '0')}`;
  $('#itemRarity').style.color = info.color;
  $('#itemName').textContent = item.name;
  $('#itemDesc').textContent = item.desc;
  $('#itemStars').textContent = starText(item);
  $('#itemCount').textContent = `持有 ×${save.collection[item.no] || 0} · ${item.tag} · ${buffText(collectionItemBuff(item))}`;
  $('#itemFragments').textContent = maxed
    ? '已经满星，之后重复抽到仍会存为碎片。'
    : `记忆碎片 ${frag} / ${cost} · 合成到 ${star + 1} 星后助战加成 +25%`;
  $('#synthBtn').textContent = maxed ? '已满星' : `合成升星 · ${cost} 碎片`;
  $('#synthBtn').disabled = maxed || frag < cost;
  $('#itemDialog').showModal();
}
function synthesizeStar() {
  const item = currentCollectionItem;
  if (!item) return;
  const star = collectionStar(item), cost = starCost(item);
  if (star >= MAX_STAR || starFragments(item) < cost) return;
  save.stars[item.no] = star + 1;
  persist(); refreshMeta(); renderCollection(); openCollectionItem(item);
  playSound('victory'); confetti(18);
  toast(`${item.name} 合成到 ${star + 1} 星！助战加成提升`);
}
function petBuffText(buff) {
  const parts = [];
  if (buff.hp) parts.push(`斗志 +${buff.hp}`);
  if (buff.atk) parts.push(`攻击 +${Math.round(buff.atk * 10000) / 100}%`);
  if (buff.dust) parts.push(`灵感 +${Math.round(buff.dust * 10000) / 100}%`);
  return parts.join(' · ') || '无加成';
}
function buildPetWheel() {
  const el = $('#petWheel');
  if (!el || !petItems.length) return;
  const cx = 160, cy = 160, r = 148;
  const point = (angle, radius) => {
    const rad = (angle - 90) * Math.PI / 180;
    return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
  };
  const slices = petItems.map((item, i) => {
    const start = i * 30 - 15, end = i * 30 + 15;
    const [x1, y1] = point(start, r), [x2, y2] = point(end, r);
    const color = (petRarityInfo[item.rarity] || {}).color || '#8fa6b8';
    const [tx, ty] = point(i * 30, 106);
    return `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z" fill="${color}" fill-opacity="${i % 2 ? .72 : .9}" stroke="#12180f" stroke-width="1.5"/><text class="wheel-slice-text" x="${tx}" y="${ty}" transform="rotate(${i * 30} ${tx} ${ty})">${item.zodiac}</text>`;
  }).join('');
  el.innerHTML = `<svg viewBox="0 0 320 320" aria-hidden="true">${slices}</svg>`;
}
function spinPetWheel(index, turns, duration) {
  const el = $('#petWheel');
  if (!el) return Promise.resolve();
  const current = ((wheelRotation % 360) + 360) % 360;
  const target = (360 - index * 30 + 360) % 360;
  const delta = (target - current + 360) % 360;
  const jitter = Math.random() * 14 - 7;
  wheelRotation += turns * 360 + delta + jitter;
  el.style.transition = `transform ${duration}ms cubic-bezier(.12,.72,.12,1)`;
  el.style.transform = `rotate(${wheelRotation}deg)`;
  return new Promise(resolve => setTimeout(resolve, duration + 90));
}
function drawPetOne(forceMinRare = false) {
  save.pets.rolls += 1;
  save.pets.sinceSR += 1;
  save.pets.sinceSSR += 1;
  let rarity = 'N';
  if (save.pets.sinceSSR >= PET_PITY_SSR) rarity = 'SSR';
  else if (save.pets.sinceSR >= PET_PITY_SR) rarity = 'SR';
  else {
    const roll = Math.random() * 100;
    let acc = 0;
    for (const key of PET_RARITY_ORDER) {
      acc += (petRarityInfo[key] || {}).prob || 0;
      if (roll < acc) { rarity = key; break; }
    }
    if (forceMinRare && rarity === 'N') rarity = 'R';
  }
  if (rarity === 'SR' || rarity === 'SSR') save.pets.sinceSR = 0;
  if (rarity === 'SSR') save.pets.sinceSSR = 0;
  const pool = petItems.filter(item => item.rarity === rarity);
  const item = pool[Math.floor(Math.random() * pool.length)];
  const before = save.pets.owned[item.no] || 0;
  let note = '新伙伴';
  if (before >= MAX_STAR) { save.dust += 3; note = '已满星 · 返还 3 灵感'; }
  else { save.pets.owned[item.no] = before + 1; note = before ? `亲密度提升到 ${before + 1} 星` : '新伙伴'; }
  return { item, note };
}
function renderPetLoadout() {
  const item = petItems.find(x => x.no === save.pets.equipped);
  const el = $('#petLoadout');
  if (!item || !(save.pets.owned[item.no] || 0)) {
    el.innerHTML = '<button id="petChooseBtn" class="pet-loadout-empty">还没有宠物陪自习 · 点这里选择</button>';
    $('#petChooseBtn').onclick = () => {
      const first = petItems.find(x => (save.pets.owned[x.no] || 0) > 0);
      first ? openPet(first) : toast('先去转盘抽一只宠物吧');
    };
    $('#petLoadoutSummary').textContent = '还没有选择宠物。抽到之后，点卡片就能让它陪你自习。';
    return;
  }
  const buff = petBuff(item);
  el.innerHTML = `<button class="pet-loadout-card" id="petChooseBtn"><img src="assets/pets/${item.file}" alt="${item.name}"><span><b>${item.name}</b><span>${petBuffText(buff)}</span></span></button>`;
  $('#petChooseBtn').onclick = () => openPet(item);
  $('#petLoadoutSummary').textContent = `${item.name} 正在陪你自习 · 下一次远征生效：${petBuffText(buff)}`;
}
function renderPets() {
  if (!petItems.length) return;
  const unique = petItems.filter(item => (save.pets.owned[item.no] || 0) > 0).length;
  const maxed = petItems.filter(item => petStar(item) === MAX_STAR).length;
  $('#petUnique').textContent = unique;
  $('#petProgressFill').style.width = unique / petItems.length * 100 + '%';
  $('#petWallCount').textContent = `${unique} / ${petItems.length} 已结识 · ${maxed} 满星`;
  renderPetLoadout();
  $('#petRates').innerHTML = PET_RARITY_ORDER.map(key => `<div class="rate-pill rarity-${key}"><span>${petRarityInfo[key].name}</span><b>${petRarityInfo[key].prob}%</b></div>`).join('');
  $('#petDraw1').disabled = petSpinning || save.dust < PET_DRAW_COSTS[1];
  $('#petDraw5').disabled = petSpinning || save.dust < PET_DRAW_COSTS[5];
  $('#petPitySr').textContent = `${save.pets.sinceSR}/${PET_PITY_SR}`;
  $('#petPitySrFill').style.width = Math.min(100, save.pets.sinceSR / PET_PITY_SR * 100) + '%';
  $('#petPitySsr').textContent = `${save.pets.sinceSSR}/${PET_PITY_SSR}`;
  $('#petPitySsrFill').style.width = Math.min(100, save.pets.sinceSSR / PET_PITY_SSR * 100) + '%';
  $$('#petRarityFilters button').forEach(btn => btn.classList.toggle('selected', btn.dataset.rarity === petFilter));
  const visible = petItems.filter(item => petFilter === 'all' || item.rarity === petFilter);
  $('#petGrid').innerHTML = visible.map(item => {
    const star = petStar(item);
    const owned = star > 0;
    const equipped = save.pets.equipped === item.no;
    return `<button class="pet-card rarity-${item.rarity} ${owned ? '' : 'locked'} ${equipped ? 'equipped' : ''}" data-no="${item.no}" aria-label="${owned ? item.name : '未结识的宠物'}">
      <img src="assets/pets/${item.file}" alt="${owned ? item.name : ''}" loading="lazy">
      ${owned && star > 1 ? `<span class="pet-star">${'★'.repeat(star)}</span>` : ''}
      ${equipped ? '<span class="pet-equipped-tag">陪自习</span>' : ''}
      <b>${owned ? item.name : '未结识'}</b><small>${item.zodiac} · ${petRarityInfo[item.rarity].name}</small>
    </button>`;
  }).join('');
  $$('.pet-card').forEach(card => card.onclick = () => {
    const item = petItems.find(x => x.no === Number(card.dataset.no));
    if (!item) return;
    if (!petStar(item)) { toast('还没结识这只宠物，去转转盘吧'); return; }
    openPet(item);
  });
}
function openPet(item) {
  currentPet = item;
  const star = petStar(item);
  const info = petRarityInfo[item.rarity];
  $('#petImage').src = `assets/pets/${item.file}`;
  $('#petImage').alt = item.name;
  $('#petRarity').textContent = `${info.name} · ${item.zodiac}`;
  $('#petRarity').style.color = info.color;
  $('#petName').textContent = item.name;
  $('#petStars').textContent = '★'.repeat(star) + '☆'.repeat(MAX_STAR - star);
  $('#petDesc').textContent = item.desc;
  $('#petBuffText').textContent = `当前加成：${petBuffText(petBuff(item))}`;
  const equipped = save.pets.equipped === item.no;
  $('#petBondNote').textContent = star >= MAX_STAR
    ? '亲密度已满，之后的重复抽取会返还 3 灵感。'
    : `亲密度 ${star}/${MAX_STAR} · 再抽到同名宠物即可提升到 ${star + 1} 星，加成 +25%。`;
  $('#equipPet').disabled = equipped;
  $('#equipPet').textContent = equipped ? '正在陪自习' : '选择陪自习';
  $('#unequipPet').style.display = equipped ? 'block' : 'none';
  $('#petDialog').showModal();
}
function equipPet() {
  const item = currentPet;
  if (!item || !petStar(item)) return;
  save.pets.equipped = item.no;
  persist(); refreshMeta(); renderPets();
  $('#petDialog').close();
  playSound('reward');
  toast(`${item.name} 来陪你自习了`);
}
function unequipPet() {
  if (!save.pets.equipped) return;
  save.pets.equipped = null;
  persist(); refreshMeta(); renderPets();
  $('#petDialog').close();
  toast('已卸下陪读宠物');
}
async function drawPets(count) {
  if (petSpinning || !petItems.length) return;
  const cost = PET_DRAW_COSTS[count];
  if (save.dust < cost) { toast(`灵感不够，还需要 ${cost - save.dust} 点`); return; }
  save.dust -= cost;
  petSpinning = true;
  renderPets(); refreshMeta(); persist();
  const results = [];
  try {
    for (let i = 0; i < count; i++) {
      const res = drawPetOne(count === 5 && i === count - 1);
      results.push(res);
      await spinPetWheel(res.item.no - 1, i === 0 ? 5 : 2, i === 0 ? 2200 : 950);
      playSound('reward');
    }
    persist(); refreshMeta(); renderPets();
    $('#petResultTitle').textContent = count === 5 ? '五连伙伴 · 都来见见吧' : `${results[0].item.name} · ${results[0].note}`;
    $('#petResultCards').innerHTML = results.map(({ item, note }) => `<div class="pet-result-card"><img src="assets/pets/${item.file}" alt="${item.name}"><b>${item.name}</b><span>${petRarityInfo[item.rarity].name} · ${note}</span></div>`).join('');
    $('#petResultDialog').showModal();
    confetti(count === 5 ? 36 : 18);
  } finally {
    petSpinning = false;
    renderPets(); refreshMeta(); persist();
  }
}
function drawOne(forceMinRare = false) {
  save.gacha.total += 1;
  save.gacha.sinceSSR += 1;
  let rarity = 'N';
  if (save.gacha.sinceSSR >= PITY_LIMIT) {
    rarity = 'SSR';
  } else {
    const roll = Math.random() * 100;
    let acc = 0;
    for (const key of ['N', 'R', 'SR', 'SSR']) {
      acc += rarityInfo[key].weight;
      if (roll < acc) { rarity = key; break; }
    }
    if (forceMinRare && rarity === 'N') rarity = 'R';
  }
  if (rarity === 'SSR') save.gacha.sinceSSR = 0;
  const pool = collectionItems.filter(item => item.rarity === rarity);
  return pool[Math.floor(Math.random() * pool.length)];
}
function drawCards(count) {
  if (!collectionItems.length) return;
  const cost = DRAW_COSTS[count];
  if (save.dust < cost) { toast(`灵感不够，还需要 ${cost - save.dust} 点`); return; }
  save.dust -= cost;
  const results = [];
  for (let i = 0; i < count; i++) {
    const item = drawOne(count === 10 && i === 9);
    const before = save.collection[item.no] || 0;
    save.collection[item.no] = before + 1;
    results.push({ item, isNew: before === 0, fragment: before > 0 ? 1 : 0 });
  }
  persist(); refreshMeta(); renderCollection();
  const best = results.reduce((rank, result) => Math.max(rank, ['N', 'R', 'SR', 'SSR'].indexOf(result.item.rarity)), 0);
  if (best >= 2) confetti(best === 3 ? 60 : 24);
  if (best === 3) playSound('victory'); else playSound('reward');
  $('#gachaResultTitle').textContent = count === 10 ? '十连结果' : '单抽结果';
  $('#gachaResultCards').className = `gacha-result-grid ${count === 1 ? 'single' : ''}`;
  $('#gachaResultCards').innerHTML = results.map((result, index) => `<article class="gacha-reveal rarity-${result.item.rarity} ${result.isNew ? '' : 'duplicate'}" style="animation-delay:${index * 60}ms"><img src="assets/collection/${result.item.file}" alt="${result.item.name}">${result.isNew ? '<span class="new-tag">NEW</span>' : ''}<h3>${result.item.name}</h3><p class="rarity-tag" style="color:${rarityInfo[result.item.rarity].color}">${rarityInfo[result.item.rarity].label}</p>${result.fragment ? '<span class="dup-tag">重复 → 碎片 +1 · 可合成升星</span>' : ''}</article>`).join('');
  $('#gachaDialog').showModal();
}
function claimDaily(key) {
  const q = dailyQuestDefs.find(x => x.key === key);
  if (!q || save.daily.claimed.includes(key) || (save.daily[q.metric] || 0) < q.target) return;
  save.daily.claimed.push(key);
  save.dust += q.reward;
  persist(); refreshMeta(); playSound('reward'); confetti(14);
  toast(`委托完成：获得 ${q.reward} 点灵感`);
  if (save.daily.claimed.length === dailyQuestDefs.length) {
    save.dust += 10;
    persist(); refreshMeta();
    setTimeout(() => toast('今日委托全部完成！额外获得 10 点灵感'), 700);
    $('#homeSpeech').textContent = '今日委托全完成！你就是奶蛙的骄傲。';
    mascotReact('#homeMascot', 'cheer');
  }
}
function checkDailyCompletion() {
  if (!run) return;
  const ready = dailyQuestDefs.filter(q => (save.daily[q.metric] || 0) >= q.target && !save.daily.claimed.includes(q.key));
  const fresh = ready.filter(q => !run.notifiedDaily.includes(q.key));
  if (fresh.length) {
    run.notifiedDaily.push(...fresh.map(q => q.key));
    toast('今日委托完成啦！回大厅领取灵感');
    $('#battleSpeech').textContent = '委托完成！别忘了回大厅领灵感。';
  }
}
function checkBadges() {
  const unlocked = [];
  badgeDefs.forEach(b => {
    if (!save.badges.includes(b.id) && b.test(save)) {
      save.badges.push(b.id); unlocked.push(b);
    }
  });
  if (unlocked.length) {
    persist();
    unlocked.forEach((b, i) => setTimeout(() => toast(`获得纪念章：${b.name}`), 1200 + i * 1700));
  }
  return unlocked;
}
function newRun() {
  if (save.activeRun && !confirm('已有一场未完远征。开始新远征会覆盖它，确定继续吗？')) return;
  if (timerId) clearInterval(timerId);
  localStorage.removeItem('focusEnd');
  localStorage.removeItem('focusPaused');
  timerPaused = false;
  pausedRemaining = 0;
  const stats = getPermanentStats();
  run = hydrateRun({
    floor: 1, hp: stats.maxHp, maxHp: stats.maxHp, baseAttack: stats.baseAtk, attackMult: stats.attackMult, petDust: stats.pet.dust,
    task: $('#taskInput').value.trim() || '今晚的学习任务',
    minutes: selectedMin, mode: selectedMode,
    focusMinutes: 0, breakMinutes: 0, completedFocus: 0, completedBreaks: 0, phase: 'focus',
    build: {}, enemyHp: 0, enemyMax: 0, awaitingRoute: true, route: null, mapOptions: null,
    combo: 0, maxCombo: 0, kills: 0, dust: 0, flow: false, opened: false, cycleDoubled: false,
    rerollsLeft: 1, notifiedDaily: [], startedAt: Date.now()
  });
  save.activeRun = run; persist();
  beep(440, .1);
  showMap();
}
function routeOptionsForFloor() {
  if (run.floor % 5 === 0) return bossRoutes.map(route => ({ ...route }));
  const utilities = routeTemplates.filter(route => !['normal', 'elite'].includes(route.id));
  const utility = utilities[Math.floor(Math.random() * utilities.length)];
  const options = [
    routeTemplates.find(route => route.id === 'normal'),
    routeTemplates.find(route => route.id === 'elite'),
    utility
  ].map(route => ({ ...route }));
  return options.sort(() => Math.random() - .5);
}
function showMap() {
  if (!run) return;
  if (!run.awaitingRoute) { loadBattle(); return; }
  if (!run.mapOptions) run.mapOptions = routeOptionsForFloor();
  show('map');
  $('#mapFloor').textContent = run.floor;
  $('#mapSubtitle').textContent = run.floor % 5 === 0 ? '首领就在前面。选择你要付出的代价，和想拿走的奖励。' : '前方有三条路。选一条适合今晚状态的。';
  $('#mapMascot').innerHTML = mascotMarkup(run.floor % 5 === 0 ? 'naidan' : 'small');
  $('#mapOptions').innerHTML = run.mapOptions.map((route, index) => `<button class="map-card ${route.id === 'elite' ? 'elite' : route.id === 'boss' ? 'boss' : ''}" data-route="${index}"><span class="map-icon">${route.icon}</span><h3>${route.name}</h3><p>${route.desc}</p><div class="map-tags">${route.tags.map(tag => `<span class="map-tag ${tag.includes('高') || tag.includes('变强') ? 'risk' : tag.includes('灵感') || tag.includes('史诗') ? 'gold' : 'good'}">${tag}</span>`).join('')}</div></button>`).join('');
  $$('.map-card').forEach(card => card.onclick = () => chooseRoute(Number(card.dataset.route)));
  save.activeRun = run; persist();
}
function chooseRoute(index) {
  if (!run || !run.mapOptions || !run.mapOptions[index]) return;
  const route = { ...run.mapOptions[index] };
  run.route = route;
  if (route.event) {
    const effect = eventEffects[Math.floor(Math.random() * eventEffects.length)];
    effect.apply(run);
    run.route.eventText = effect.text;
    toast(effect.text);
  }
  if (route.heal) {
    run.hp = Math.min(run.maxHp, run.hp + route.heal);
    toast(`补给完成：斗志 +${route.heal}`);
    run.route.heal = 0;
  }
  if (route.id === 'treasure') {
    save.dust += route.dust;
    run.dust += route.dust;
    toast(`打开宝箱：灵感 +${route.dust}`);
    run.route.dust = 0;
  }
  run.awaitingRoute = false;
  run.enemyHp = 0;
  run.enemyMax = 0;
  persist();
  loadBattle();
}
function enemyForFloor() {
  let e;
  if (run.floor % 5 === 0) e = bosses[(Math.floor(run.floor / 5) - 1) % bosses.length];
  else e = enemies[(run.floor - 1) % enemies.length];
  const scale = 1 + Math.max(0, run.floor - 5) * .09;
  const modeScale = run.mode === 'chill' ? .8 : 1;
  const routeScale = run.route && run.route.hp ? run.route.hp : 1;
  return { ...e, hp: Math.max(1, Math.round(e.hp * scale * modeScale * routeScale)) };
}
function loadBattle() {
  if (!run) return;
  if (run.pendingReward) {
    if (run.enemyHp <= 0) { victory(); return; }
    run.pendingReward = false;
    persist();
    $('#rewardTitle').textContent = '上一轮的奖励还在等你。';
    $('#rewardSubtitle').textContent = '选择一项能力，然后继续这次远征。';
    $('#rewardMascot').innerHTML = mascotMarkup('happy');
    showRewards(); show('reward');
    return;
  }
  show('battle');
  const e = enemyForFloor();
  if (!run.enemyHp || run.enemyHp <= 0) { run.enemyHp = e.hp; run.enemyMax = e.hp; }
  const isBreak = run.phase === 'break';
  const routeName = run.route ? run.route.name : '';
  $('#floor').textContent = run.floor;
  $('#roomType').textContent = isBreak ? (isLongBreak() ? '长休息 · 恢复斗志' : '短休息 · 放松一下') : run.floor % 5 === 0 ? `首领战${routeName ? ' · ' + routeName : ''}` : routeName || '普通遭遇';
  $('#enemyName').textContent = e.name;
  $('#enemyIcon').textContent = e.icon;
  $('#enemyIntent').textContent = e.intent;
  $('#enemyTier').textContent = run.route && run.route.elite ? '精英' : run.floor % 5 === 0 ? '首领' : '拖延怪';
  $('#enemyMax').textContent = run.enemyMax;
  $('#taskLabel').textContent = isBreak ? (isLongBreak() ? '长休息 · 离开屏幕走走' : '短休息 · 喝口水，放松眼睛') : run.task;
  $('.timer-ring').classList.toggle('break', isBreak);
  $('.focus-zone').classList.toggle('break', isBreak);
  $('#battleMascot').innerHTML = mascotMarkup(isBreak ? 'break' : 'small');
  renderPetCompanion();
  $('#battleSpeech').textContent = isBreak ? '学习要专注，休息也要认真。奶蛋陪你放松一下。' : run.floor % 5 === 0 ? '首领来了！别慌，完成这一轮专注再说。' : '小奶蛙已就位。先学十五分钟，就算赢。';
  $('#companionTitle').textContent = isBreak ? (isLongBreak() ? '长休息时间' : '短休息时间') : run.combo > 0 ? `连击 ×${run.combo} · 状态火热` : '专注搭子已就位';
  updateBars(); renderBuild();
  let paused = null;
  try { paused = JSON.parse(localStorage.getItem('focusPaused') || 'null'); } catch (_) {}
  const savedEnd = Number(localStorage.getItem('focusEnd') || 0);
  // 不信任遗留的绝对到期时间：关闭页面 / 挂后台期间的时间一律不补算，防止刷专注
  if (savedEnd) localStorage.removeItem('focusEnd');
  if (paused && paused.phase === run.phase && paused.remaining > 0) {
    timerPaused = true;
    pausedRemaining = paused.remaining;
    run._timerOriginal = paused.original || phaseSeconds();
    renderPausedTimer();
  } else {
    localStorage.removeItem('focusPaused');
    resetTimer();
    autoStart(); // 进入新阶段自动开始，无需再点按钮确认
  }
  save.activeRun = run; persist();
}
function updateBars() {
  $('#hpFill').style.width = Math.max(0, run.hp) / run.maxHp * 100 + '%';
  $('#hpText').textContent = `${Math.max(0, run.hp)}/${run.maxHp}`;
  $('#enemyHpFill').style.width = Math.max(0, run.enemyHp) / run.enemyMax * 100 + '%';
  $('#enemyHpText').textContent = Math.max(0, run.enemyHp);
  $('#combo').textContent = '×' + run.combo;
  $('#cycle').textContent = run.phase === 'break' ? Math.max(1, run.completedFocus) : (run.completedFocus % 4) + 1;
  $$('.combo-dots i').forEach((dot, i) => dot.classList.toggle('on', i < Math.min(run.combo, 5)));
}
function fmt(s) { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
function baseDamage(focusMinutes) {
  // 伤害根基 = 真实专注分钟数。所有构筑只提供倍率，
  // 因此快速提前结束（专注不足 1 分钟）时伤害为 0，选再多技能也刷不出分。
  let dmg = Math.max(0, Number(focusMinutes) || 0);
  // 永久成长 / 收藏助战 / 宠物 / 攻击倍率，全部折算成倍率
  dmg *= ((run.baseAttack || 30) / 30) * (run.attackMult || 1);
  dmg *= 1 + Math.min(Math.max(0, run.floor - 1), 40) * .02;
  if (run.build.pomodoro) dmg *= 1 + run.build.pomodoro * .25;
  if (run.build.focusmaster) dmg *= 1 + run.build.focusmaster * .2;
  if (run.build.snowball) dmg *= 1 + (run.floor - 1) * run.build.snowball * .06;
  if (hasSet('focus', 3)) dmg *= 1.2;
  if (hasSet('focus', 5)) dmg *= 1.4;
  if (run.combo > 0) dmg *= 1 + Math.min(run.combo - 1, 5) * .12 + (run.build.momentum || 0) * .05 + (hasSet('combo', 3) ? .05 : 0);
  if (run.flow) dmg *= 1.35;
  if (hasSet('flow', 3)) dmg *= 1.08;
  if (hasSet('flow', 5)) dmg *= 1.15;
  if (run.hp < run.maxHp * .4 && run.build.secondwind) dmg *= 1.6;
  if (run.floor % 5 === 0 && run.build.deepwork) dmg *= 1.5;
  if (!run.opened && run.build.firststrike) dmg *= 1.5;
  if (!run.opened && run.route && run.route.firstHit) dmg *= 1 + run.route.firstHit;
  const h = new Date().getHours();
  if ((h >= 21 || h < 5) && run.build.nightowl) dmg *= 1.2;
  return Math.max(0, Math.round(dmg));
}
function updateForecast(ratio = 1) {
  const el = $('#attackForecast');
  if (run.phase === 'break') {
    el.textContent = isLongBreak() ? '长休息 · 让大脑真正慢下来' : '短休息 · 不攻击，只恢复';
    el.classList.remove('lethal');
    $('#buffLine').textContent = run.cycleDoubled ? '完整专注 + 休息周期已完成：下一轮伤害翻倍！' : '休息完成后恢复 5 点斗志，再进入下一轮专注。';
    return;
  }
  const minutes = run.minutes || 0;
  const dmg = Math.max(0, Math.round(baseDamage(minutes) * ratio * (run.cycleDoubled ? 2 : 1)));
  const lethal = dmg >= run.enemyHp;
  el.innerHTML = `专注 ${minutes} 分钟可造成 <b>${dmg}</b> 伤害${run.cycleDoubled ? '（周期翻倍）' : ''} · ${lethal ? '<span style="color:var(--green)">可一击击败</span>' : `还需约 ${Math.max(1, Math.ceil(run.enemyHp / dmg))} 轮`}`;
  el.classList.toggle('lethal', lethal);
  $('#buffLine').textContent = run.cycleDoubled
    ? '周期加成生效中：这一轮专注伤害 ×2，完成后重新开始累计。'
    : (run.combo > 0 ? `连击 ×${run.combo} 加成生效中，专注越久伤害越高。` : '伤害来自真实专注分钟；完成一整轮专注 + 休息，下一轮伤害翻倍。');
}
// 阶段切换后自动开始计时；页面在后台时不自动跑，避免挂后台刷专注
function autoStart() {
  if (!run || settling || timerId || timerPaused) return;
  if (document.hidden) return;
  startTimer();
}
function resetTimer() {
  if (timerId) clearInterval(timerId);
  timerId = null;
  timerPaused = false;
  pausedRemaining = 0;
  timerEndAt = 0;
  localStorage.removeItem('focusPaused');
  const isBreak = run.phase === 'break';
  const sec = phaseSeconds();
  timerRingTotal = sec;
  $('#timer').textContent = fmt(sec);
  $('#progressRing').style.strokeDashoffset = 0;
  $('#focusBtn').textContent = isBreak ? (isLongBreak() ? '开始长休息' : '开始休息') : '开始专注';
  $('#focusBtn').disabled = false;
  $('#pauseBtn').classList.add('hidden');
  $('#editTaskBtn').classList.remove('hidden');
  $('#giveUpFocus').classList.add('hidden');
  $('#giveUpFocus').textContent = isBreak ? '跳过休息' : '提前结算（剩余每分钟扣 1 斗志）';
  $('#timerLabel').textContent = isBreak ? (isLongBreak() ? '准备长休息' : '准备休息') : '准备专注';
  $('#taskLabel').textContent = isBreak ? (isLongBreak() ? '长休息 · 离开屏幕走走' : '短休息 · 喝口水，放松眼睛') : run.task;
  $('#roomType').textContent = isBreak ? (isLongBreak() ? '长休息 · 恢复斗志' : '短休息 · 放松一下') : run.floor % 5 === 0 ? `首领战${run.route ? ' · ' + run.route.name : ''}` : run.route ? run.route.name : '普通遭遇';
  $('#companionTitle').textContent = isBreak ? (isLongBreak() ? '长休息时间' : '短休息时间') : run.combo > 0 ? `连击 ×${run.combo} · 状态火热` : '专注搭子已就位';
  $('#battleMascot').innerHTML = mascotMarkup(isBreak ? 'break' : 'small');
  renderPetCompanion();
  document.title = '深夜自习室 · 奶蛙陪读';
  updateForecast();
}
function renderPausedTimer() {
  const isBreak = run.phase === 'break';
  const original = run._timerOriginal || phaseSeconds();
  $('#timer').textContent = fmt(pausedRemaining);
  $('#progressRing').style.strokeDashoffset = 565.49 * (1 - pausedRemaining / original);
  $('#focusBtn').disabled = false;
  $('#focusBtn').textContent = isBreak ? '继续休息' : '继续专注';
  $('#pauseBtn').classList.add('hidden');
  $('#editTaskBtn').classList.add('hidden');
  $('#giveUpFocus').classList.remove('hidden');
  $('#giveUpFocus').textContent = isBreak ? '跳过休息' : '提前结算（剩余每分钟扣 1 斗志）';
  $('#timerLabel').textContent = '已暂停';
  $('#battleSpeech').textContent = isBreak ? '休息已暂停。准备好再继续，不着急。' : '计时已暂停。处理完手头的事，再回来继续这一轮。';
  $('#companionTitle').textContent = '已暂停';
  $('#battleMascot').innerHTML = mascotMarkup(isBreak ? 'break' : 'focus');
  renderPetCompanion();
  document.title = `已暂停 · ${isBreak ? '休息' : run.task}`;
  updateForecast();
}
function pauseTimer(silent = false) {
  if (!run || !timerId) return;
  pausedRemaining = Math.max(1, Math.ceil((timerEndAt - Date.now()) / 1000));
  clearInterval(timerId);
  timerId = null;
  timerPaused = true;
  localStorage.removeItem('focusEnd');
  localStorage.setItem('focusPaused', JSON.stringify({ remaining: pausedRemaining, original: run._timerOriginal, phase: run.phase }));
  renderPausedTimer();
  persist();
  if (silent) return;
  beep(380, .09);
  toast(run.phase === 'break' ? '休息已暂停' : '专注已暂停，时间不会继续走');
}
function startTimer(remainingOverride) {
  if (!run || timerId || settling) return;
  const isBreak = run.phase === 'break';
  const resuming = !remainingOverride && timerPaused && pausedRemaining > 0;
  const total = remainingOverride || (resuming ? pausedRemaining : phaseSeconds());
  const original = resuming ? (run._timerOriginal || phaseSeconds()) : phaseSeconds();
  timerPaused = false;
  pausedRemaining = 0;
  timerEndAt = Date.now() + total * 1000;
  timerRingTotal = original;
  run._timerOriginal = original;
  run._focusTotal = total;
  localStorage.removeItem('focusPaused');
  $('#focusBtn').disabled = true;
  $('#focusBtn').textContent = isBreak ? '休息中…' : '专注中…';
  $('#pauseBtn').classList.remove('hidden');
  $('#pauseBtn').textContent = '暂停计时';
  $('#editTaskBtn').classList.add('hidden');
  $('#giveUpFocus').classList.remove('hidden');
  $('#giveUpFocus').textContent = isBreak ? '跳过休息' : '提前结算（剩余每分钟扣 1 斗志）';
  $('#timerLabel').textContent = isBreak ? (isLongBreak() ? '长休息中' : '休息中') : '保持心流';
  $('#battleMascot').innerHTML = mascotMarkup(isBreak ? 'break' : 'focus');
  renderPetCompanion();
  $('#battleSpeech').textContent = isBreak ? '奶蛋正在充电。你也起来走走、喝口水吧。' : '小奶蛙安静陪读中。现在只看眼前这一件事。';
  $('#companionTitle').textContent = isBreak ? '休息也是正事' : '正在为你应援';
  localStorage.setItem('focusEnd', String(timerEndAt));
  tick();
  timerId = setInterval(tick, 1000);
  function tick() {
    // 页面进入后台立即暂停，后台流逝的时间不计入专注，杜绝挂机刷分
    if (document.hidden) { pauseTimer(true); return; }
    const left = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
    $('#timer').textContent = fmt(left);
    $('#progressRing').style.strokeDashoffset = 565.49 * (1 - left / timerRingTotal);
    document.title = `${fmt(left)} · ${isBreak ? '休息' : run.task}`;
    if (left <= 0) isBreak ? finishBreak(false) : finishFocus(false);
  }
}
function finishBreak(early) {
  if (!run || settling) return;
  settling = true;
  if (timerId) clearInterval(timerId);
  timerId = null;
  localStorage.removeItem('focusEnd');
  localStorage.removeItem('focusPaused');
  const credited = early ? 0 : Math.round((run._timerOriginal || phaseSeconds()) / 60 * 100) / 100;
  timerPaused = false;
  pausedRemaining = 0;
  timerEndAt = 0;
  run.breakMinutes += credited;
  save.totalBreak = (save.totalBreak || 0) + credited;
  if (!early) {
    run.completedBreaks += 1;
    const heal = 5 + (hasSet('guard', 5) ? 5 : 0);
    run.hp = Math.min(run.maxHp, run.hp + heal);
    // 完成一整轮「专注 + 休息」，下一轮专注伤害翻倍
    run.cycleDoubled = true;
    playSound('reward');
    toast(`完整周期达成：斗志 +${heal}，下一轮专注伤害 ×2`);
  } else {
    beep(420, .08);
    toast('已跳过休息，本轮不算完整周期，伤害不翻倍');
  }
  run.phase = 'focus';
  updateBars();
  resetTimer();
  $('#battleMascot').innerHTML = mascotMarkup('small');
  $('#battleSpeech').textContent = early ? '休息可以稍后补，先回来完成一个小目标。' : '休息结束！小奶蛙和你一起进入下一轮。';
  $('#companionTitle').textContent = '准备下一轮专注';
  persist();
  settling = false;
  autoStart(); // 休息结束自动开始下一轮专注
}
function finishFocus(early) {
  if (!run || settling) return;
  settling = true;
  if (timerId) clearInterval(timerId);
  timerId = null;
  localStorage.removeItem('focusEnd');
  localStorage.removeItem('focusPaused');
  const remaining = timerPaused ? pausedRemaining : Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
  const elapsedSeconds = Math.max(0, (run._timerOriginal || phaseSeconds()) - remaining);
  const credited = early ? Math.floor(elapsedSeconds / 60) : run.minutes;
  const penalty = early ? Math.ceil(remaining / 60) : 0;
  timerPaused = false;
  pausedRemaining = 0;
  timerEndAt = 0;
  run.focusMinutes += credited;
  save.totalFocus = (save.totalFocus || 0) + credited;
  save.daily.minutes += credited;
  if (!early || credited > 0) save.daily.rounds += 1;
  run.combo = early ? 0 : run.combo + 1;
  if (!early) run.completedFocus += 1;
  run.maxCombo = Math.max(run.maxCombo, run.combo);
  // 伤害根基 = 本轮真实专注分钟，快速提前结束几乎打不出伤害
  let dmg = baseDamage(credited);
  let critText = '';
  if (Math.random() < (run.build.clarity || 0) * .2 + (hasSet('crit', 3) ? .1 : 0)) { dmg *= hasSet('crit', 5) ? 2.5 : 2; critText = '澄明暴击！'; }
  if (Math.random() < (run.build.lucky || 0) * .15) { dmg *= 3; critText = '蛙来运转！三倍伤害！'; }
  // 完整专注 + 完整休息的周期奖励：下一轮伤害翻倍，仅正常完成才消耗
  let doubled = false;
  if (!early && run.cycleDoubled) { dmg *= 2; run.cycleDoubled = false; doubled = true; }
  dmg = Math.round(dmg);
  run.flow = false;
  run.opened = true;
  run.enemyHp -= dmg;
  if (early) run.hp -= penalty;
  updateBars(); updateForecast(1);
  $('#focusBtn').textContent = early ? '已提前结算' : '专注完成';
  $('#timerLabel').textContent = early ? '本次专注已结算' : '干得漂亮';
  document.title = '专注完成 · 奶蛙为你鼓掌';
  $('#enemyAura').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-12px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(0)' }], { duration: 360 });
  playSound(early ? 'click' : 'victory');
  const normalText = doubled ? `周期翻倍！专注 ${credited} 分钟打出 ${dmg} 点！` : `专注 ${credited} 分钟造成 ${dmg} 点伤害 · 真实时间就是力量。`;
  $('#battleSpeech').textContent = critText || (early ? `提前结算：仅 ${credited} 分钟计入，剩余 ${penalty} 分钟斗志 -${penalty}。` : normalText);
  mascotReact('#battleMascot', critText ? 'cheer' : early ? 'sad' : 'happy');
  if (critText) toast(critText);
  if (doubled) toast('周期加成生效：本次伤害 ×2');
  if (early) toast(`提前结算：剩余 ${penalty} 分钟，斗志 -${penalty}`);
  run.phase = early ? 'focus' : 'break';
  persist();
  if (early && run.hp <= 0) {
    setTimeout(() => endRun(false), 900);
    return;
  }
  setTimeout(() => {
    if (!run) { settling = false; return; }
    const resolve = () => {
      if (!run) { settling = false; return; }
      run.pendingReward = false;
      if (run.enemyHp <= 0) victory();
      else {
        $('#rewardTitle').textContent = '这次专注，也没有白费。';
        $('#rewardSubtitle').textContent = `造成 ${dmg} 点伤害 · 选择能力，再战下一回合`;
        $('#rewardMascot').innerHTML = mascotMarkup('happy');
        showRewards(); show('reward'); confetti(14);
      }
      settling = false;
    };
    if (early) resolve();
    else { run.pendingReward = true; persist(); openReflection(resolve); }
  }, 700);
}
function openReflection(next) {
  reflectionNext = next;
  $('#reflectLearned').value = '';
  $('#reflectQuestion').value = '';
  $('#reflectDialog').showModal();
  setTimeout(() => $('#reflectLearned').focus(), 60);
}
function finishReflection(skip) {
  if (skip) {
    $('#reflectDialog').close();
    const next = reflectionNext; reflectionNext = null;
    if (next) next();
    return;
  }
  const learned = $('#reflectLearned').value.trim();
  const question = $('#reflectQuestion').value.trim();
  if (!learned && !question) { toast('写一句收获或一个疑问，就能领取复盘奖励'); return; }
  save.reflections.unshift({ date: localDate(), task: run ? run.task : '专注', learned, question });
  save.reflections = save.reflections.slice(0, 50);
  save.dust += 3;
  if (run) run.dust += 3;
  persist(); refreshMeta();
  $('#reflectDialog').close();
  const next = reflectionNext; reflectionNext = null;
  toast('复盘已记录：灵感 +3');
  playSound('reward');
  if (next) next();
}
function enemyTurn() {
  let hit = Math.max(3, Math.round((9 + run.floor * 1.8) * (run.mode === 'chill' ? .85 : 1) - (run.build.shield || 0) * 5 - (hasSet('guard', 3) ? 3 : 0)));
  run.hp -= hit;
  updateBars();
  playSound('hurt');
  $('#battleSpeech').textContent = `被拖延反噬了 ${hit} 点斗志。没关系，下一轮把连击接回来。`;
  mascotReact('#battleMascot', 'sad');
  toast(`走神反噬：斗志 -${hit}`);
  if (run.hp <= 0) { setTimeout(() => endRun(false), 650); return; }
  resetTimer();
  persist();
  autoStart(); // 选完奖励后自动开始休息
}
function victory() {
  if (!run) return;
  run.pendingReward = false;
  run.kills += 1;
  save.totalWins = (save.totalWins || 0) + 1;
  save.daily.wins += 1;
  save.best = Math.max(save.best || 0, run.floor);
  let gain = 5 + (run.build.curiosity || 0) * 3 + (run.floor % 5 === 0 ? 10 : 0) + (hasSet('economy', 3) ? 3 : 0) + (hasSet('economy', 5) ? 8 : 0) + (run.route ? run.route.dust || 0 : 0);
  if (run.floor % 3 === 0) gain += (run.build.scholarship || 0) * 12;
  if (run.mode === 'deep') gain = Math.round(gain * 1.3);
  gain = Math.round(gain * (1 + (Number(run.petDust) || 0)));
  gain = Math.max(0, gain);
  save.dust += gain;
  run.dust += gain;
  run.lastGain = gain;
  persist();
  checkDailyCompletion();
  const newBadges = checkBadges();
  if (newBadges.length) $('#rewardSubtitle').textContent = `专注完成 · 获得 ${gain} 灵感 · 解锁新纪念章`;
  else $('#rewardSubtitle').textContent = `专注完成 · 获得 ${gain} 灵感 · 三选一强化你的流派`;
  $('#rewardTitle').textContent = run.floor % 5 === 0 ? '首领倒下，奶蛙笑翻了！' : run.combo >= 3 ? `连击 ×${run.combo}，状态拉满！` : '奶蛙为你鼓掌！';
  $('#rewardMascot').innerHTML = mascotMarkup('cheer');
  showRewards();
  show('reward');
  confetti(run.floor % 5 === 0 ? 48 : 24);
}
function rewardPool(exclude = []) {
  const available = rewards.filter(r => (run.build[r.id] || 0) < r.max);
  const shuffled = [...available];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  let pool = shuffled.filter(r => !exclude.includes(r.id)).slice(0, 3);
  if (pool.length < 3) pool = pool.concat(shuffled.filter(r => !pool.includes(r)).slice(0, 3 - pool.length));
  if (run.route && run.route.elite && pool.length === 3 && pool.every(r => r.rare !== '史诗')) {
    const epic = available.find(r => r.rare === '史诗' && !pool.includes(r));
    if (epic) pool[2] = epic;
  }
  if (run.floor >= 2 && pool.length === 3 && pool.every(r => r.rare === '普通')) {
    const rare = available.find(r => r.rare !== '普通' && !pool.includes(r));
    if (rare) pool[2] = rare;
  }
  return pool;
}
function showRewards(exclude = []) {
  const pool = rewardPool(exclude);
  $('#rewardCards').innerHTML = pool.map((r, i) => `<article class="reward-card ${r.rare === '稀有' ? 'rare' : r.rare === '史诗' ? 'epic' : ''}" data-id="${r.id}" tabindex="0" role="button" aria-label="选择${r.name}"><span class="key">${i + 1}</span><span class="rarity">${r.rare}</span><div class="r-icon">${r.icon}</div><h3>${r.name}</h3><p>${r.desc}</p><div class="tag-row"><span class="tag set-tag" style="color:${setDefs[rewardSets[r.id]].color}">${setDefs[rewardSets[r.id]].name}套</span>${r.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div></article>`).join('');
  $$('.reward-card').forEach(card => {
    card.onclick = () => pickReward(card.dataset.id);
    card.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickReward(card.dataset.id); } };
  });
  $('#rerollCount').textContent = run.rerollsLeft;
  $('#rerollBtn').disabled = run.rerollsLeft <= 0;
  $('#nextTaskInput').value = run.task;
  const defeated = run.enemyHp <= 0;
  const next = defeated ? run.floor + 1 : run.floor;
  const nextEnemy = next % 5 === 0 ? bosses[(Math.floor(next / 5) - 1) % bosses.length] : enemies[(next - 1) % enemies.length];
  const restSec = breakSecondsFor(run.minutes) * (isLongBreak() ? 2 : 1);
  const restText = restSec >= 60 ? `${restSec / 60} 分钟` : `${restSec} 秒`;
  $('#nextFloorPreview').innerHTML = defeated
    ? `第 ${next} 层路线将在选择能力后出现 · 之后休息 ${restText}`
    : `当前怪物剩余 <b>${run.enemyHp}</b> 生命 · 选择能力后休息 ${restText}`;
}
function rerollRewards() {
  if (!run || run.rerollsLeft <= 0) return;
  run.rerollsLeft -= 1;
  const previous = Array.from($$('.reward-card')).map(c => c.dataset.id);
  showRewards(previous); playSound('reward'); toast('奖励已重抽，奶蛙帮你重新翻了翻');
  persist();
}
function pickReward(id) {
  if (!run) return;
  const reward = rewards.find(r => r.id === id);
  if (!reward || (run.build[id] || 0) >= reward.max) return;
  const defeated = run.enemyHp <= 0;
  const setKey = rewardSets[id];
  const setBefore = setCount(setKey);
  run.build[id] = (run.build[id] || 0) + 1;
  const setAfter = setCount(setKey);
  if (id === 'pomodoro') run.hp = Math.min(run.maxHp, run.hp + 8);
  if (id === 'ironwill') { run.maxHp += 20; run.hp = Math.min(run.maxHp, run.hp + 20); }
  if (id === 'flow') run.flow = true;
  playSound('reward');
  if (setBefore < 3 && setAfter >= 3) setTimeout(() => toast(`套装激活：${setDefs[setKey].name} 3 件`), 1200);
  if (setBefore < 5 && setAfter >= 5) setTimeout(() => toast(`套装质变：${setDefs[setKey].name} 5 件`), 2200);
  if (!defeated) {
    show('battle');
    enemyTurn();
    renderBuild();
    persist();
    $('#battleSpeech').textContent = `获得「${reward.name}」！${reward.desc}`;
    toast(`构筑更新：${reward.name}`);
    return;
  }
  run.floor += 1;
  run.enemyHp = 0; run.enemyMax = 0; run.opened = false;
  run.rerollsLeft = 1;
  run.awaitingRoute = true;
  run.route = null;
  run.mapOptions = null;
  showMap();
  $('#battleSpeech').textContent = `获得「${reward.name}」！${reward.desc}`;
  toast(`构筑更新：${reward.name}`);
}
function renderBuild() {
  const items = Object.entries(run.build);
  const total = items.reduce((n, [, v]) => n + v, 0);
  $('#buildCount').textContent = total + ' 件';

  // 共鸣条：激活（≥3 件）的套装数，集齐 3 套为满共鸣
  const activeSets = Object.keys(setDefs).filter(k => setCount(k) >= 3).length;
  const resonance = Math.min(activeSets, 3);
  $('#resonanceText').textContent = `${resonance} / 3`;
  $('#resonanceFill').style.width = `${resonance / 3 * 100}%`;

  // 圆形技能栏：每个已获得能力一枚发光技能球
  const rareColor = { '普通': '#9ba48f', '稀有': '#75d7b4', '史诗': '#c69cff', '传说': '#f3d84b' };
  const nodes = items.map(([id, n]) => {
    const r = rewards.find(x => x.id === id);
    const setKey = rewardSets[id];
    const def = setDefs[setKey];
    const color = def ? def.color : (rareColor[r.rare] || '#8bc34a');
    return `<div class="skill-node ${n > 1 ? 'stacked' : ''}" style="--skill-color:${color}" tabindex="0" aria-label="${r.name} ${n} 层">
      <div class="skill-orb"><span class="skill-glyph">${r.icon}</span>${n > 1 ? `<i class="skill-stack">×${n}</i>` : ''}</div>
      <span class="skill-name">${r.name}</span>
      <div class="skill-tip"><b>${r.name}${n > 1 ? ` ×${n}` : ''}</b><span>${r.desc}</span>${def ? `<em style="color:${def.color}">${def.name}套 · ${setCount(setKey)} 件</em>` : ''}</div>
    </div>`;
  }).join('');
  $('#skillGrid').innerHTML = nodes || '<p class="skill-empty">击败第一只拖延怪后，第一个技能会在这里点亮。</p>';

  // 套装徽章
  $('#setBadges').innerHTML = Object.entries(setDefs).map(([key, def]) => {
    const count = setCount(key);
    if (!count) return '';
    const active = count >= 3;
    const upgraded = count >= 5;
    return `<span class="set-badge ${active ? 'active' : ''} ${upgraded ? 'upgraded' : ''}" style="--set-color:${def.color}" title="${def.desc}"><i></i>${def.name} ${count}${upgraded ? '★' : active ? '✓' : ''}</span>`;
  }).join('');
}
function parseScoreIssue(issue) {
  if (!issue || issue.pull_request || !String(issue.title || '').startsWith(LB_TITLE_PREFIX)) return null;
  const m = String(issue.body || '').match(/<!--\s*naiwa-score\s*([\s\S]*?)\s*-->/);
  if (!m) return null;
  let d;
  try { d = JSON.parse(m[1]); } catch (_) { return null; }
  if (!d || !d.name) return null;
  const num = k => Math.max(0, Math.min(999999, Math.floor(Number(d[k]) || 0)));
  return {
    name: String(d.name).slice(0, 16), floor: num('floor'), minutes: num('minutes'),
    kills: num('kills'), combo: num('combo'), at: String(d.at || '').slice(0, 10), url: issue.html_url
  };
}
function normalizeJsEntry(d) {
  if (!d || typeof d !== 'object') return null;
  const num = k => Math.max(0, Math.min(999999, Math.floor(Number(d[k]) || 0)));
  const name = String(d.name || '').trim().slice(0, 16);
  if (!name) return null;
  const at = /^\d{4}-\d{2}-\d{2}$/.test(String(d.at || '')) ? d.at : localDate();
  const ts = Math.max(0, Math.min(9999999999999, Math.floor(Number(d.ts) || 0))) || Date.parse(at + 'T00:00:00') || 0;
  return { name, floor: num('floor'), minutes: num('minutes'), kills: num('kills'), combo: num('combo'), at, ts, url: '' };
}
function cachedLeaderboard() {
  try {
    const c = JSON.parse(localStorage.getItem(LB_CACHE_KEY) || 'null');
    if (c && Array.isArray(c.entries) && Date.now() - c.at < LB_TTL) return c.entries;
  } catch (_) {}
  return null;
}
async function timedFetch(url, options = {}, ms = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try { return await fetch(url, { ...options, signal: controller.signal }); }
  finally { clearTimeout(timer); }
}
async function loadLeaderboard(force) {
  if (lbLoading) return;
  const cached = cachedLeaderboard();
  if (!force && cached) { lbEntries = cached; renderLeaderboard(); return; }
  lbLoading = true;
  $('#lbStatus').classList.remove('error');
  $('#lbStatus').textContent = '正在读取共享榜单…';
  let loadedFromJson = false;
  // 主路径：JsonStorage 免登录共享榜单
  try {
    const res = await timedFetch(JS_GET, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || !Array.isArray(data.entries)) throw new Error('返回格式异常');
    lbEntries = data.entries.map(normalizeJsEntry).filter(Boolean);
    loadedFromJson = true;
  } catch (_) {
    // 备用路径：GitHub Issues 榜单
    try {
      const res = await timedFetch(LB_API, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error(res.status === 403 ? 'GitHub 公开接口暂时限流' : `读取失败（HTTP ${res.status}）`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('返回格式异常');
      lbEntries = data.map(parseScoreIssue).filter(Boolean);
      loadedFromJson = true;
    } catch (err) {
      renderLeaderboard();
      $('#lbStatus').classList.add('error');
      $('#lbStatus').textContent = `${err.message || '网络不可用'}。${lbEntries.length ? '下面显示的是上次缓存的榜单。' : '稍后再点「刷新榜单」重试。'}`;
      lbLoading = false;
      return;
    }
  }
  if (loadedFromJson) {
    try { localStorage.setItem(LB_CACHE_KEY, JSON.stringify({ at: Date.now(), entries: lbEntries })); } catch (_) {}
    renderLeaderboard();
  }
  lbLoading = false;
}
function renderLeaderboard() {
  const labels = { floor: '抵达层数', minutes: '专注分钟', kills: '击败数', combo: '最高连击' };
  const sorted = lbEntries.slice().sort((a, b) => (b[lbSort] - a[lbSort]) || (b.floor - a.floor) || (b.minutes - a.minutes) || (b.ts - a.ts));
  const nameCell = e => e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.name)}</a>` : esc(e.name);
  $('#lbRows').innerHTML = sorted.length ? sorted.slice(0, 50).map((e, i) => `<div class="lb-row"><span class="lb-rank">${i + 1}</span><span class="lb-name">${nameCell(e)}</span><span class="lb-num">${e.floor}</span><span class="lb-num">${e.minutes}</span><span class="lb-num">${e.kills}</span><span class="lb-num">${e.combo}</span><span class="lb-date">${esc(e.at)}</span></div>`).join('') : '<div class="lb-empty">还没有人提交成绩。<br>成为第一个把今晚写进榜单的奶蛙吧。</div>';
  $$('#lbSort button').forEach(b => b.classList.toggle('selected', b.dataset.sort === lbSort));
  $('#lbHomeCount').textContent = lbEntries.length ? `${lbEntries.length} 条成绩` : '点击加载';
  if (!$('#lbStatus').classList.contains('error')) $('#lbStatus').textContent = lbEntries.length ? `共 ${lbEntries.length} 条成绩 · 按「${labels[lbSort]}」排序 · 只显示前 50 名` : '榜单还是空的，等你来占第一行。';
}
function scorePayload() {
  const name = String($('#scoreName').value || '').trim().slice(0, 16) || '匿名奶蛙';
  const s = lastRunStats || { floor: save.best || 0, minutes: save.totalFocus || 0, kills: save.totalWins || 0, combo: 0 };
  const num = v => Math.max(0, Math.floor(Number(v) || 0));
  return { name, floor: num(s.floor), minutes: num(s.minutes), kills: num(s.kills), combo: num(s.combo), at: localDate() };
}
function scoreBody(d) {
  return `【奶蛙陪读 · 远征成绩】\n玩家：${d.name}\n抵达层数：${d.floor}\n专注分钟：${d.minutes}\n击败拖延怪：${d.kills}\n最高连击：${d.combo}\n提交日期：${d.at}\n\n<!-- naiwa-score ${JSON.stringify(d)} -->`;
}
function updateScorePreview() {
  const d = scorePayload();
  $('#scorePreview').textContent = `${d.name} · 第 ${d.floor} 层 · 专注 ${d.minutes} 分钟 · 击败 ${d.kills} · 连击 ${d.combo}\n${d.at}`;
}
function updateTokenStatus() {
  // 免登录模式：按钮始终可用，不再依赖令牌
  $('#autoSubmit').disabled = false;
  $('#autoSubmit').textContent = '一键上榜';
}
function openScoreDialog() {
  $('#scoreName').value = save.leaderName || '';
  $('#scoreSource').textContent = lastRunStats ? '数据取自刚刚结束的远征。' : '当前没有刚结束的远征，使用你的累计数据。';
  updateScorePreview();
  updateTokenStatus();
  $('#scoreDialog').showModal();
  setTimeout(() => $('#scoreName').focus(), 40);
}
async function submitToJsonStorage(d) {
  // 客户端频率限制：防止连点刷屏（服务端还有一道 IP 限频）
  const last = Number(localStorage.getItem(LB_COOLDOWN_KEY) || 0);
  const remain = LB_COOLDOWN_MS - (Date.now() - last);
  if (remain > 0) throw new Error(`上榜太频繁，请 ${Math.ceil(remain / 1000)} 秒后再试`);
  // 写入统一走服务端 Worker：读-改-写、去重、校验、密钥保管都在服务端完成
  // 手机浏览器/微信内置浏览器可能长时间挂起请求，加超时避免按钮永久卡在「正在上榜…」
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  let res;
  try {
    res = await fetch(LB_WORKER_SUBMIT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(d),
      signal: controller.signal
    });
  } catch (err) {
    if (err && err.name === 'AbortError') throw new Error('连接榜单服务超时，请检查网络后重试；也可展开「备用：发布到 GitHub」手动上榜');
    throw new Error('网络连接失败，请检查网络后重试');
  }
  let data = {};
  try {
    data = await Promise.race([
      res.json(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 8000))
    ]);
  } catch (_) {
    if (res.ok) data = {};
    else throw new Error(`上榜失败（HTTP ${res.status}），请稍后重试`);
  } finally {
    clearTimeout(timeout);
  }
  if (res.status === 429) throw new Error(`上榜太频繁，请 ${data.wait || 60} 秒后再试`);
  if (!res.ok) {
    const map = {
      BAD_ORIGIN: '来源校验未通过', STALE: '请求已过期，请重试', BAD_ENTRY: '成绩数据不合法',
      TOO_FAST: '上榜太频繁', SERVER_NOT_CONFIGURED: '榜单服务未配置好', BUSY: '榜单繁忙，请稍后再试'
    };
    throw new Error(map[data.error] || `上榜失败（HTTP ${res.status}），请稍后重试`);
  }
  localStorage.setItem(LB_COOLDOWN_KEY, String(Date.now()));
}
async function autoSubmitScore() {
  const d = scorePayload();
  d.ts = Date.now();
  save.leaderName = d.name; persist();
  const btn = $('#autoSubmit');
  btn.disabled = true; btn.textContent = '正在上榜…';
  try {
    await submitToJsonStorage(d);
    try { localStorage.removeItem(LB_CACHE_KEY); } catch (_) {}
    // 先把刚提交的成绩放进列表，弱网下刷新请求再慢也不会看起来像没上榜
    lbEntries = [d, ...lbEntries.filter(e => !(
      e.name === d.name && e.at === d.at && e.floor === d.floor &&
      e.minutes === d.minutes && e.kills === d.kills && e.combo === d.combo
    ))];
    renderLeaderboard();
    $('#scoreDialog').close();
    toast(`成绩已上榜！${d.name} 已加入榜单`);
    await loadLeaderboard(true);
  } catch (err) {
    toast(err.message || '发布失败，请检查网络');
    btn.disabled = false; btn.textContent = '一键上榜';
  }
}
async function copyScoreText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  } catch (_) { return false; }
}
function endRun() {
  if (!run) return;
  if (timerId) clearInterval(timerId);
  timerId = null; localStorage.removeItem('focusEnd'); localStorage.removeItem('focusPaused');
  timerPaused = false; pausedRemaining = 0; timerEndAt = 0;
  document.title = '深夜自习室 · 奶蛙陪读';
  const today = localDate();
  if (run.focusMinutes > 0 && save.lastStudy !== today) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    save.streak = save.lastStudy === localDate(y) ? (save.streak || 0) + 1 : 1;
    save.lastStudy = today;
  }
  const newBadges = checkBadges();
  const exhausted = run.hp <= 0;
  save.activeRun = null; persist();
  $('#resultMascot').innerHTML = mascotMarkup(run.focusMinutes && !exhausted ? 'cheer' : 'sad');
  $('#resultEyebrow').textContent = exhausted ? '斗志耗尽 · 本次远征结束' : run.focusMinutes ? '本次远征结束 · 真实进度已保存' : '本次远征结束';
  $('#resultTitle').textContent = exhausted ? '斗志耗尽了，先休息一下。' : run.focusMinutes ? (run.kills >= 5 ? '你比拖延症更强。' : '今晚的你，真的很不错。') : '先坐下来，就值得骄傲。';
  $('#resultDesc').textContent = exhausted ? '提前结算会按剩余分钟扣斗志。下次可以从更短的回合开始，或者先升级基础斗志再来。' : run.focusMinutes ? `“${run.task}”留下了真实进度。奶蛙把每一次专注都记在了手账里，明天也一起吧。` : '远征可以暂时搁置，但奶蛙会在这里等你。下次从一个短回合开始也很好。';
  $('#statFocus').textContent = Math.round(run.focusMinutes * 10) / 10;
  $('#statFloor').textContent = run.kills;
  $('#statDust').textContent = run.dust;
  $('#statCombo').textContent = run.maxCombo;
  $('#resultBadges').innerHTML = newBadges.map(b => `<span class="new-badge">新纪念章 · ${b.name}</span>`).join('');
  const done = dailyQuestDefs.filter(q => (save.daily[q.metric] || 0) >= q.target).length;
  $('#resultDaily').innerHTML = `完成 <b>${run.completedFocus}</b> 轮番茄 · 休息 <b>${Math.round(run.breakMinutes * 10) / 10}</b> 分钟 · 今日委托 <b>${done}/3</b> · 奶蛙等级 <b>Lv.${levelFor(save.totalFocus)}</b>`;
  lastRunStats = { floor: run.floor, minutes: Math.round(run.focusMinutes), kills: run.kills, combo: run.maxCombo };
  show('result'); refreshMeta();
  if (run.focusMinutes) { confetti(34); playSound('victory'); }
  run = null;
  settling = false;
}
function openJournal() {
  $('#journalFocus').textContent = save.totalFocus || 0;
  $('#journalBest').textContent = save.best || 0;
  $('#journalStreak').textContent = save.streak || 0;
  $('#journalWins').textContent = save.totalWins || 0;
  $('#badgeGrid').innerHTML = badgeDefs.map(b => `<div class="badge ${save.badges.includes(b.id) ? 'unlocked' : ''}"><span class="badge-icon">${b.icon}</span><b>${b.name}</b><small>${b.desc}</small></div>`).join('');
  const notes = save.reflections.slice(0, 5);
  $('#reflectionLog').innerHTML = notes.length ? notes.map(note => `<div class="reflect-note"><b>${esc(note.learned || '（只记了一个疑问）')}</b>${note.question ? `疑问：${esc(note.question)}<br>` : ''}<small>${esc(note.date)} · ${esc(note.task)}</small></div>`).join('') : '<p class="reflect-empty">完成一次完整专注后，可以写下这一轮学到了什么。</p>';
  $('#journal').showModal();
}

$('#startBtn').onclick = () => { show('setup'); beep(520, .08); };
$('#continueBtn').onclick = () => { if (save.activeRun) { run = hydrateRun(save.activeRun); run.awaitingRoute ? showMap() : loadBattle(); } };
$('#beginRun').onclick = newRun;
$('#focusBtn').onclick = () => startTimer();
$('#pauseBtn').onclick = pauseTimer;
$('#editTaskBtn').onclick = openTaskDialog;
$('#saveNextTask').onclick = () => { if (applyNextTask($('#nextTaskInput').value)) $('#nextTaskInput').value = run.task; };
$('#nextTaskInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#saveNextTask').click(); } });
$('#cancelTaskDialog').onclick = () => $('#taskDialog').close();
$('#confirmTaskDialog').onclick = () => { if (applyNextTask($('#taskDialogInput').value)) $('#taskDialog').close(); };
$('#taskDialogInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#confirmTaskDialog').click(); } });
$('#giveUpFocus').onclick = () => run && run.phase === 'break' ? finishBreak(true) : finishFocus(true);
$('#mapQuit').onclick = () => { if (confirm('结束本次远征？已完成的专注、灵感和纪念章都会保留。')) endRun(); };
$('#saveReflect').onclick = () => finishReflection(false);
$('#skipReflect').onclick = () => finishReflection(true);
$('#reflectDialog').addEventListener('cancel', e => { e.preventDefault(); finishReflection(true); });
$('#quitBtn').onclick = () => { if (confirm('结束本次远征？已完成的专注、灵感和纪念章都会保留。')) endRun(); };
$('#againBtn').onclick = () => show('setup');
$('#rerollBtn').onclick = rerollRewards;
$('#soundBtn').onclick = () => { save.sound = !save.sound; persist(); refreshMeta(); if (save.sound) beep(660, .1); toast(save.sound ? '声音已开启' : '声音已关闭'); };
$('#journalBtn').onclick = openJournal;
$('#openJournalHome').onclick = openJournal;
$('#checkinBtn').onclick = doCheckin;
$('#changelogBtn').onclick = () => openChangelog();
$('#closeChangelog').onclick = () => $('#changelogDialog').close();
$('#changelogOk').onclick = () => $('#changelogDialog').close();
$('#collectionHomeBtn').onclick = () => { show('collection'); renderCollection(); };
$('#petsHomeBtn').onclick = () => { show('pets'); renderPets(); };
$('#upgradeHomeBtn').onclick = () => { show('upgrade'); renderUpgrades(); };
$('#closeSlot').onclick = () => $('#slotDialog').close();
$('#clearSlot').onclick = () => {
  save.collectionSlots.equipped[slotEditing] = null;
  persist(); refreshMeta(); renderCollection(); $('#slotDialog').close(); toast('已卸下助战收藏');
};
$('#draw1').onclick = () => drawCards(1);
$('#draw10').onclick = () => drawCards(10);
$('#closeGacha').onclick = () => $('#gachaDialog').close();
$('#closeItem').onclick = () => $('#itemDialog').close();
$('#synthBtn').onclick = synthesizeStar;
$('#leaderboardHomeBtn').onclick = () => { if (!ENABLE_LEADERBOARD) return; show('leaderboard'); loadLeaderboard(); };
$('#resultLeaderboardBtn').onclick = () => { if (!ENABLE_LEADERBOARD) return; show('leaderboard'); loadLeaderboard(); };
$('#lbRefresh').onclick = () => loadLeaderboard(true);
$('#lbSubmit').onclick = openScoreDialog;
$('#closeScore').onclick = () => $('#scoreDialog').close();
$('#scoreName').addEventListener('input', updateScorePreview);
$('#autoSubmit').onclick = autoSubmitScore;
$$('#lbSort button').forEach(b => b.onclick = () => { lbSort = b.dataset.sort; renderLeaderboard(); });
$('#openScore').onclick = () => {
  const d = scorePayload();
  save.leaderName = d.name; persist();
  const title = `${LB_TITLE_PREFIX} ${d.name} · 第${d.floor}层 · ${d.minutes}分钟`;
  const url = `https://github.com/${LB_REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(scoreBody(d))}`;
  window.open(url, '_blank', 'noopener');
  $('#scoreDialog').close();
  toast('已打开 GitHub 发布页，发布 Issue 后即可上榜');
};
$('#copyScore').onclick = async () => {
  const d = scorePayload();
  save.leaderName = d.name; persist();
  const ok = await copyScoreText(scoreBody(d));
  toast(ok ? '成绩内容已复制，可粘贴到 GitHub Issue' : '复制失败，请手动选择预览内容');
};
$$('#rarityFilters button').forEach(btn => btn.onclick = () => { collectionFilter = btn.dataset.rarity; renderCollection(); });
$('#petDraw1').onclick = () => drawPets(1);
$('#petDraw5').onclick = () => drawPets(5);
$('#closePetResult').onclick = () => $('#petResultDialog').close();
$('#closePet').onclick = () => $('#petDialog').close();
$('#equipPet').onclick = equipPet;
$('#unequipPet').onclick = unequipPet;
$$('#petRarityFilters button').forEach(btn => btn.onclick = () => { petFilter = btn.dataset.rarity; renderPets(); });
$('#closeJournal').onclick = () => $('#journal').close();
$('#journal').addEventListener('click', e => { if (e.target === $('#journal')) { const r = $('#journal').getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) $('#journal').close(); } });
$('#patBtn').onclick = () => {
  const lines = ['奶蛙：再摸就要更努力学习了哦。', '奶蛙：嘿嘿，收到你的鼓励！', '奶蛙：这一下摸头，换算成 1 点好心情。', '奶蛙：别光摸我，快来专注！', '奶蛙：捧腹大笑！你一定能行。'];
  $('#battleSpeech').textContent = lines[Math.floor(Math.random() * lines.length)];
  mascotReact('#battleMascot', Math.random() > .5 ? 'wink' : 'cheer');
  playSound('pat');
};
$$('[data-go]').forEach(b => b.onclick = () => { show(b.dataset.go); refreshMeta(); });
// 底部 Tab 导航：复用首页入口逻辑；从专注流程页切走时静默暂停计时，防止挂后台刷分
$$('#bottomNav .tab').forEach(tab => {
  tab.onclick = () => {
    const target = tab.dataset.tab;
    if (currentScreen === 'battle' && target !== 'focus' && run && timerId && !settling) pauseTimer(true);
    if (target === 'home') { show('home'); refreshMeta(); beep(440, .06); }
    else if (target === 'collection') $('#collectionHomeBtn').click();
    else if (target === 'pets') $('#petsHomeBtn').click();
    else if (target === 'upgrade') $('#upgradeHomeBtn').click();
    else if (target === 'focus') {
      if (save.activeRun) { run = hydrateRun(save.activeRun); run.awaitingRoute ? showMap() : loadBattle(); }
      else { show('setup'); beep(520, .08); }
    }
  };
});
$$('[data-task]').forEach(b => b.onclick = () => { $('#taskInput').value = b.dataset.task; $('#setupSpeech').textContent = '目标设定好了。奶蛙说：这次真的可以开始。'; });
$$('[data-min]').forEach(b => b.onclick = () => {
  $$('[data-min]').forEach(x => x.classList.remove('selected'));
  b.classList.add('selected'); selectedMin = +b.dataset.min;
  $('#durationEstimate').textContent = `约 ${selectedMin} 分钟 / 回合`;
  const rest = breakSecondsFor(selectedMin);
  $('#breakEstimate').textContent = `专注 ${selectedMin} 分钟 → 休息 ${rest >= 60 ? rest / 60 + ' 分钟' : rest + ' 秒'}`;
  playSound('click');
});
$$('[data-mode]').forEach(b => b.onclick = () => {
  $$('[data-mode]').forEach(x => x.classList.remove('selected'));
  b.classList.add('selected'); selectedMode = b.dataset.mode;
  $('#setupSpeech').textContent = selectedMode === 'chill' ? '轻松模式已就位。先完成，再完美。' : '深度模式已就位。灵感更多，奶蛙相信你。';
  playSound('click');
});
document.addEventListener('keydown', e => {
  if (currentScreen !== 'reward' || $('#journal').open) return;
  if (['1', '2', '3'].includes(e.key)) {
    const card = $$('.reward-card')[Number(e.key) - 1];
    if (card) card.click();
  }
});
window.addEventListener('beforeunload', () => {
  // 关闭/刷新页面时若正在计时，静默暂停，剩余时间写入存档，禁止后台补算
  if (run && timerId && !settling) pauseTimer(true);
  if (run) { save.activeRun = hydrateRun(run); persist(); }
  if (timerId) clearInterval(timerId);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    // 切到后台立即暂停，回来后需手动点「继续」，后台时间不计入专注
    if (run && timerId && !settling) pauseTimer(true);
    return;
  }
  if (currentScreen === 'battle' && !timerId && run && !settling) {
    if (timerPaused) renderPausedTimer(); else updateForecast();
  }
});

if (!ENABLE_LEADERBOARD) {
  ['#leaderboardHomeBtn', '#resultLeaderboardBtn'].forEach(sel => {
    const el = $(sel);
    if (el) el.style.display = 'none';
  });
}
setMascots('happy');
buildPetWheel();
const bootLeaderboard = cachedLeaderboard();
if (bootLeaderboard) lbEntries = bootLeaderboard;
renderLeaderboard();
refreshMeta();
syncBottomNav('home');
checkBadges();
// 首次进入或版本更新后自动弹出更新公告
if (save.seenVersion !== APP_VERSION) setTimeout(() => openChangelog(), 500);
