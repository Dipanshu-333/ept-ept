const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.db');
const db = new sqlite3.Database(dbPath);

// Initialize database
db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      userId TEXT PRIMARY KEY,
      coins INTEGER DEFAULT 0,
      xp INTEGER DEFAULT 100000,
      lastHuntCooldown INTEGER DEFAULT 0,
      lastGlobalCooldown INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Inventory table
  db.run(`
    CREATE TABLE IF NOT EXISTS inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId TEXT NOT NULL,
      itemType TEXT NOT NULL,
      amount INTEGER DEFAULT 1,
      petData TEXT,
      FOREIGN KEY(userId) REFERENCES users(userId),
      UNIQUE(userId, itemType, petData)
    )
  `);

  // Pets table
  db.run(`
    CREATE TABLE IF NOT EXISTS pets (
      petId TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      petType TEXT NOT NULL,
      tier INTEGER DEFAULT 1,
      skills TEXT,
      adventureEndTime INTEGER,
      adventureRewards TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(userId)
    )
  `);

  // Cooldowns table (persistent)
  db.run(`
    CREATE TABLE IF NOT EXISTS cooldowns (
      userId TEXT NOT NULL,
      cooldownType TEXT NOT NULL,
      expirationTime INTEGER,
      PRIMARY KEY(userId, cooldownType)
    )
  `);
});

module.exports = db;
