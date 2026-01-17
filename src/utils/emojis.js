const emojiIds = require('../config/emojis.json');

function getEmojiString(emojiName) {
  const name = emojiName.toUpperCase();
  let emojiId = emojiIds[name];
  
  // For lootboxes, try with the correct discord name format
  if (!emojiId) {
    const withSuffix = name + 'lootbox';
    emojiId = emojiIds[withSuffix];
  }
  
  if (!emojiId) return '❓';
  
  // If it's a unicode emoji, return it directly
  if (emojiId.length <= 2) {
    return emojiId;
  }
  
  // Otherwise it's an emoji ID, format as Discord emoji
  // Extract the name part (before lootbox)
  let emojiDisplayName = name;
  if (name.endsWith('LOOTBOX')) {
    emojiDisplayName = name.replace('LOOTBOX', '');
  }
  emojiDisplayName = emojiDisplayName + 'lootbox';
  
  return `<:${emojiDisplayName}:${emojiId}>`;
}

async function loadGuildEmojis(guild) {
  // No longer needed - using config file instead
  return;
}

module.exports = {
  loadGuildEmojis,
  getEmojiString,
};
