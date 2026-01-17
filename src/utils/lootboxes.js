// Lootbox rarities with drop rates (normalized to sum to 1)
const lootboxes = {
  GODLY: {
    emoji: '🟢',
    alias: 'g',
    color: '0x00FF00',
    dropRate: 0.25,
    itemRange: { min: 100, max: 150 },
  },
  UNGODLY: {
    emoji: '🔵',
    alias: 'ug',
    color: '0x0000FF',
    dropRate: 0.20,
    itemRange: { min: 200, max: 450 },
  },
  PURITY: {
    emoji: '⚪',
    alias: 'p',
    color: '0xFFFFFF',
    dropRate: 0.15,
    itemRange: { min: 500, max: 600 },
  },
  ETERNAL: {
    emoji: '🟣',
    alias: 'et',
    color: '0x800080',
    dropRate: 0.12,
    itemRange: { min: 670, max: 1000 },
  },
  GALAXY: {
    emoji: '🌌',
    alias: 'gx',
    color: '0x4B0082',
    dropRate: 0.10,
    itemRange: { min: 1500, max: 2500 },
  },
  NEBULA: {
    emoji: '💠',
    alias: 'n',
    color: '0xFF00FF',
    dropRate: 0.08,
    itemRange: { min: 4000, max: 4500 },
  },
  VOID: {
    emoji: '⬛',
    alias: 'v',
    color: '0x1a1a1a',
    dropRate: 0.05,
    itemRange: { min: 5000, max: 6000 },
  },
  TIMELESS: {
    emoji: '⏳',
    alias: 't',
    color: '0xFFA500',
    dropRate: 0.03,
    itemRange: { min: 6700, max: 6900 },
  },
  ETHEREAL: {
    emoji: '✨',
    alias: 'eh',
    color: '0xFFFF00',
    dropRate: 0.02,
    itemRange: { min: 7777, max: 9999 },
  },
};

function getRandomLootbox() {
  const rand = Math.random();
  let chance = 0;

  const rarities = ['ETHEREAL', 'TIMELESS', 'VOID', 'NEBULA', 'GALAXY', 'ETERNAL', 'PURITY', 'UNGODLY', 'GODLY'];
  for (const rarity of rarities) {
    chance += lootboxes[rarity].dropRate;
    if (rand <= chance) {
      return rarity;
    }
  }
  return 'GODLY';
}

function getLootboxByRarityOrAlias(input) {
  const upper = input.toUpperCase();
  if (lootboxes[upper]) return upper;

  // Check by alias
  for (const [key, box] of Object.entries(lootboxes)) {
    if (box.alias === input.toLowerCase()) {
      return key;
    }
  }
  return null;
}

function openLootbox(rarity) {
  const box = lootboxes[rarity];
  const itemCount = Math.floor(Math.random() * (box.itemRange.max - box.itemRange.min + 1)) + box.itemRange.min;

  // Generate items: cookies, heart shards, and pets
  const items = {
    cookies: 0,
    heartShards: 0,
    pets: {},
  };

  const petTypes = ['A', 'B', 'C', 'D'];
  let remaining = itemCount;

  // 40% cookies, 30% heart shards, 30% pets
  items.cookies = Math.floor(remaining * 0.40);
  remaining -= items.cookies;

  items.heartShards = Math.floor(remaining * 0.43); // 30% of total
  remaining -= items.heartShards;

  // Distribute remaining as pets
  while (remaining > 0) {
    const petType = petTypes[Math.floor(Math.random() * petTypes.length)];
    items.pets[petType] = (items.pets[petType] || 0) + 1;
    remaining--;
  }

  return items;
}

module.exports = {
  lootboxes,
  getRandomLootbox,
  getLootboxByRarityOrAlias,
  openLootbox,
};
