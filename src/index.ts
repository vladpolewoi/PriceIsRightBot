import TelegramBot from 'node-telegram-bot-api';
import { Language, t, getTranslations } from './i18n';
import { GameState, Team, createInitialState } from './types';
import { calculateRoundResults, getMedalEmoji } from './scoring';

const TOKEN = '8192794565:AAFPMmsKu1vPi0XhBohVvy1Ix69BirN_xtE';
const DEFAULT_ROUND_DURATION = 60000; // 60 seconds

const bot = new TelegramBot(TOKEN, { polling: true });
let state: GameState = createInitialState();

// Track all chat IDs to broadcast messages
const allChatIds = new Set<number>();

// Store pending price for auto-reveal
let pendingRevealPrice: number | null = null;

// ========== HELPERS ==========

function isAdmin(userId: number): boolean {
  return state.adminId === userId;
}

function isLeader(userId: number): boolean {
  return state.leaderToTeam.has(userId);
}

function getTeamByLeader(userId: number): Team | undefined {
  const teamName = state.leaderToTeam.get(userId);
  if (teamName) {
    return state.teams.get(teamName);
  }
  return undefined;
}

function getLang(): Language {
  return state.language;
}

function broadcast(message: string): void {
  for (const chatId of allChatIds) {
    bot.sendMessage(chatId, message, { parse_mode: 'HTML' }).catch(() => {});
  }
}

function formatNumber(n: number): string {
  return n.toLocaleString();
}

function clearTimers(): void {
  if (state.roundTimer) {
    clearTimeout(state.roundTimer);
    state.roundTimer = null;
  }
  if (state.warningTimer) {
    clearTimeout(state.warningTimer);
    state.warningTimer = null;
  }
}

// Reveal results helper
function revealResults(actualPrice: number): void {
  if (!state.currentRound) return;

  state.currentRound.actualPrice = actualPrice;
  const tr = getTranslations(getLang());

  if (state.currentRound.guesses.size === 0) {
    broadcast(`${tr.roundResults}\n${'━'.repeat(20)}\n\n${tr.actualPrice}: ${formatNumber(actualPrice)}\n\n${tr.noGuesses}`);
    return;
  }

  const results = calculateRoundResults(
    state.currentRound.guesses,
    actualPrice,
    state.currentRound.startTime,
    state.currentRound.duration
  );

  // Update team scores
  for (const result of results) {
    const team = state.teams.get(result.teamName);
    if (team) {
      team.score += result.points;
    }
  }

  // Build results message
  let message = `${tr.roundResults} ${state.roundNumber}\n${'━'.repeat(20)}\n\n`;
  message += `${tr.actualPrice}: <b>${formatNumber(actualPrice)}</b>\n\n`;

  results.forEach((result, index) => {
    const medal = getMedalEmoji(index + 1);
    const errorStr = result.guess === actualPrice
      ? tr.exactMatch
      : `${result.error}% ${tr.percentOff}`;
    const bonusStr = result.speedBonus ? ` (+${tr.speedBonus})` : '';

    message += `${medal} <b>${result.teamName}</b>: ${formatNumber(result.guess)} (${errorStr}) → +${result.points} ${tr.points}${bonusStr}\n`;
  });

  // Add leaderboard
  message += `\n${tr.leaderboard}\n`;

  const sortedTeams = Array.from(state.teams.values()).sort((a, b) => b.score - a.score);
  sortedTeams.forEach((team, index) => {
    message += `${index + 1}. ${team.name}: ${formatNumber(team.score)} ${tr.points}\n`;
  });

  broadcast(message);
}

// ========== BOT INIT (when user first opens bot) ==========

bot.onText(/\/init/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;

  if (!userId) return;

  allChatIds.add(chatId);

  // First user becomes admin
  if (state.adminId === null) {
    state.adminId = userId;
    // Set admin commands for this user
    setAdminCommands(userId);
  }

  // Show language selection
  const keyboard = {
    inline_keyboard: [
      [
        { text: '🇷🇺 Русский', callback_data: 'lang_ru' },
        { text: '🇲🇩 Română', callback_data: 'lang_ro' },
      ],
    ],
  };

  bot.sendMessage(chatId, '🌐 Выберите язык / Alegeți limba:', {
    reply_markup: keyboard,
  });
});

