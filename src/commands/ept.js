const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ept')
    .setDescription('Check basic bot info'),
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x4169E1)
      .setTitle('🎮 EPT Bot')
      .setDescription('An RPG-style Discord bot for hunting, loot, and adventure!')
      .addFields(
        { name: '📜 Commands', value: '/hunt - Hunt monsters\n/open - Open lootboxes\n/ept - Bot info', inline: false }
      )
      .setFooter({ text: 'Ready for adventure?' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
