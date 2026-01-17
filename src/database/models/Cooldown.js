const db = require('../db');

class Cooldown {
  static setCooldown(userId, cooldownType, seconds) {
    return new Promise((resolve, reject) => {
      const expirationTime = Date.now() + seconds * 1000;
      db.run(
        `INSERT INTO cooldowns (userId, cooldownType, expirationTime) VALUES (?, ?, ?)
         ON CONFLICT(userId, cooldownType) DO UPDATE SET expirationTime = ?`,
        [userId, cooldownType, expirationTime, expirationTime],
        function (err) {
          if (err) return reject(err);
          resolve(true);
        }
      );
    });
  }

  static getCooldown(userId, cooldownType) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT expirationTime FROM cooldowns WHERE userId = ? AND cooldownType = ?',
        [userId, cooldownType],
        (err, row) => {
          if (err) return reject(err);

          if (!row) return resolve(null);

          const now = Date.now();
          if (now > row.expirationTime) {
            // Cooldown expired, delete it
            db.run('DELETE FROM cooldowns WHERE userId = ? AND cooldownType = ?', [userId, cooldownType]);
            return resolve(null);
          }

          const secondsRemaining = Math.ceil((row.expirationTime - now) / 1000);
          resolve(secondsRemaining);
        }
      );
    });
  }

  static getGlobalCooldown(userId) {
    return this.getCooldown(userId, 'GLOBAL');
  }

  static setGlobalCooldown(userId, seconds = 1) {
    return this.setCooldown(userId, 'GLOBAL', seconds);
  }

  static getHuntCooldown(userId) {
    return this.getCooldown(userId, 'HUNT');
  }

  static setHuntCooldown(userId) {
    return this.setCooldown(userId, 'HUNT', 3); // 3 seconds
  }
}

module.exports = Cooldown;
