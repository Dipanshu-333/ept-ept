const { InteractionType } = require('discord.js');
const Cooldown = require('../database/models/Cooldown');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction) {
    // Global cooldown check (1 second)
    const globalCooldown = await Cooldown.getGlobalCooldown(interaction.user.id);
    if (globalCooldown) {
      if (interaction.type === InteractionType.ApplicationCommand) {
        return await interaction.reply({ 
          content: `⏳ You're using commands too fast! Wait **${globalCooldown}** second${globalCooldown > 1 ? 's' : ''}.`, 
          ephemeral: true 
        });
      }
      return;
    }

    await Cooldown.setGlobalCooldown(interaction.user.id, 1); // 1 second global cooldown

    if (interaction.type === InteractionType.ApplicationCommand) {
      const command = interaction.client.commands.get(interaction.commandName);

      if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
      }

      try {
        await command.execute(interaction);
      } catch (error) {
        console.error(error);
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({ content: '❌ There was an error while executing this command!', ephemeral: true });
        } else {
          await interaction.reply({ content: '❌ There was an error while executing this command!', ephemeral: true });
        }
      }
    }
  },
};
