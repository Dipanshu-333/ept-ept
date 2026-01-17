const { SlashCommandBuilder } = require('discord.js');
const { getRandomMonster } = require('../utils/monsters');
const { getRandomLootbox } = require('../utils/lootboxes');
const { getEmojiString } = require('../utils/emojis');
const User = require('../database/models/User');
const Cooldown = require('../database/models/Cooldown');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('hunt')
    .setDescription('Hunt for monsters and earn coins and XP')
    .addStringOption(option =>
      option
        .setName('type')
        .setDescription('Hunt type (leave empty for normal, or type "h" for hardmode)')
        .setRequired(false)
        .addChoices(
          { name: 'Normal', value: 'normal' },
          { name: 'Hardmode (h)', value: 'h' }
        )
    ),
  cooldown: 3, // 3 seconds cooldown
  async execute(interaction) {
    const userId = interaction.user.id;

    // Check hunt cooldown
    const huntCooldown = await Cooldown.getHuntCooldown(userId);
    if (huntCooldown) {
      return await interaction.reply({
        content: `⏳ You're on hunt cooldown! Try again in **${huntCooldown}** second${huntCooldown > 1 ? 's' : ''}.`,
        ephemeral: true
      });
    }

    // Set hunt cooldown
    await Cooldown.setHuntCooldown(userId);

    const huntType = interaction.options.getString('type') || 'normal';
    const isHardmode = huntType === 'h';
    const mode = isHardmode ? 'hard' : 'normal';

    const monster = getRandomMonster();
    const coins = monster.coins[mode];
    const xp = monster.xp[mode];
    const hpLost = Math.floor(Math.random() * (monster.hp[mode] * 0.3));
    const maxHP = monster.hp[mode] * 100;
    const remainingHP = maxHP - hpLost;

    // Add coins and XP to user
    await User.getOrCreate(userId);
    await User.addCoins(userId, coins);
    await User.addXP(userId, xp);

    // Determine lootbox drop
    let lootboxMessage = '';
    const lootboxChance = Math.random();
    if (lootboxChance < 0.35) {
      const lootboxRarity = getRandomLootbox();
      const { lootboxes } = require('../utils/lootboxes');
      const box = lootboxes[lootboxRarity];
      await User.addItem(userId, lootboxRarity);
      const emoji = getEmojiString(lootboxRarity);
      lootboxMessage = `\n${emoji} You obtained: **${lootboxRarity}** lootbox!`;
    }

    const modeText = isHardmode ? ' (but stronger)' : '';
    const response = `${interaction.user.username} found and killed a ${monster.emoji} **${monster.name}**${modeText}\n`;
    const earnText = `Earned **${coins.toLocaleString()}** coins and **${xp.toLocaleString()}** XP\n`;
    const hpText = `Lost **${hpLost}** HP, remaining HP is **${remainingHP.toLocaleString()}/${maxHP.toLocaleString()}**${lootboxMessage}`;

    await interaction.reply(`${response}${earnText}${hpText}`);
  },
};
