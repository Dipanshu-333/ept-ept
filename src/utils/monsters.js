// Monster data with emojis, coins, XP, and HP
const monsters = [
  {
    name: 'DULLAHAN',
    emoji: '🎃',
    coins: { normal: 6655, hard: 13310 },
    xp: { normal: 2813870, hard: 5627740 },
    hp: { normal: 50, hard: 100 },
  },
  {
    name: 'WEREWOLF',
    emoji: '🐺',
    coins: { normal: 5200, hard: 10400 },
    xp: { normal: 2200000, hard: 4400000 },
    hp: { normal: 45, hard: 90 },
  },
  {
    name: 'VAMPIRE',
    emoji: '🧛',
    coins: { normal: 7100, hard: 14200 },
    xp: { normal: 3100000, hard: 6200000 },
    hp: { normal: 55, hard: 110 },
  },
  {
    name: 'DRAGON',
    emoji: '🐉',
    coins: { normal: 9500, hard: 19000 },
    xp: { normal: 4500000, hard: 9000000 },
    hp: { normal: 70, hard: 140 },
  },
  {
    name: 'SKELETON',
    emoji: '💀',
    coins: { normal: 3200, hard: 6400 },
    xp: { normal: 1500000, hard: 3000000 },
    hp: { normal: 30, hard: 60 },
  },
  {
    name: 'GHOST',
    emoji: '👻',
    coins: { normal: 4100, hard: 8200 },
    xp: { normal: 1900000, hard: 3800000 },
    hp: { normal: 35, hard: 70 },
  },
  {
    name: 'BASILISK',
    emoji: '🐍',
    coins: { normal: 8200, hard: 16400 },
    xp: { normal: 3800000, hard: 7600000 },
    hp: { normal: 65, hard: 130 },
  },
];

function getRandomMonster() {
  return monsters[Math.floor(Math.random() * monsters.length)];
}

function getMonsterByName(name) {
  return monsters.find(m => m.name.toLowerCase() === name.toLowerCase());
}

module.exports = {
  monsters,
  getRandomMonster,
  getMonsterByName,
};