bot.on('callback_query', async (query) => {
  const chatId = query.message?.chat.id;
  const userId = query.from.id;
  const data = query.data;

  if (!chatId || !data) return;

  // Language selection
  if (data === 'lang_ru' || data === 'lang_ro') {
    const lang: Language = data === 'lang_ru' ? 'ru' : 'ro';

    // Only admin can set global language
    if (isAdmin(userId)) {
      state.language = lang;
    }

    const tr = getTranslations(lang);

    await bot.answerCallbackQuery(query.id, { text: tr.languageSet });

    let welcomeMsg = `${tr.welcome}\n\n${tr.scoringRules}\n\n`;

    if (isAdmin(userId)) {
      welcomeMsg += `${tr.youAreAdmin}\n\n${tr.registrationOpen}\n\n${tr.helpAdmin}`;
    } else {
      welcomeMsg += `${tr.youAreViewer}\n${tr.wantToLead}`;
    }

    await bot.sendMessage(chatId, welcomeMsg);
  }
});

// ========== ADMIN COMMANDS ==========

// /round 550 - Start round with price 550, auto-reveal after 60 sec
bot.onText(/\/round\s+(\d+(?:\.\d+)?)(?:\s+(\d+))?/, (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId || !match?.[1]) return;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, t(getLang(), 'adminOnly'));
  }

  if (state.currentRound && !state.currentRound.ended) {
    return bot.sendMessage(chatId, t(getLang(), 'roundInProgress'));
  }

  const price = parseFloat(match[1]);
  const duration = match[2] ? parseInt(match[2]) * 1000 : DEFAULT_ROUND_DURATION;
  const durationSec = Math.round(duration / 1000);

  pendingRevealPrice = price;

  state.roundNumber++;
  state.currentRound = {
    number: state.roundNumber,
    startTime: Date.now(),
    duration,
    guesses: new Map(),
    ended: false,
  };
  state.phase = 'round_active';

  const tr = getTranslations(getLang());

  broadcast(
    `${tr.roundStarted}\n\n` +
    `${tr.roundNumber} ${state.roundNumber}\n` +
    `${tr.timeToGuess} ${durationSec} ${tr.secondsLeft}`
  );

  // Warning at 5 seconds left
  if (duration > 5000) {
    state.warningTimer = setTimeout(() => {
      if (state.currentRound && !state.currentRound.ended) {
        broadcast(t(getLang(), 'roundEndingSoon'));
      }
    }, duration - 5000);
  }

  // End round and auto-reveal
  state.roundTimer = setTimeout(() => {
    if (state.currentRound && !state.currentRound.ended) {
      state.currentRound.ended = true;
      state.phase = 'playing';
      broadcast(t(getLang(), 'roundTimeUp'));

      // Auto-reveal the price
      if (pendingRevealPrice !== null) {
        setTimeout(() => {
          revealResults(pendingRevealPrice!);
          pendingRevealPrice = null;
        }, 1000); // Small delay before showing results
      }
    }
  }, duration);
});

bot.onText(/\/newgame/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId) return;

  allChatIds.add(chatId);

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, t(getLang(), 'adminOnly'));
  }

  clearTimers();
  pendingRevealPrice = null;
  state = createInitialState();
  state.adminId = userId;
  allChatIds.add(chatId);

  broadcast(t(getLang(), 'newGameCreated'));
});

bot.onText(/\/close/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId) return;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, t(getLang(), 'adminOnly'));
  }

  state.registrationOpen = false;
  broadcast(t(getLang(), 'registrationClosed'));
});

bot.onText(/\/open/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId) return;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, t(getLang(), 'adminOnly'));
  }

  state.registrationOpen = true;
  broadcast(t(getLang(), 'registrationOpen'));
});

