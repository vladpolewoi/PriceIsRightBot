export type Language = 'ru' | 'ro';

export interface Translations {
  // Welcome & Setup
  welcome: string;
  scoringRules: string;
  chooseLanguage: string;
  languageSet: string;

  // Roles
  youAreViewer: string;
  youAreLeader: string;
  youAreAdmin: string;
  wantToLead: string;

  // Registration
  registrationOpen: string;
  registrationClosed: string;
  teamRegistered: string;
  teamAlreadyExists: string;
  youAlreadyLeader: string;
  teamKicked: string;
  teamNotFound: string;
  teamLeft: string;
  notALeader: string;
  regClosedCantJoin: string;
  invalidTeamName: string;

  // Game State
  gameNotStarted: string;
  gameInProgress: string;
  noActiveRound: string;
  roundInProgress: string;
  roundEnded: string;

  // Round
  roundStarted: string;
  roundNumber: string;
  timeToGuess: string;
  secondsLeft: string;
  roundEndingSoon: string;
  roundTimeUp: string;

  // Guessing
  guessReceived: string;
  alreadyGuessed: string;
  invalidGuess: string;
  cantGuessNow: string;
  onlyLeaderCanGuess: string;

  // Results
  roundResults: string;
  actualPrice: string;
  percentOff: string;
  points: string;
  noGuesses: string;
  exactMatch: string;

  // Leaderboard
  leaderboard: string;
  currentStandings: string;
  noTeams: string;

  // End Game
  gameOver: string;
  finalResults: string;
  winner: string;
  congratulations: string;
  thanks: string;

  // Teams list
  teamsList: string;
  teamsCount: string;
  noTeamsYet: string;

  // Status
  status: string;
  phase: string;
  phaseRegistration: string;
  phaseGame: string;
  phaseRound: string;
  phaseEnded: string;
  teamsRegistered: string;
  currentRound: string;

  // Admin
  adminOnly: string;
  newGameCreated: string;
  helpTitle: string;

  // Commands help
  helpAdmin: string;
  helpLeader: string;
  helpViewer: string;

  // Misc
  yes: string;
  no: string;
  team: string;
  place: string;
  speedBonus: string;
}

