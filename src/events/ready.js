const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { loadGuildEmojis } = require('../utils/emojis');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`✅ Bot logged in as ${client.user.tag}`);

    // Load guild emojis
    if (process.env.GUILD_ID) {
      const guild = await client.guilds.fetch(process.env.GUILD_ID);
      if (guild) {
        await loadGuildEmojis(guild);
        console.log('✅ Guild emojis loaded');
      }
    }

    // Register slash commands
    const commands = [];
    const commandsPath = path.join(__dirname, '..', 'commands');
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
      const filePath = path.join(commandsPath, file);
      const command = require(filePath);
      if (command.data) {
        commands.push(command.data.toJSON());
      }
    }

    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

    try {
      console.log(`Started refreshing ${commands.length} application (/) commands.`);

      // Register commands in guild for faster testing
      if (process.env.GUILD_ID) {
        await rest.put(
          Routes.applicationGuildCommands(client.user.id, process.env.GUILD_ID),
          { body: commands },
        );
        console.log(`✅ Successfully reloaded ${commands.length} application (/) commands in guild.`);
      } else {
        // Fallback to global registration
        await rest.put(
          Routes.applicationCommands(client.user.id),
          { body: commands },
        );
        console.log(`✅ Successfully reloaded ${commands.length} application (/) commands globally.`);
      }
    } catch (error) {
      console.error(error);
    }
  },
};
