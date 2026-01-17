const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const User = require('../database/models/User');
const { getEmojiString } = require('../utils/emojis');
const db = require('../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('inv')
    .setDescription('View your inventory'),
  async execute(interaction) {
    try {
      const userId = interaction.user.id;

      // Get or create user
      await User.getOrCreate(userId);

      // Get inventory
      const inventory = await User.getInventory(userId);

      // Get user stats
      const stats = await new Promise((resolve, reject) => {
        db.get('SELECT coins, xp FROM users WHERE userId = ?', [userId], (err, row) => {
          if (err) return reject(err);
          resolve(row || { coins: 0, xp: 0 });
        });
      });

      // Build inventory display
      let itemsDisplay = '';
      const lootboxes = {};
      let hasItems = false;

      for (const item of inventory) {
      hasItems = true;
      if (item.itemType === 'COOKIE') {
        itemsDisplay += `${getEmojiString('COOKIE')} **Cookies**: ${item.amount.toLocaleString()}\n`;
      } else if (item.itemType === 'HEART_SHARD') {
        itemsDisplay += `${getEmojiString('HEART_SHARD')} **Heart Shards**: ${item.amount.toLocaleString()}\n`;
      } else {
        // It's a lootbox
        if (!lootboxes[item.itemType]) {
          lootboxes[item.itemType] = 0;
        }
        lootboxes[item.itemType] += item.amount;
      }
    }

    // Add lootboxes to display
    for (const [rarity, amount] of Object.entries(lootboxes)) {
      itemsDisplay += `${getEmojiString(rarity)} **${rarity}**: ${amount.toLocaleString()}\n`;
    }

    if (!hasItems && Object.keys(lootboxes).length === 0) {
      itemsDisplay = '*Empty*';
    }

    const embed = new EmbedBuilder()
      .setColor(0x4169E1)
      .setTitle(`${interaction.user.username}'s Inventory`)
      .addFields(
        { name: '💰 Coins', value: `**${stats.coins.toLocaleString()}**`, inline: true },
        { name: '⭐ XP', value: `**${stats.xp.toLocaleString()}**`, inline: true }
      )
      .addFields(
        { name: '📦 Items', value: itemsDisplay }
      )
      .setThumbnail(interaction.user.displayAvatarURL())
      .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      console.error('inv command error:', error);
      await interaction.reply({ content: '❌ Error loading inventory!', ephemeral: true });
    }
  },
};