const ru: Translations = {
  welcome: '👋 Добро пожаловать в игру "Угадай Цену"!',
  scoringRules: `📊 Система очков:
┌─────────────┬────────────┐
│ Точность    │ Очки       │
├─────────────┼────────────┤
│ Точно       │ 1000       │
│ ±5%         │ 900-1000   │
│ ±15%        │ 600-800    │
│ ±30%        │ 350-500    │
│ ±50%        │ 100-200    │
│ >50%        │ 0          │
└─────────────┴────────────┘
⚡ Бонус +50 за быстрый ответ`,
  chooseLanguage: '🌐 Выберите язык / Alegeți limba:',
  languageSet: '✅ Язык установлен: Русский',

  youAreViewer: '👀 Вы зритель. Следите за игрой!',
  youAreLeader: '👑 Вы капитан команды',
  youAreAdmin: '🔧 Вы администратор',
  wantToLead: '💡 Хотите стать капитаном? Напишите: /lead НазваниеКоманды',

  registrationOpen: '📝 Регистрация открыта! Капитаны, пишите: /lead НазваниеКоманды',
  registrationClosed: '🔒 Регистрация закрыта',
  teamRegistered: '✅ Команда зарегистрирована',
  teamAlreadyExists: '❌ Команда с таким названием уже существует',
  youAlreadyLeader: '❌ Вы уже капитан команды',
  teamKicked: '🚫 Команда удалена из игры',
  teamNotFound: '❌ Команда не найдена',
  teamLeft: '👋 Вы покинули команду',
  notALeader: '❌ Вы не капитан команды',
  regClosedCantJoin: '🔒 Регистрация закрыта, присоединиться нельзя',
  invalidTeamName: '❌ Неверное название команды. Используйте буквы и цифры',

  gameNotStarted: '⏳ Игра ещё не началась',
  gameInProgress: '🎮 Игра идёт',
  noActiveRound: '⏸ Нет активного раунда. Ждите начала!',
  roundInProgress: '🎯 Раунд идёт! Отправляйте ответы!',
  roundEnded: '⏹ Раунд завершён',

  roundStarted: '🚀 РАУНД НАЧАЛСЯ!',
  roundNumber: '📍 Раунд',
  timeToGuess: '⏱ Время на ответ:',
  secondsLeft: 'сек',
  roundEndingSoon: '⚠️ Осталось 5 секунд!',
  roundTimeUp: '⏰ Время вышло!',

  guessReceived: '✅ Ответ принят',
  alreadyGuessed: '❌ Вы уже дали ответ в этом раунде',
  invalidGuess: '❌ Неверный формат. Напишите число, например: /guess 500',
  cantGuessNow: '❌ Сейчас нельзя отвечать',
  onlyLeaderCanGuess: '❌ Только капитан может отправлять ответы',

  roundResults: '📊 РЕЗУЛЬТАТЫ РАУНДА',
  actualPrice: '💰 Реальная цена',
  percentOff: 'ошибка',
  points: 'очков',
  noGuesses: '😴 Никто не дал ответ',
  exactMatch: '🎯 Точное попадание!',

  leaderboard: '📈 ТАБЛИЦА ЛИДЕРОВ',
  currentStandings: '📊 Текущий счёт',
  noTeams: 'Нет зарегистрированных команд',

  gameOver: '🏁 ИГРА ОКОНЧЕНА!',
  finalResults: '🏆 ФИНАЛЬНЫЕ РЕЗУЛЬТАТЫ',
  winner: '👑 ПОБЕДИТЕЛЬ',
  congratulations: '🎉 Поздравляем!',
  thanks: '❤️ Спасибо за игру!',

  teamsList: '👥 КОМАНДЫ',
  teamsCount: 'Всего команд',
  noTeamsYet: 'Пока нет команд',

  status: '📋 СТАТУС ИГРЫ',
  phase: 'Фаза',
  phaseRegistration: 'Регистрация',
  phaseGame: 'Игра',
  phaseRound: 'Раунд',
  phaseEnded: 'Завершено',
  teamsRegistered: 'Команд',
  currentRound: 'Текущий раунд',

  adminOnly: '🔒 Эта команда только для администратора',
  newGameCreated: '🆕 Новая игра создана! Регистрация открыта.',
  helpTitle: '📖 КОМАНДЫ',

  helpAdmin: `🔧 Команды администратора:
/round 550 - Начать раунд (цена 550, 60 сек)
/round 550 45 - Начать раунд (цена 550, 45 сек)
/stop - Остановить раунд досрочно
/reveal 500 - Показать другую цену
/newgame - Новая игра
/close - Закрыть регистрацию
/open - Открыть регистрацию
/teams - Список команд
/kick Название - Удалить команду
/scores - Таблица лидеров
/endgame - Завершить игру`,

  helpLeader: `👑 Команды капитана:
/guess 500 - Ответ (только во время раунда)
/myteam - Инфо о команде
/leave - Покинуть команду`,

  helpViewer: `👀 Команды зрителя:
/lead Название - Стать капитаном
/status - Статус игры
/scores - Таблица лидеров`,

  yes: 'Да',
  no: 'Нет',
  team: 'Команда',
  place: 'место',
  speedBonus: 'бонус за скорость',
};

