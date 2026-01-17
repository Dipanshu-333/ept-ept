// Cooldown system
const cooldowns = new Map();

function setCooldown(userId, commandName, seconds) {
  if (!cooldowns.has(commandName)) {
    cooldowns.set(commandName, new Map());
  }

  const expirationTime = Date.now() + seconds * 1000;
  cooldowns.get(commandName).set(userId, expirationTime);
}

function getCooldown(userId, commandName) {
  if (!cooldowns.has(commandName)) return null;

  const userCooldowns = cooldowns.get(commandName);
  const expirationTime = userCooldowns.get(userId);

  if (!expirationTime) return null;

  const now = Date.now();
  if (now > expirationTime) {
    userCooldowns.delete(userId);
    return null;
  }

  return Math.ceil((expirationTime - now) / 1000);
}

function getGlobalCooldown(userId) {
  if (!cooldowns.has('GLOBAL')) return null;

  const userCooldowns = cooldowns.get('GLOBAL');
  const expirationTime = userCooldowns.get(userId);

  if (!expirationTime) return null;

  const now = Date.now();
  if (now > expirationTime) {
    userCooldowns.delete(userId);
    return null;
  }

  return Math.ceil((expirationTime - now) / 1000);
}

function setGlobalCooldown(userId, seconds = 1) {
  if (!cooldowns.has('GLOBAL')) {
    cooldowns.set('GLOBAL', new Map());
  }

  const expirationTime = Date.now() + seconds * 1000;
  cooldowns.get('GLOBAL').set(userId, expirationTime);
}

module.exports = {
  setCooldown,
  getCooldown,
  getGlobalCooldown,
  setGlobalCooldown,
};