bot.onText(/\/teams/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId) return;

  allChatIds.add(chatId);

  const tr = getTranslations(getLang());

  if (state.teams.size === 0) {
    return bot.sendMessage(chatId, `${tr.teamsList}\n\n${tr.noTeamsYet}`);
  }

  let message = `${tr.teamsList}\n${'━'.repeat(20)}\n\n`;

  const teams = Array.from(state.teams.values()).sort((a, b) => b.score - a.score);

  teams.forEach((team, index) => {
    const leader = team.leaderUsername ? `@${team.leaderUsername}` : `ID:${team.leaderId}`;
    message += `${index + 1}. <b>${team.name}</b> (${leader}) - ${formatNumber(team.score)} ${tr.points}\n`;
  });

  message += `\n${tr.teamsCount}: ${state.teams.size}`;

  bot.sendMessage(chatId, message, { parse_mode: 'HTML' });
});

bot.onText(/\/kick (.+)/, (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId || !match?.[1]) return;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, t(getLang(), 'adminOnly'));
  }

  const teamName = match[1].trim();
  const team = state.teams.get(teamName);

  if (!team) {
    return bot.sendMessage(chatId, t(getLang(), 'teamNotFound'));
  }

  state.leaderToTeam.delete(team.leaderId);
  state.teams.delete(teamName);

  broadcast(`${t(getLang(), 'teamKicked')}: <b>${teamName}</b>`);
});

bot.onText(/\/stop/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId) return;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, t(getLang(), 'adminOnly'));
  }

  if (!state.currentRound || state.currentRound.ended) {
    return bot.sendMessage(chatId, t(getLang(), 'noActiveRound'));
  }

  clearTimers();
  state.currentRound.ended = true;
  state.phase = 'playing';

  broadcast(t(getLang(), 'roundEnded'));

  // Auto-reveal if price was set
  if (pendingRevealPrice !== null) {
    setTimeout(() => {
      revealResults(pendingRevealPrice!);
      pendingRevealPrice = null;
    }, 1000);
  }
});

bot.onText(/\/reveal\s+(\d+(?:\.\d+)?)/, (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId || !match?.[1]) return;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, t(getLang(), 'adminOnly'));
  }

  if (!state.currentRound) {
    return bot.sendMessage(chatId, t(getLang(), 'noActiveRound'));
  }

  // Force end round if still active
  if (!state.currentRound.ended) {
    clearTimers();
    state.currentRound.ended = true;
    state.phase = 'playing';
  }

  const actualPrice = parseFloat(match[1]);
  pendingRevealPrice = null;
  revealResults(actualPrice);
});

bot.onText(/\/scores/, (msg) => {
  const chatId = msg.chat.id;
  allChatIds.add(chatId);

  const tr = getTranslations(getLang());

  if (state.teams.size === 0) {
    return bot.sendMessage(chatId, tr.noTeams);
  }

  let message = `${tr.leaderboard}\n${'━'.repeat(20)}\n\n`;

  const sortedTeams = Array.from(state.teams.values()).sort((a, b) => b.score - a.score);
  sortedTeams.forEach((team, index) => {
    const medal = getMedalEmoji(index + 1);
    message += `${medal} <b>${team.name}</b>: ${formatNumber(team.score)} ${tr.points}\n`;
  });

  bot.sendMessage(chatId, message, { parse_mode: 'HTML' });
});

