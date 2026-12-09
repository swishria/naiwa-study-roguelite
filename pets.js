/* 十二生肖陪读宠物 · 数据配置 */
window.NAIWA_PET_RARITY = {
  N: { name: '普通', prob: 50, color: '#8fa6b8', starCost: 2 },
  R: { name: '稀有', prob: 30, color: '#62b5e5', starCost: 2 },
  SR: { name: '史诗', prob: 15, color: '#b98bf0', starCost: 3 },
  SSR: { name: '传说', prob: 5, color: '#f2c14e', starCost: 3 }
};

window.NAIWA_PETS = [
  { no: 1, file: '001.webp', name: '仓鼠小算盘', zodiac: '鼠', rarity: 'N', tag: '勤勉', desc: '把零碎的五分钟也算进进度里，聚少成多。', buff: { hp: 2, atk: 0, dust: .03 } },
  { no: 2, file: '002.webp', name: '慢牛稳稳', zodiac: '牛', rarity: 'R', tag: '安稳', desc: '不抢跑，也不放弃。一步一步踩实今天的进度。', buff: { hp: 4, atk: 0, dust: .02 } },
  { no: 3, file: '003.webp', name: '下山虎', zodiac: '虎', rarity: 'SSR', tag: '冲刺', desc: '一声虎啸把拖延怪吓退，最适合冲最后一道题。', buff: { hp: 5, atk: .03, dust: .06 } },
  { no: 4, file: '004.webp', name: '月宫兔', zodiac: '兔', rarity: 'N', tag: '温柔', desc: '安静坐在桌角，提醒你放松肩膀、慢慢呼吸。', buff: { hp: 3, atk: 0, dust: .02 } },
  { no: 5, file: '005.webp', name: '云端小龙', zodiac: '龙', rarity: 'SSR', tag: '传说', desc: '传说中的专注守护者，灵感像云一样围绕着你。', buff: { hp: 6, atk: .04, dust: .08 } },
  { no: 6, file: '006.webp', name: '灵蛇先生', zodiac: '蛇', rarity: 'SR', tag: '灵感', desc: '悄悄把思路绕成一条捷径，难题忽然有了入口。', buff: { hp: 3, atk: .01, dust: .06 } },
  { no: 7, file: '007.webp', name: '追风马', zodiac: '马', rarity: 'R', tag: '冲刺', desc: '进入状态就不要停下，连击会替你跑完这段路。', buff: { hp: 2, atk: .02, dust: .03 } },
  { no: 8, file: '008.webp', name: '趴趴羊', zodiac: '羊', rarity: 'N', tag: '安稳', desc: '累了就趴一会儿，休息也是远征的一部分。', buff: { hp: 3, atk: 0, dust: .02 } },
  { no: 9, file: '009.webp', name: '机灵猴', zodiac: '猴', rarity: 'SR', tag: '机灵', desc: '换个角度想，卡住的知识点突然就松动了。', buff: { hp: 3, atk: .02, dust: .05 } },
  { no: 10, file: '010.webp', name: '晨光鸡', zodiac: '鸡', rarity: 'R', tag: '勤勉', desc: '第一个打开笔记的人，往往也是最早收工的人。', buff: { hp: 2, atk: .01, dust: .04 } },
  { no: 11, file: '011.webp', name: '守夜犬', zodiac: '狗', rarity: 'R', tag: '守护', desc: '你只管往前走，它替你守着手机和杂念。', buff: { hp: 4, atk: .01, dust: .02 } },
  { no: 12, file: '012.webp', name: '睡睡猪', zodiac: '猪', rarity: 'N', tag: '安乐', desc: '提醒你：好好睡觉，明天的专注才更有力气。', buff: { hp: 4, atk: 0, dust: .01 } }
];
