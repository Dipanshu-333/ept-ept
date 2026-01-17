# Discord Bot - Roadmap

## 🎯 Project Overview
A feature-rich Discord bot built with discord.js v14, following best practices for scalability and maintainability.

## ✅ Phase 1: Core Setup (COMPLETE)
- [x] Project initialization with discord.js
- [x] Environment configuration (.env setup)
- [x] Command handler with slash commands
- [x] Event handler system
- [x] Basic commands (ping, hello)
- [x] Auto-registration of slash commands

## 🔄 Phase 2: Moderation Commands (UPCOMING)
- [ ] Warn command (track user warnings)
- [ ] Mute/Unmute command
- [ ] Kick command
- [ ] Ban command
- [ ] Purge/Clear messages command
- [ ] Moderation log system

## 💬 Phase 3: Utility Commands (UPCOMING)
- [ ] User info command
- [ ] Server info command
- [ ] Avatar command
- [ ] Role management commands
- [ ] Member list/search
- [ ] Invite tracking

## 🎮 Phase 4: Fun & Engagement (UPCOMING)
- [ ] Random quote command
- [ ] Dice/coin flip
- [ ] User levels/XP system
- [ ] Leaderboard
- [ ] Reaction roles
- [ ] Welcome messages

## 🗄️ Phase 5: Database Integration (UPCOMING)
- [ ] MongoDB/SQLite setup
- [ ] Persistent user profiles
- [ ] Server settings storage
- [ ] Logging system

## 🤖 Phase 6: Advanced Features (UPCOMING)
- [ ] Scheduled announcements
- [ ] Auto-moderation (spam detection)
- [ ] Music commands (optional)
- [ ] Custom commands per server
- [ ] Help command with categories

## 📦 Technical Requirements
- **Node.js** 16.6.0 or higher
- **discord.js** v14.14.0+
- **dotenv** for environment variables
- **nodemon** for development

## 🚀 Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` file** (use `.env.example` as template):
   ```
   DISCORD_TOKEN=your_bot_token
   CLIENT_ID=your_client_id
   GUILD_ID=your_guild_id (for testing)
   ```

3. **Get your bot token:**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to Bot section and create a bot
   - Copy the token to `.env`

4. **Set bot permissions:**
   - Navigate to OAuth2 > URL Generator
   - Select scopes: `bot`, `applications.commands`
   - Select permissions: `Send Messages`, `Read Messages`, `Manage Messages`, `Moderate Members`, etc.
   - Use the generated URL to invite bot to your server

5. **Run the bot:**
   ```bash
   npm start       # Production
   npm run dev    # Development with auto-reload
   ```

## 📁 Project Structure
```
src/
├── index.js           # Main bot file
├── commands/          # All slash commands
│   ├── ping.js
│   └── hello.js
└── events/            # All event handlers
    ├── ready.js       # Bot startup
    └── interactionCreate.js  # Command handling
```

## 📚 File Descriptions

- **index.js**: Initializes the bot, loads commands and events
- **commands/**: Each file is a separate slash command with data and execute function
- **events/**: Event handlers (ready, interactionCreate, messageCreate, etc.)
- **.env**: Sensitive credentials (never commit to git)
- **package.json**: Dependencies and scripts

## 🔧 Adding New Commands

Create a new file in `src/commands/`:

```javascript
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('commandname')
    .setDescription('Command description'),
  async execute(interaction) {
    await interaction.reply('Response here');
  },
};
```

## 🔧 Adding New Events

Create a new file in `src/events/`:

```javascript
module.exports = {
  name: 'eventName',
  once: false, // true if should only trigger once
  async execute(...args) {
    // Event handler code
  },
};
```

## 🐛 Troubleshooting
- **Bot not responding**: Check if slash commands registered (check console for "✅ Successfully reloaded")
- **Permission denied**: Ensure bot has correct permissions in server
- **Token invalid**: Verify .env file has correct DISCORD_TOKEN
- **Commands not appearing**: Restart the bot and Discord client

## 📖 Useful Resources
- [discord.js Documentation](https://discord.js.org/)
- [Discord Developer Documentation](https://discord.com/developers/docs)
- [discord.js Guide](https://discordjs.guide/)

## 📝 Notes
- Use slash commands instead of prefix commands (more reliable)
- Always check permissions before executing privileged commands
- Test in a private guild first before deploying globally