bot.onText(/\/endgame/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId) return;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, t(getLang(), 'adminOnly'));
  }

  clearTimers();
  pendingRevealPrice = null;
  state.phase = 'ended';

  const tr = getTranslations(getLang());

  if (state.teams.size === 0) {
    broadcast(`${tr.gameOver}\n\n${tr.noTeams}\n\n${tr.thanks}`);
    return;
  }

  const sortedTeams = Array.from(state.teams.values()).sort((a, b) => b.score - a.score);
  const winner = sortedTeams[0];

  let message = `🏁 ${tr.gameOver}\n${'━'.repeat(20)}\n\n`;
  message += `${tr.finalResults}\n\n`;

  sortedTeams.forEach((team, index) => {
    const medal = getMedalEmoji(index + 1);
    message += `${medal} ${index + 1} ${tr.place}: <b>${team.name}</b> - ${formatNumber(team.score)} ${tr.points}\n`;
  });

  message += `\n${'━'.repeat(20)}\n`;
  if (winner) {
    message += `${tr.winner}: 👑 <b>${winner.name}</b> 👑\n`;
  }
  message += `${tr.congratulations}\n\n`;
  message += `${tr.thanks}`;

  broadcast(message);
});

// ========== TEAM LEADER COMMANDS ==========

bot.onText(/\/lead\s+(.+)/, (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  const username = msg.from?.username;
  if (!userId || !match?.[1]) return;

  allChatIds.add(chatId);

  const tr = getTranslations(getLang());

  if (!state.registrationOpen) {
    return bot.sendMessage(chatId, tr.regClosedCantJoin);
  }

  if (isLeader(userId)) {
    return bot.sendMessage(chatId, tr.youAlreadyLeader);
  }

  const teamName = match[1].trim();

  if (!teamName || teamName.length > 30 || !/^[\p{L}\p{N}\s_-]+$/u.test(teamName)) {
    return bot.sendMessage(chatId, tr.invalidTeamName);
  }

  if (state.teams.has(teamName)) {
    return bot.sendMessage(chatId, tr.teamAlreadyExists);
  }

  const team: Team = {
    name: teamName,
    leaderId: userId,
    leaderUsername: username,
    score: 0,
    createdAt: Date.now(),
  };

  state.teams.set(teamName, team);
  state.leaderToTeam.set(userId, teamName);

  broadcast(`${tr.teamRegistered}: <b>${teamName}</b> (${username ? '@' + username : 'ID:' + userId})`);
});

bot.onText(/\/guess\s+(\d+(?:\.\d+)?)/, (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId || !match?.[1]) return;

  allChatIds.add(chatId);

  const tr = getTranslations(getLang());

  // Check if round is active
  if (!state.currentRound || state.currentRound.ended) {
    return bot.sendMessage(chatId, tr.cantGuessNow);
  }

  // Check if user is a leader
  if (!isLeader(userId)) {
    return bot.sendMessage(chatId, tr.onlyLeaderCanGuess);
  }

  const teamName = state.leaderToTeam.get(userId)!;

  // Check if already guessed
  if (state.currentRound.guesses.has(teamName)) {
    return bot.sendMessage(chatId, tr.alreadyGuessed);
  }

  const guess = parseFloat(match[1]);

  if (isNaN(guess) || guess <= 0) {
    return bot.sendMessage(chatId, tr.invalidGuess);
  }

  state.currentRound.guesses.set(teamName, {
    teamName,
    guess,
    timestamp: Date.now(),
  });

  bot.sendMessage(chatId, `${tr.guessReceived}: ${formatNumber(guess)}`);
});

bot.onText(/\/myteam/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId) return;

  allChatIds.add(chatId);

  const tr = getTranslations(getLang());

  const team = getTeamByLeader(userId);

  if (!team) {
    return bot.sendMessage(chatId, tr.notALeader);
  }

  const message = `${tr.youAreLeader}: <b>${team.name}</b>\n${tr.points}: ${formatNumber(team.score)}`;
  bot.sendMessage(chatId, message, { parse_mode: 'HTML' });
});

bot.onText(/\/leave/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId) return;

  const tr = getTranslations(getLang());

  if (!isLeader(userId)) {
    return bot.sendMessage(chatId, tr.notALeader);
  }

  const teamName = state.leaderToTeam.get(userId)!;
  state.teams.delete(teamName);
  state.leaderToTeam.delete(userId);

  bot.sendMessage(chatId, tr.teamLeft);
});

// ========== VIEWER COMMANDS ==========

