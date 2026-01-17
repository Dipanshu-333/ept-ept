const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getLootboxByRarityOrAlias, openLootbox, lootboxes } = require('../utils/lootboxes');
const { getEmojiString } = require('../utils/emojis');
const User = require('../database/models/User');
const Pet = require('../database/models/Pet');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('use')
    .setDescription('Open a lootbox to get items')
    .addStringOption(option =>
      option
        .setName('rarity')
        .setDescription('Lootbox rarity or alias (g, ug, p, et, gx, n, v, t, eh)')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option
        .setName('amount')
        .setDescription('Number of lootboxes to open (1-50)')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(50)
    ),
  async execute(interaction) {
    try {
      const userId = interaction.user.id;
      const rarityInput = interaction.options.getString('rarity');
      const amount = interaction.options.getInteger('amount');

      // Get rarity by name or alias
      const rarity = getLootboxByRarityOrAlias(rarityInput);
      if (!rarity) {
        return await interaction.reply({
          content: '❌ Invalid lootbox rarity! Use: g, ug, p, et, gx, n, v, t, eh',
          ephemeral: true
        });
      }

      // Check if user has enough lootboxes
      await User.getOrCreate(userId);
      const inventory = await User.getInventory(userId);
      const lootboxItem = inventory.find(i => i.itemType === rarity);

      if (!lootboxItem || lootboxItem.amount < amount) {
        const has = lootboxItem?.amount || 0;
        return await interaction.reply({
          content: `❌ You only have ${has}x ${rarity} lootboxes but need ${amount}!`,
          ephemeral: true
        });
      }

      // Remove lootboxes from inventory
      await User.removeItem(userId, rarity, amount);

      const box = lootboxes[rarity];
      let totalItems = { cookies: 0, heartShards: 0, pets: {} };

      // Open lootboxes
      for (let i = 0; i < amount; i++) {
        const items = openLootbox(rarity);
        totalItems.cookies += items.cookies;
        totalItems.heartShards += items.heartShards;

        // Add pets
        for (const [petType, count] of Object.entries(items.pets)) {
          totalItems.pets[petType] = (totalItems.pets[petType] || 0) + count;
          for (let j = 0; j < count; j++) {
            await Pet.createPet(userId, petType, 1, []);
          }
        }
      }

      // Add items to inventory
      if (totalItems.cookies > 0) {
        await User.addItem(userId, 'COOKIE', totalItems.cookies);
      }
      if (totalItems.heartShards > 0) {
        await User.addItem(userId, 'HEART_SHARD', totalItems.heartShards);
      }

      // Build embed response
      let petDetails = '';
      if (Object.keys(totalItems.pets).length > 0) {
        petDetails = '\n🐾 **Pets:**\n';
        for (const [petType, count] of Object.entries(totalItems.pets)) {
          petDetails += `  Type ${petType}: ${count}\n`;
        }
      }

      const emoji = getEmojiString(rarity);
      const embed = new EmbedBuilder()
        .setColor(box.color)
        .setTitle(`${emoji} Opened ${amount}x ${rarity} Lootbox${amount > 1 ? 'es' : ''}`)
        .setDescription(`✨ Loot from ${amount} ${rarity} lootbox${amount > 1 ? 'es' : ''}:`)
        .addFields(
          { name: `${getEmojiString('COOKIE')} Cookies`, value: `**${totalItems.cookies.toLocaleString()}**`, inline: true },
          { name: `${getEmojiString('HEART_SHARD')} Heart Shards`, value: `**${totalItems.heartShards.toLocaleString()}**`, inline: true }
        )
        .setFooter({ text: `Opened by ${interaction.user.username}` })
        .setTimestamp();

      if (petDetails) {
        embed.addFields({ name: '🐾 Pets Obtained', value: petDetails });
      }

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      console.error('use command error:', error);
      await interaction.reply({ content: `❌ Error opening lootbox!\n\`\`\`${error.message}\`\`\``, ephemeral: true });
    }
  },
};
