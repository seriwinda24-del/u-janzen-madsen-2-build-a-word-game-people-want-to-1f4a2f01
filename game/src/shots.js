// shots.js — deterministic states for the screenshots. Each one is a real game
// state drawn by the same render code as live play, with fixed words, scores
// and feedback so the screenshots are reproducible. ?shot=how|play|bloom|end
import { newGame } from './game.js';

function base(overrides) {
  const state = newGame();
  return Object.assign(state, overrides);
}

/** The how-to-play screen, exactly as a new player sees it. */
function shotHow() {
  return newGame();
}

/** A round in progress: three words grown, a fourth typed and ready to grow. */
function shotPlay() {
  return base({
    screen: 'play',
    round: 1,
    seed: 'cat',
    current: 'chart',
    chain: [
      { word: 'cat', points: 0, note: 'seed word' },
      { word: 'cart', points: 40, note: '+40' },
      { word: 'chart', points: 55, note: '+50 · streak +5' },
    ],
    input: 'charts',
    score: 95,
    roundScore: 95,
    streak: 2,
    wilts: 0,
    hintsLeft: 3,
    timeLeft: 72,
    feedback: { kind: 'ok', text: 'CHART grew the vine — +50 · streak +5' },
  });
}

/** A vine that just bloomed: five words grown, 7 letters, BLOOM bonus banked. */
function shotBloom() {
  return base({
    screen: 'play',
    round: 2,
    seed: 'are',
    current: 'scarred',
    chain: [
      { word: 'are', points: 0, note: 'seed word' },
      { word: 'care', points: 40, note: '+40' },
      { word: 'cared', points: 55, note: '+50 · streak +5' },
      { word: 'scared', points: 70, note: '+60 · streak +10' },
      { word: 'scarred', points: 135, note: '+70 · streak +15 · BLOOM +50' },
    ],
    input: '',
    score: 300,
    roundScore: 300,
    streak: 4,
    wilts: 1,
    hintsLeft: 2,
    timeLeft: 41,
    feedback: { kind: 'bloom', text: 'BLOOM! SCARRED reached 7 letters — +70 · streak +15 · BLOOM +50' },
    bloom: true,
  });
}

/** The end of a round: the full chain and the score breakdown. */
function shotEnd() {
  return base({
    screen: 'roundEnd',
    round: 2,
    seed: 'are',
    current: 'scarred',
    chain: [
      { word: 'are', points: 0, note: 'seed word' },
      { word: 'care', points: 40, note: '+40' },
      { word: 'cared', points: 55, note: '+50 · streak +5' },
      { word: 'scared', points: 70, note: '+60 · streak +10' },
      { word: 'scarred', points: 135, note: '+70 · streak +15 · BLOOM +50' },
    ],
    score: 300,
    roundScore: 300,
    streak: 4,
    wilts: 1,
    hintsLeft: 2,
    timeLeft: 41,
    endReason: 'full',
    roundScores: [95, 300],
    roundChains: [['cat', 'cart', 'chart'], ['are', 'care', 'cared', 'scared', 'scarred']],
    bloom: true,
  });
}

export const SHOTS = { how: shotHow, play: shotPlay, bloom: shotBloom, end: shotEnd };

export function shotState(name) {
  const make = SHOTS[name];
  return make ? make() : null;
}