bot.onText(/\/status/, (msg) => {
  const chatId = msg.chat.id;
  allChatIds.add(chatId);

  const tr = getTranslations(getLang());

  let phaseText: string;
  switch (state.phase) {
    case 'registration':
      phaseText = tr.phaseRegistration;
      break;
    case 'playing':
      phaseText = tr.phaseGame;
      break;
    case 'round_active':
      phaseText = tr.phaseRound;
      break;
    case 'ended':
      phaseText = tr.phaseEnded;
      break;
  }

  let message = `${tr.status}\n${'━'.repeat(20)}\n\n`;
  message += `${tr.phase}: ${phaseText}\n`;
  message += `${tr.teamsRegistered}: ${state.teams.size}\n`;

  if (state.roundNumber > 0) {
    message += `${tr.currentRound}: ${state.roundNumber}\n`;
  }

  if (state.registrationOpen) {
    message += `\n${tr.registrationOpen}`;
  } else {
    message += `\n${tr.registrationClosed}`;
  }

  bot.sendMessage(chatId, message);
});

bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  if (!userId) return;

  allChatIds.add(chatId);

  const tr = getTranslations(getLang());

  let message = `${tr.helpTitle}\n${'━'.repeat(20)}\n\n`;

  if (isAdmin(userId)) {
    message += tr.helpAdmin;
  } else if (isLeader(userId)) {
    message += tr.helpLeader;
  } else {
    message += tr.helpViewer;
  }

  bot.sendMessage(chatId, message);
});

// ========== ERROR HANDLING ==========

bot.on('polling_error', (error) => {
  console.error('Polling error:', error.message);
});

bot.on('error', (error) => {
  console.error('Bot error:', error.message);
});

// ========== SET BOT COMMANDS ==========

async function setAdminCommands(userId: number) {
  const adminCommands = [
    { command: 'init', description: 'Выбрать язык / Choose language' },
    { command: 'round', description: 'Начать раунд / Start round (550 or 550 45)' },
    { command: 'stop', description: 'Остановить раунд / Stop round' },
    { command: 'reveal', description: 'Показать цену / Reveal price (550)' },
    { command: 'newgame', description: 'Новая игра / New game' },
    { command: 'close', description: 'Закрыть регистрацию / Close registration' },
    { command: 'open', description: 'Открыть регистрацию / Open registration' },
    { command: 'teams', description: 'Список команд / Teams list' },
    { command: 'kick', description: 'Удалить команду / Kick team (name)' },
    { command: 'scores', description: 'Таблица лидеров / Leaderboard' },
    { command: 'endgame', description: 'Завершить игру / End game' },
    { command: 'help', description: 'Помощь / Help' },
  ];

  try {
    await bot.setMyCommands(adminCommands, {
      scope: { type: 'chat', chat_id: userId }
    });
    console.log('✅ Admin commands set for user:', userId);
  } catch (error) {
    console.error('Failed to set admin commands:', error);
  }
}

async function setupDefaultCommands() {
  // Commands for regular users (players)
  const playerCommands = [
    { command: 'init', description: 'Присоединиться / Join' },
    { command: 'lead', description: 'Стать капитаном / Become captain (name)' },
    { command: 'guess', description: 'Угадать цену / Guess price (550)' },
    { command: 'myteam', description: 'Моя команда / My team' },
    { command: 'leave', description: 'Покинуть команду / Leave team' },
    { command: 'status', description: 'Статус игры / Game status' },
    { command: 'scores', description: 'Таблица лидеров / Leaderboard' },
    { command: 'help', description: 'Помощь / Help' },
  ];

  try {
    // Set default commands for all users
    await bot.setMyCommands(playerCommands);
    console.log('✅ Default player commands set');
  } catch (error) {
    console.error('Failed to set default commands:', error);
  }
}

// ========== STARTUP ==========

setupDefaultCommands();
console.log('🎮 Price Guess Bot is running!');
console.log('Open Telegram and send /init to your bot to begin.');
