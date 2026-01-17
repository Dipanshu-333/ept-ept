const db = require('../db');

class Pet {
  static petCounters = {}; // Track count per user

  static generatePetId(userId) {
    // Get or initialize counter for this user
    if (!this.petCounters[userId]) {
      this.petCounters[userId] = 0;
    }

    const num = this.petCounters[userId]++;
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    // Single letter: A-Z (0-25)
    if (num < 26) {
      return letters[num];
    }

    // Two letters: AA-ZZ (26-701)
    if (num < 702) {
      const adjusted = num - 26;
      const first = letters[Math.floor(adjusted / 26)];
      const second = letters[adjusted % 26];
      return first + second;
    }

    // Three letters: AAA-ZZZ (702-18277)
    const adjusted = num - 702;
    const first = letters[Math.floor(adjusted / 676)];
    const second = letters[Math.floor((adjusted % 676) / 26)];
    const third = letters[adjusted % 26];
    return first + second + third;
  }

  static createPet(userId, petType, tier = 1, skills = []) {
    return new Promise((resolve, reject) => {
      const petId = this.generatePetId(userId);
      db.run(
        `INSERT INTO pets (petId, userId, petType, tier, skills) VALUES (?, ?, ?, ?, ?)`,
        [petId, userId, petType, tier, JSON.stringify(skills)],
        function (err) {
          if (err) return reject(err);
          resolve({ petId, userId, petType, tier, skills });
        }
      );
    });
  }

  static getPet(petId) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM pets WHERE petId = ?', [petId], (err, row) => {
        if (err) return reject(err);
        if (row) {
          row.skills = JSON.parse(row.skills || '[]');
        }
        resolve(row);
      });
    });
  }

  static getUserPets(userId) {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM pets WHERE userId = ?', [userId], (err, rows) => {
        if (err) return reject(err);
        rows = rows || [];
        rows.forEach(row => {
          row.skills = JSON.parse(row.skills || '[]');
        });
        resolve(rows);
      });
    });
  }

  static startAdventure(petId, durationMs) {
    return new Promise((resolve, reject) => {
      const endTime = Date.now() + durationMs;
      db.run(
        'UPDATE pets SET adventureEndTime = ? WHERE petId = ?',
        [endTime, petId],
        function (err) {
          if (err) return reject(err);
          resolve(endTime);
        }
      );
    });
  }

  static claimAdventure(petId, rewards) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE pets SET adventureEndTime = NULL, adventureRewards = ? WHERE petId = ?',
        [JSON.stringify(rewards), petId],
        function (err) {
          if (err) return reject(err);
          resolve(true);
        }
      );
    });
  }

  static deletePet(petId) {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM pets WHERE petId = ?', [petId], function (err) {
        if (err) return reject(err);
        resolve(true);
      });
    });
  }

  static fusePets(petId1, petId2) {
    return new Promise(async (resolve, reject) => {
      try {
        const pet1 = await this.getPet(petId1);
        const pet2 = await this.getPet(petId2);

        if (!pet1 || !pet2) return reject(new Error('Pet not found'));

        // Merge skills and increase tier
        const mergedSkills = [...new Set([...pet1.skills, ...pet2.skills])];
        const newTier = pet1.tier + 1;
        const newPetType = pet1.petType + newTier;

        // Create new pet
        db.run(
          `INSERT INTO pets (petId, userId, petType, tier, skills) VALUES (?, ?, ?, ?, ?)`,
          [this.generatePetId(pet1.userId), pet1.userId, newPetType, newTier, JSON.stringify(mergedSkills)],
          async function (err) {
            if (err) return reject(err);

            // Delete old pets
            await this.deletePet(petId1);
            await this.deletePet(petId2);

            resolve({ petType: newPetType, tier: newTier, skills: mergedSkills });
          }.bind(this)
        );
      } catch (err) {
        reject(err);
      }
    });
  }
}

module.exports = Pet;
