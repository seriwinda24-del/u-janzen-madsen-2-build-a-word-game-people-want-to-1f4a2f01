// scoring.js — every point in WORDVINE comes from here, so the numbers on
// screen always match the numbers the game banks.
import { addedLetter } from './dictionary.js';

export const BLOOM_LENGTH = 7;
export const BLOOM_BONUS = 50;
export const HINT_COST = 15;
export const WRONG_COST = 5;
export const MAX_WILTS = 3;
export const ROUND_SECONDS = 90;
export const ROUNDS_PER_GAME = 3;

const RARE_LETTERS = new Set(['j', 'q', 'x', 'z']);
export const RARE_BONUS = 15;

/** Points for growing `from` into `to` at the given streak (streak counts the
 *  successful grows in a row before this one). */
export function growPoints(from, to, streak) {
  const base = to.length * 10;
  const letter = addedLetter(from, to);
  const rare = letter && RARE_LETTERS.has(letter) ? RARE_BONUS : 0;
  const streakBonus = streak * 5;
  const bloom = to.length >= BLOOM_LENGTH ? BLOOM_BONUS : 0;
  return { base, rare, streakBonus, bloom, total: base + rare + streakBonus + bloom };
}

/** A one-line breakdown of a grow's points, for the feedback line. */
export function pointsLabel(parts) {
  const bits = [`+${parts.base}`];
  if (parts.rare) bits.push(`rare letter +${parts.rare}`);
  if (parts.streakBonus) bits.push(`streak +${parts.streakBonus}`);
  if (parts.bloom) bits.push(`BLOOM +${parts.bloom}`);
  return bits.join('  ·  ');
}