const ro: Translations = {
  welcome: '👋 Bine ați venit la jocul "Ghicește Prețul"!',
  scoringRules: `📊 Sistem de puncte:
┌─────────────┬────────────┐
│ Precizie    │ Puncte     │
├─────────────┼────────────┤
│ Exact       │ 1000       │
│ ±5%         │ 900-1000   │
│ ±15%        │ 600-800    │
│ ±30%        │ 350-500    │
│ ±50%        │ 100-200    │
│ >50%        │ 0          │
└─────────────┴────────────┘
⚡ Bonus +50 pentru răspuns rapid`,
  chooseLanguage: '🌐 Выберите язык / Alegeți limba:',
  languageSet: '✅ Limba selectată: Română',

  youAreViewer: '👀 Sunteți spectator. Urmăriți jocul!',
  youAreLeader: '👑 Sunteți căpitanul echipei',
  youAreAdmin: '🔧 Sunteți administrator',
  wantToLead: '💡 Vreți să conduceți o echipă? Scrieți: /lead NumeEchipă',

  registrationOpen: '📝 Înregistrarea este deschisă! Căpitani, scrieți: /lead NumeEchipă',
  registrationClosed: '🔒 Înregistrarea este închisă',
  teamRegistered: '✅ Echipa a fost înregistrată',
  teamAlreadyExists: '❌ O echipă cu acest nume există deja',
  youAlreadyLeader: '❌ Sunteți deja căpitanul unei echipe',
  teamKicked: '🚫 Echipa a fost eliminată din joc',
  teamNotFound: '❌ Echipa nu a fost găsită',
  teamLeft: '👋 Ați părăsit echipa',
  notALeader: '❌ Nu sunteți căpitanul unei echipe',
  regClosedCantJoin: '🔒 Înregistrarea este închisă',
  invalidTeamName: '❌ Nume invalid. Folosiți litere și cifre',

  gameNotStarted: '⏳ Jocul nu a început încă',
  gameInProgress: '🎮 Jocul este în desfășurare',
  noActiveRound: '⏸ Nicio rundă activă. Așteptați!',
  roundInProgress: '🎯 Runda este în desfășurare! Trimiteți răspunsuri!',
  roundEnded: '⏹ Runda s-a încheiat',

  roundStarted: '🚀 RUNDA A ÎNCEPUT!',
  roundNumber: '📍 Runda',
  timeToGuess: '⏱ Timp pentru răspuns:',
  secondsLeft: 'sec',
  roundEndingSoon: '⚠️ Au rămas 5 secunde!',
  roundTimeUp: '⏰ Timpul a expirat!',

  guessReceived: '✅ Răspuns primit',
  alreadyGuessed: '❌ Ați răspuns deja în această rundă',
  invalidGuess: '❌ Format invalid. Scrieți un număr, ex: /guess 500',
  cantGuessNow: '❌ Nu puteți răspunde acum',
  onlyLeaderCanGuess: '❌ Doar căpitanul poate trimite răspunsuri',

  roundResults: '📊 REZULTATELE RUNDEI',
  actualPrice: '💰 Prețul real',
  percentOff: 'eroare',
  points: 'puncte',
  noGuesses: '😴 Nimeni nu a răspuns',
  exactMatch: '🎯 Potrivire exactă!',

  leaderboard: '📈 CLASAMENT',
  currentStandings: '📊 Scor curent',
  noTeams: 'Nu sunt echipe înregistrate',

  gameOver: '🏁 JOC TERMINAT!',
  finalResults: '🏆 REZULTATE FINALE',
  winner: '👑 CÂȘTIGĂTOR',
  congratulations: '🎉 Felicitări!',
  thanks: '❤️ Mulțumim pentru joc!',

  teamsList: '👥 ECHIPE',
  teamsCount: 'Total echipe',
  noTeamsYet: 'Nu sunt echipe încă',

  status: '📋 STATUS JOC',
  phase: 'Faza',
  phaseRegistration: 'Înregistrare',
  phaseGame: 'Joc',
  phaseRound: 'Rundă',
  phaseEnded: 'Terminat',
  teamsRegistered: 'Echipe',
  currentRound: 'Runda curentă',

  adminOnly: '🔒 Această comandă este doar pentru administrator',
  newGameCreated: '🆕 Joc nou creat! Înregistrarea este deschisă.',
  helpTitle: '📖 COMENZI',

  helpAdmin: `🔧 Comenzi administrator:
/round 550 - Începe runda (preț 550, 60 sec)
/round 550 45 - Începe runda (preț 550, 45 sec)
/stop - Oprește runda devreme
/reveal 500 - Arată alt preț
/newgame - Joc nou
/close - Închide înregistrarea
/open - Deschide înregistrarea
/teams - Lista echipelor
/kick Nume - Elimină echipa
/scores - Clasament
/endgame - Termină jocul`,

  helpLeader: `👑 Comenzi căpitan:
/guess 500 - Răspuns (doar în timpul rundei)
/myteam - Info echipă
/leave - Părăsește echipa`,

  helpViewer: `👀 Comenzi spectator:
/lead Nume - Devino căpitan
/status - Status joc
/scores - Clasament`,

  yes: 'Da',
  no: 'Nu',
  team: 'Echipa',
  place: 'loc',
  speedBonus: 'bonus viteză',
};

const translations: Record<Language, Translations> = { ru, ro };

export function t(lang: Language, key: keyof Translations): string {
  return translations[lang][key];
}

export function getTranslations(lang: Language): Translations {
  return translations[lang];
}
