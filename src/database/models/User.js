const db = require('../db');

class User {
  static getOrCreate(userId) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE userId = ?', [userId], (err, row) => {
        if (err) return reject(err);
        if (row) return resolve(row);

        // Create new user
        db.run(
          'INSERT INTO users (userId, coins, xp) VALUES (?, ?, ?)',
          [userId, 0, 0],
          function (err) {
            if (err) return reject(err);
            resolve({ userId, coins: 0, xp: 0 });
          }
        );
      });
    });
  }

  static addCoins(userId, amount) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE users SET coins = coins + ? WHERE userId = ?',
        [amount, userId],
        function (err) {
          if (err) return reject(err);
          resolve(true);
        }
      );
    });
  }

  static addXP(userId, amount) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE users SET xp = xp + ? WHERE userId = ?',
        [amount, userId],
        function (err) {
          if (err) return reject(err);
          resolve(true);
        }
      );
    });
  }

  static getInventory(userId) {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM inventory WHERE userId = ?', [userId], (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      });
    });
  }

  static addItem(userId, itemType, amount = 1, petData = null) {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO inventory (userId, itemType, amount, petData) VALUES (?, ?, ?, ?)
         ON CONFLICT(userId, itemType, petData) DO UPDATE SET amount = amount + ?`,
        [userId, itemType, amount, petData, amount],
        function (err) {
          if (err) return reject(err);
          resolve(true);
        }
      );
    });
  }

  static removeItem(userId, itemType, amount = 1) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE inventory SET amount = amount - ? WHERE userId = ? AND itemType = ? AND amount >= ?',
        [amount, userId, itemType, amount],
        function (err) {
          if (err) return reject(err);
          resolve(this.changes > 0);
        }
      );
    });
  }
}

module.exports = User;
