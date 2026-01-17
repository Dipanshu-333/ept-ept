const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const User = require('../database/models/User');
const Pet = require('../database/models/Pet');

const ADVENTURE_DURATION = 4 * 60 * 60 * 1000; // 4 hours

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pets')
    .setDescription('Manage your pets')
    .addSubcommand(subcommand =>
      subcommand
        .setName('adv')
        .setDescription('Send a pet on an adventure')
        .addStringOption(option =>
          option
            .setName('id')
            .setDescription('Pet ID (e.g., A, B, AA, AB, D, etc.)')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('claim')
        .setDescription('Claim rewards from returned pets')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('advcancel')
        .setDescription('Cancel a pet\'s adventure')
        .addStringOption(option =>
          option
            .setName('id')
            .setDescription('Pet ID to cancel adventure')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('fusion')
        .setDescription('Fuse 2 pets together')
        .addStringOption(option =>
          option
            .setName('id1')
            .setDescription('First pet ID')
            .setRequired(true)
        )
        .addStringOption(option =>
          option
            .setName('id2')
            .setDescription('Second pet ID')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('list')
        .setDescription('View all your pets')
    ),

  async execute(interaction) {
    try {
      // Check if this is a prefix command without subcommand
      if (typeof interaction.options.getSubcommand !== 'function') {
        return await interaction.reply({
          content: '❌ Please use `/pets` with a subcommand: adv, claim, advcancel, fusion, or list',
          ephemeral: true
        });
      }

      const userId = interaction.user.id;
      const subcommand = interaction.options.getSubcommand();

    await User.getOrCreate(userId);

    if (subcommand === 'adv') {
      return await handleAdventure(interaction, userId);
    } else if (subcommand === 'claim') {
      return await handleClaim(interaction, userId);
    } else if (subcommand === 'advcancel') {
      return await handleCancel(interaction, userId);
    } else if (subcommand === 'fusion') {
      return await handleFusion(interaction, userId);
    } else if (subcommand === 'list') {
      return await handleList(interaction, userId);
    }
    } catch (error) {
      console.error('pets command error:', error);
      await interaction.reply({ content: '❌ Error executing pet command!', ephemeral: true });
    }
  },
};

async function handleAdventure(interaction, userId) {
  const petId = interaction.options.getString('id').toUpperCase();
  const pet = await Pet.getPet(petId);

  if (!pet) {
    return await interaction.reply({ content: `❌ Pet ${petId} not found!`, ephemeral: true });
  }

  if (pet.userId !== userId) {
    return await interaction.reply({ content: '❌ This is not your pet!', ephemeral: true });
  }

  if (pet.adventureEndTime) {
    return await interaction.reply({
      content: `❌ This pet is already on an adventure! Returns <t:${Math.floor(pet.adventureEndTime / 1000)}:R>`,
      ephemeral: true
    });
  }

  await Pet.startAdventure(petId, ADVENTURE_DURATION);

  const embed = new EmbedBuilder()
    .setColor(0x4169E1)
    .setTitle('🚀 Adventure Started')
    .setDescription(`Pet **${petId}** (Type ${pet.petType}, Tier T${pet.tier}) has been sent on an adventure!`)
    .addFields(
      { name: '⏱️ Duration', value: '4 hours', inline: true },
      { name: '🎁 Will return', value: `<t:${Math.floor((Date.now() + ADVENTURE_DURATION) / 1000)}:R>`, inline: true }
    );

  await interaction.reply({ embeds: [embed] });
}

async function handleClaim(interaction, userId) {
  const pets = await Pet.getUserPets(userId);
  const returnedPets = pets.filter(p => p.adventureEndTime && Date.now() > p.adventureEndTime);

  if (returnedPets.length === 0) {
    return await interaction.reply({ content: '❌ No pets have returned yet!', ephemeral: true });
  }

  let totalRewards = { cookies: 0, heartShards: 0, coins: 0, xp: 0 };

  for (const pet of returnedPets) {
    // Generate rewards based on pet type
    const rewards = generateAdventureRewards(pet.petType);
    totalRewards.cookies += rewards.cookies;
    totalRewards.heartShards += rewards.heartShards;
    totalRewards.coins += rewards.coins;
    totalRewards.xp += rewards.xp;

    await Pet.claimAdventure(pet.petId, rewards);
  }

  // Add to user inventory
  if (totalRewards.cookies > 0) {
    await User.addItem(userId, 'COOKIE', totalRewards.cookies);
  }
  if (totalRewards.heartShards > 0) {
    await User.addItem(userId, 'HEART_SHARD', totalRewards.heartShards);
  }
  await User.addCoins(userId, totalRewards.coins);
  await User.addXP(userId, totalRewards.xp);

  const embed = new EmbedBuilder()
    .setColor(0x00FF00)
    .setTitle('🎉 Pets Returned!')
    .setDescription(`**${returnedPets.length}** pet${returnedPets.length > 1 ? 's' : ''} have returned!`)
    .addFields(
      { name: '🍪 Cookies', value: totalRewards.cookies.toLocaleString(), inline: true },
      { name: '❤️ Heart Shards', value: totalRewards.heartShards.toLocaleString(), inline: true },
      { name: '💰 Coins', value: totalRewards.coins.toLocaleString(), inline: true },
      { name: '⭐ XP', value: totalRewards.xp.toLocaleString(), inline: true }
    );

  await interaction.reply({ embeds: [embed] });
}

async function handleCancel(interaction, userId) {
  const petId = interaction.options.getString('id').toUpperCase();
  const pet = await Pet.getPet(petId);

  if (!pet) {
    return await interaction.reply({ content: `❌ Pet ${petId} not found!`, ephemeral: true });
  }

  if (pet.userId !== userId) {
    return await interaction.reply({ content: '❌ This is not your pet!', ephemeral: true });
  }

  if (!pet.adventureEndTime) {
    return await interaction.reply({ content: '❌ This pet is not on an adventure!', ephemeral: true });
  }

  await Pet.startAdventure(petId, 0);

  await interaction.reply(`✅ Adventure cancelled for pet **${petId}**!`);
}

async function handleFusion(interaction, userId) {
  const petId1 = interaction.options.getString('id1').toUpperCase();
  const petId2 = interaction.options.getString('id2').toUpperCase();

  const pet1 = await Pet.getPet(petId1);
  const pet2 = await Pet.getPet(petId2);

  if (!pet1 || !pet2) {
    return await interaction.reply({ content: '❌ One or both pets not found!', ephemeral: true });
  }

  if (pet1.userId !== userId || pet2.userId !== userId) {
    return await interaction.reply({ content: '❌ These are not your pets!', ephemeral: true });
  }

  if (pet1.petType !== pet2.petType) {
    return await interaction.reply({ content: '❌ Only pets of the same type can fuse!', ephemeral: true });
  }

  try {
    const result = await Pet.fusePets(petId1, petId2);

    const embed = new EmbedBuilder()
      .setColor(0xFF00FF)
      .setTitle('✨ Fusion Complete!')
      .setDescription(`**${petId1}** + **${petId2}** = **${result.petType}**`)
      .addFields(
        { name: '🎯 New Tier', value: `T${result.tier}`, inline: true },
        { name: '🔥 Combined Skills', value: result.skills.join(', ') || 'None', inline: true }
      );

    await interaction.reply({ embeds: [embed] });
  } catch (error) {
    console.error(error);
    await interaction.reply({ content: '❌ Fusion failed!', ephemeral: true });
  }
}

async function handleList(interaction, userId) {
  const pets = await Pet.getUserPets(userId);

  if (pets.length === 0) {
    return await interaction.reply({ content: "❌ You don't have any pets yet!", ephemeral: true });
  }

  let petList = '';
  for (const pet of pets) {
    const status = pet.adventureEndTime ? `🚀 Returning <t:${Math.floor(pet.adventureEndTime / 1000)}:R>` : '✅ Idle';
    petList += `**${pet.petId}** - Type ${pet.petType}, T${pet.tier} - ${status}\n`;
  }

  const embed = new EmbedBuilder()
    .setColor(0x4169E1)
    .setTitle(`${interaction.user.username}'s Pets (${pets.length})`)
    .setDescription(petList)
    .setThumbnail(interaction.user.displayAvatarURL())
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}

function generateAdventureRewards(petType) {
  // Base rewards
  const baseRewards = {
    cookies: Math.floor(Math.random() * 1000) + 500,
    heartShards: Math.floor(Math.random() * 500) + 250,
    coins: Math.floor(Math.random() * 5000) + 2000,
    xp: Math.floor(Math.random() * 50000) + 25000,
  };

  // Pet B has double rewards
  if (petType === 'B') {
    baseRewards.cookies *= 2;
    baseRewards.heartShards *= 2;
    baseRewards.coins *= 2;
    baseRewards.xp *= 2;
  }

  return baseRewards;
}
