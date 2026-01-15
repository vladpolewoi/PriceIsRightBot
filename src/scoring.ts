import { RoundGuess, RoundResult } from './types';

/**
 * Scoring System:
 *
 * Accuracy based on error percentage:
 * - Exact match: 1000 points
 * - 0-5% off: 900-1000 points
 * - 5-15% off: 600-800 points
 * - 15-30% off: 350-500 points
 * - 30-50% off: 100-200 points
 * - >50% off: 0 points
 *
 * Speed bonus: +50 points if answered in first 25% of round time
 */

export function calculateScore(
  guess: number,
  actualPrice: number,
  guessTime: number,
  roundStartTime: number,
  roundDuration: number
): { points: number; speedBonus: boolean } {
  const errorPercent = Math.abs(guess - actualPrice) / actualPrice * 100;

  let points: number;

  if (guess === actualPrice) {
    points = 1000;
  } else if (errorPercent <= 5) {
    points = Math.round(1000 - errorPercent * 20);
  } else if (errorPercent <= 15) {
    points = Math.round(800 - (errorPercent - 5) * 20);
  } else if (errorPercent <= 30) {
    points = Math.round(500 - (errorPercent - 15) * 10);
  } else if (errorPercent <= 50) {
    points = Math.round(200 - (errorPercent - 30) * 5);
  } else {
    points = 0;
  }

  const elapsedTime = guessTime - roundStartTime;
  const speedThreshold = roundDuration * 0.25;
  const speedBonus = elapsedTime <= speedThreshold && points > 0;

  if (speedBonus) {
    points += 50;
  }

  return { points, speedBonus };
}

export function calculateRoundResults(
  guesses: Map<string, RoundGuess>,
  actualPrice: number,
  roundStartTime: number,
  roundDuration: number
): RoundResult[] {
  const results: RoundResult[] = [];

  for (const [teamName, guessData] of guesses) {
    const errorPercent = Math.abs(guessData.guess - actualPrice) / actualPrice * 100;
    const { points, speedBonus } = calculateScore(
      guessData.guess,
      actualPrice,
      guessData.timestamp,
      roundStartTime,
      roundDuration
    );

    results.push({
      teamName,
      guess: guessData.guess,
      error: Math.round(errorPercent * 10) / 10,
      points,
      speedBonus,
    });
  }

  // Sort by points descending
  results.sort((a, b) => b.points - a.points);

  return results;
}

export function getMedalEmoji(place: number): string {
  switch (place) {
    case 1: return '🥇';
    case 2: return '🥈';
    case 3: return '🥉';
    default: return '💀';
  }
}
