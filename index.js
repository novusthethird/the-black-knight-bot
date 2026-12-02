const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

let activeChallenge = null;

let leaderboard = new Array(50).fill(null);

client.once('clientReady', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('messageCreate', message => {
  if (message.author.bot) return;

  // CHALLENGE COMMAND
  if (message.content.startsWith('!challenge')) {

    const opponent = message.mentions.users.first();

    if (!opponent) {
      return message.reply('Please mention a player to challenge.');
    }

    if (activeChallenge) {
      return message.reply('A duel is already active.');
    }

    activeChallenge = {
      challenger: message.author.id,
      challengerName: message.author.username,
      opponent: opponent.id,
      opponentName: opponent.username
    };

    const challengeMessages = [
      `⚔️ A Duel Has Begun! ⚔️\n\n${message.author.username} has challenged ${opponent.username}.\n\nMay the best warrior prevail...`,

      `📯 Hear ye, hear ye!\n\n${message.author.username} has challenged ${opponent.username} before the realm.\n\nMay glory favor the victorious.`,

      `👑 By order of the ladder!\n\n${message.author.username} has issued a challenge to ${opponent.username}.\n\nSteel shall decide the outcome.`,

      `🛡️ Warriors assemble!\n\n${message.author.username} seeks battle against ${opponent.username}.\n\nLet honor guide the duel.`,

      `🏰 The crowd gathers!\n\n${message.author.username} has challenged ${opponent.username}.\n\nA new chapter in the ladder begins.`
    ];

    const randomMessage =
      challengeMessages[Math.floor(Math.random() * challengeMessages.length)];

    message.channel.send(randomMessage);
  }

  // ACCEPT COMMAND
  if (message.content === '!accept') {

    if (!activeChallenge) return;

    if (message.author.id !== activeChallenge.opponent) {
      return;
    }

    message.channel.send(
      `🛡️ Good Luck Warrior 🛡️`
    );
  }

  // DECLINE COMMAND
  if (message.content === '!decline') {

    if (!activeChallenge) return;

    if (message.author.id !== activeChallenge.opponent) {
      return;
    }

    message.channel.send(
      `☠️ Dishonorable warrior, you bring shame upon us all. ☠️`
    );

    activeChallenge = null;
  }

  // CANCEL COMMAND
  if (message.content === '!cancel') {

    if (!activeChallenge) return;

    if (message.author.id !== activeChallenge.challenger) {
      return;
    }

    message.channel.send(
      `📜 Challenge Cancelled.\n\nThe duel has been called off.`
    );

    activeChallenge = null;
  }

  // PLACE COMMAND
  if (message.content.startsWith('!place ')) {

    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply('Only ladder administrators may use this command.');
    }

    const args = message.content.split(' ');

    const position = parseInt(args[1]);
    const playerName = args.slice(2).join(' ');

    if (!position || position < 1 || position > 50) {
      return message.reply('Please choose a position between 1 and 50.');
    }

    if (!playerName) {
      return message.reply('Please provide a player name.');
    }

    const existingIndex = leaderboard.indexOf(playerName);

    if (existingIndex !== -1) {
      leaderboard.splice(existingIndex, 1);
    }

    leaderboard.splice(position - 1, 0, playerName);

    while (leaderboard.length > 50) {
      leaderboard.pop();
    }

    message.channel.send(
      `🏆 ${playerName} has been placed at #${position}.`
    );
  }

  // SWAP COMMAND
  if (message.content.startsWith('!swap ')) {

    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply('Only ladder administrators may use this command.');
    }

    const args = message.content.slice(6).split(',');

    if (args.length !== 2) {
      return message.reply(
        'Usage: !swap Player One, Player Two'
      );
    }

    const player1 = args[0].trim();
    const player2 = args[1].trim();

    const index1 = leaderboard.indexOf(player1);
    const index2 = leaderboard.indexOf(player2);

    if (index1 === -1) {
      return message.reply(`${player1} was not found on the ladder.`);
    }

    if (index2 === -1) {
      return message.reply(`${player2} was not found on the ladder.`);
    }

    [leaderboard[index1], leaderboard[index2]] =
    [leaderboard[index2], leaderboard[index1]];

    message.channel.send(
      `🔄 Rankings Updated\n\n${player1} and ${player2} have swapped positions.`
    );
  }

  // LEADERBOARD COMMAND
  if (message.content === '!leaderboard') {

    let board = '🏆 BLACK KNIGHT LADDER 🏆\n\n';

    let hasPlayers = false;

    leaderboard.forEach((player, index) => {

      if (!player) return;

      hasPlayers = true;

      const rank = index + 1;

      if (rank === 1) {
        board += `🥇 #${rank} - ${player}\n`;
      }
      else if (rank === 2) {
        board += `🥈 #${rank} - ${player}\n`;
      }
      else if (rank === 3) {
        board += `🥉 #${rank} - ${player}\n`;
      }
      else {
        board += `#${rank} - ${player}\n`;
      }

    });

    if (!hasPlayers) {
      board += 'No players have been placed on the ladder yet.';
    }

    message.channel.send(board);
  }

});

client.login('MTU3NzM4NjU2Nzk4OTczMTQ3OA.GCopJZ.3YP0Umk0Og1Y_MS_QQcDjXQZbqRcHK-4t5IRWg');
