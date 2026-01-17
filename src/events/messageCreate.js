const Cooldown = require('../database/models/Cooldown');

const PREFIX = 'ept ';

module.exports = {
  name: 'messageCreate',
  async execute(message) {
    // Ignore bot messages
    if (message.author.bot) return;

    // Check if message starts with prefix (must have "ept " with space)
    if (!message.content.startsWith(PREFIX)) return;

    // Global cooldown check (1 second)
    const globalCooldown = await Cooldown.getGlobalCooldown(message.author.id);
    if (globalCooldown) {
      return await message.reply({
        content: `⏳ You're using commands too fast! Wait **${globalCooldown}** second${globalCooldown > 1 ? 's' : ''}.`,
      });
    }

    await Cooldown.setGlobalCooldown(message.author.id, 1); // 1 second global cooldown

    // Extract command and args
    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    // Get command
    const command = message.client.commands.get(commandName);

    // Check aliases
    const aliases = {
      i: 'inv',
      p: 'pets',
      use: 'use',
    };

    const actualCommandName = aliases[commandName] || commandName;
    const actualCommand = message.client.commands.get(actualCommandName);

    if (!actualCommand) {
      return await message.reply(`❌ Unknown command: \`${commandName}\``);
    }

    try {
      // Create a fake interaction object for prefix commands
      // For positional args: first arg is rarity/pet name, second is amount/action
      const fakeInteraction = {
        user: message.author,
        reply: async (content) => {
          if (typeof content === 'string') {
            return await message.reply(content);
          }
          return await message.reply(content);
        },
        options: {
          getString: (name) => {
            // For prefix commands, arguments are positional
            // First arg goes to first getString, second arg to next getString, etc.
            const position = name === 'rarity' ? 0 : (name === 'pet-name' ? 0 : 1);
            return args[position] || null;
          },
          getInteger: (name) => {
            // Find first numeric argument
            const value = args.find(arg => !isNaN(parseInt(arg)));
            return value ? parseInt(value) : null;
          },
          getSubcommand: () => {
            // First arg is the subcommand (e.g., 'list', 'adv', etc.)
            return args[0] || null;
          },
        },
        commandName: actualCommandName,
        client: message.client,
      };

      await actualCommand.execute(fakeInteraction);
    } catch (error) {
      console.error(error);
      await message.reply('❌ There was an error while executing this command!');
    }
  },
};
