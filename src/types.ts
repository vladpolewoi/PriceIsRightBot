import { Language } from './i18n';

export type GamePhase = 'registration' | 'playing' | 'round_active' | 'ended';

export interface Team {
  name: string;
  leaderId: number;
  leaderUsername: string | undefined;
  score: number;
  createdAt: number;
}

export interface RoundGuess {
  teamName: string;
  guess: number;
  timestamp: number;
}

export interface RoundResult {
  teamName: string;
  guess: number;
  error: number;
  points: number;
  speedBonus: boolean;
}

export interface Round {
  number: number;
  startTime: number;
  duration: number;
  guesses: Map<string, RoundGuess>;
  ended: boolean;
  actualPrice?: number;
}

export interface UserState {
  id: number;
  chatId: number;
  language: Language;
  isAdmin: boolean;
}

export interface GameState {
  phase: GamePhase;
  language: Language;
  registrationOpen: boolean;
  teams: Map<string, Team>;
  leaderToTeam: Map<number, string>;
  currentRound: Round | null;
  roundNumber: number;
  users: Map<number, UserState>;
  adminId: number | null;
  roundTimer: NodeJS.Timeout | null;
  warningTimer: NodeJS.Timeout | null;
}

export function createInitialState(): GameState {
  return {
    phase: 'registration',
    language: 'ru',
    registrationOpen: true,
    teams: new Map(),
    leaderToTeam: new Map(),
    currentRound: null,
    roundNumber: 0,
    users: new Map(),
    adminId: null,
    roundTimer: null,
    warningTimer: null,
  };
}
