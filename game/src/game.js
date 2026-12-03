// game.js — the state machine: screens, rounds, guesses, timer, wilts.
// Rendering lives in render.js; this file only decides what happens.
import { childrenOf, hintFor, isWord, randomSeed, growsFrom } from './dictionary.js';
import { BLOOM_LENGTH, HINT_COST, MAX_WILTS, ROUND_SECONDS, ROUNDS_PER_GAME, WRONG_COST, growPoints, pointsLabel } from './scoring.js';

export const SCREENS = ['how', 'play', 'roundEnd', 'final'];

export function newGame() {
  return {
    screen: 'how',
    round: 1,
    seed: '',
    current: '',
    chain: [],
    input: '',
    score: 0,
    roundScore: 0,
    streak: 0,
    wilts: 0,
    hintsLeft: 3,
    timeLeft: ROUND_SECONDS,
    feedback: { kind: 'info', text: 'Type a word that grows the vine, then press Enter.' },
    roundScores: [],
    roundChains: [],
    endReason: '',
    bloom: false,
    bestChain: [],
  };
}

export function startRound(state, seed) {
  const first = seed || randomSeed();
  state.screen = 'play';
  state.seed = first;
  state.current = first;
  state.chain = [{ word: first, points: 0, note: 'seed word' }];
  state.input = '';
  state.roundScore = 0;
  state.streak = 0;
  state.wilts = 0;
  state.hintsLeft = 3;
  state.timeLeft = ROUND_SECONDS;
  state.feedback = { kind: 'info', text: `Grow ${first.toUpperCase()} — add ONE letter to make a new word.` };
  state.endReason = '';
  state.bloom = false;
  return state;
}

export function startGame(state) {
  state.round = 1;
  state.score = 0;
  state.roundScores = [];
  state.roundChains = [];
  state.bestChain = [];
  return startRound(state);
}

/** What a guess is worth, or why it fails. Never mutates state. */
export function judgeGuess(state, raw) {
  const guess = raw.trim().toLowerCase();
  if (!guess) return { ok: false, reason: 'Type a word first.' };
  if (guess === state.current) return { ok: false, reason: `"${guess.toUpperCase()}" is the word you already have — add a letter.` };
  if (!/^[a-z]+$/.test(guess)) return { ok: false, reason: 'Letters only — no numbers or spaces.' };
  if (guess.length !== state.current.length + 1) {
    return { ok: false, reason: `Add exactly ONE letter: "${state.current.toUpperCase()}" (${state.current.length}) needs a ${state.current.length + 1}-letter word.` };
  }
  if (!growsFrom(state.current, guess)) {
    return { ok: false, reason: `"${guess.toUpperCase()}" is not "${state.current.toUpperCase()}" plus one letter — keep every letter in order.` };
  }
  if (!isWord(guess)) return { ok: false, reason: `"${guess.toUpperCase()}" is not in the garden's word list — try another grow.` };
  return { ok: true, guess };
}

/** Apply a submitted guess. Returns true when the round should keep going. */
export function submitGuess(state, raw) {
  const judged = judgeGuess(state, raw);
  state.input = '';
  if (!judged.ok) {
    state.wilts += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - WRONG_COST);
    state.roundScore = Math.max(0, state.roundScore - WRONG_COST);
    state.feedback = { kind: 'err', text: `${judged.reason}  (−${WRONG_COST} pts, wilt ${state.wilts}/${MAX_WILTS})` };
    if (state.wilts >= MAX_WILTS) {
      endRound(state, 'wilted');
      return false;
    }
    return true;
  }
  const parts = growPoints(state.current, judged.guess, state.streak);
  state.streak += 1;
  state.current = judged.guess;
  state.chain.push({ word: judged.guess, points: parts.total, note: pointsLabel(parts) });
  state.score += parts.total;
  state.roundScore += parts.total;
  if (judged.guess.length >= BLOOM_LENGTH) state.bloom = true;
  const kids = childrenOf(state.current);
  if (parts.bloom) {
    state.feedback = { kind: 'bloom', text: `BLOOM! ${judged.guess.toUpperCase()} reached ${judged.guess.length} letters — ${pointsLabel(parts)}` };
  } else {
    state.feedback = { kind: 'ok', text: `${judged.guess.toUpperCase()} grew the vine — ${pointsLabel(parts)}` };
  }
  if (kids.length === 0) {
    endRound(state, 'full');
    return false;
  }
  return true;
}

export function useHint(state) {
  if (state.hintsLeft <= 0) {
    state.feedback = { kind: 'err', text: 'No hints left this vine — trust your eyes.' };
    return;
  }
  const hint = hintFor(state.current);
  if (!hint) {
    state.feedback = { kind: 'err', text: 'No grow exists from here — harvest the vine!' };
    return;
  }
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - HINT_COST);
  state.roundScore = Math.max(0, state.roundScore - HINT_COST);
  state.feedback = { kind: 'hint', text: `Hint (−${HINT_COST} pts): try "${hint.toUpperCase()}" — or find your own grow.` };
}

export function harvest(state) {
  endRound(state, 'harvest');
}

export function tick(state) {
  if (state.screen !== 'play') return;
  state.timeLeft -= 1;
  if (state.timeLeft <= 0) endRound(state, 'time');
}

function endRound(state, reason) {
  state.screen = 'roundEnd';
  state.endReason = reason;
  state.roundScores.push(state.roundScore);
  state.roundChains.push(state.chain.map((c) => c.word));
  if (state.chain.length > state.bestChain.length) state.bestChain = state.chain.map((c) => c.word);
}

export function nextRound(state) {
  if (state.round >= ROUNDS_PER_GAME) {
    state.screen = 'final';
    return state;
  }
  state.round += 1;
  return startRound(state);
}

export function endReasonText(reason) {
  if (reason === 'full') return 'FULLY GROWN — no word can grow from here. The vine is complete!';
  if (reason === 'wilted') return 'WILTED — three wrong guesses in a row. The vine droops, but its words still count.';
  if (reason === 'time') return "TIME'S UP — the sun set on this vine. Its words still count.";
  return 'HARVESTED — you banked the vine while it was still growing.';
}
