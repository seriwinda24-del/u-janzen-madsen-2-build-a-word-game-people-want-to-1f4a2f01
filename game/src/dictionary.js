// dictionary.js — the word list, turned into the lookups the game needs.
// WORDS is a flat list; this module groups it by length, answers "is this a
// word?" and "can this word grow from that one?", and picks seeds and hints.
import { WORDS } from './words.js';

export const MIN_LEN = 3;
export const MAX_LEN = 8;

const byLength = new Map();
for (const word of WORDS) {
  if (!byLength.has(word.length)) byLength.set(word.length, new Set());
  byLength.get(word.length).add(word);
}

export const WORD_SET = new Set(WORDS);

export function isWord(word) {
  return typeof word === 'string' && WORD_SET.has(word);
}

/** True when `longer` is `shorter` with exactly one letter inserted anywhere. */
export function growsFrom(shorter, longer) {
  if (!shorter || !longer) return false;
  if (longer.length !== shorter.length + 1) return false;
  let i = 0;
  let skipped = 0;
  for (const ch of longer) {
    if (i < shorter.length && ch === shorter[i]) i += 1;
    else skipped += 1;
  }
  return i === shorter.length && skipped === 1;
}

/** The one letter that was added to grow `shorter` into `longer`, or null. */
export function addedLetter(shorter, longer) {
  if (!growsFrom(shorter, longer)) return null;
  let i = 0;
  for (const ch of longer) {
    if (i < shorter.length && ch === shorter[i]) i += 1;
    else return ch;
  }
  return null;
}

/** Every dictionary word that grows from `word` (one letter longer). */
export function childrenOf(word) {
  const next = byLength.get(word.length + 1);
  if (!next) return [];
  const out = [];
  for (const cand of next) if (growsFrom(word, cand)) out.push(cand);
  return out.sort();
}

/** All 3-letter words that can grow at least once: the legal seeds. */
export function seeds() {
  return [...(byLength.get(MIN_LEN) || [])].filter((w) => childrenOf(w).length > 0).sort();
}

const depthMemo = new Map();
/** The most further grows possible from `word` (0 = fully grown). */
export function maxGrows(word) {
  if (depthMemo.has(word)) return depthMemo.get(word);
  const kids = childrenOf(word);
  const d = kids.length === 0 ? 0 : 1 + Math.max(...kids.map(maxGrows));
  depthMemo.set(word, d);
  return d;
}

/** Seeds whose best vine runs at least 3 grows deep: the ones worth playing. */
export function deepSeeds(minGrows = 3) {
  return seeds().filter((w) => maxGrows(w) >= minGrows).sort();
}

export function randomSeed(random = Math.random) {
  const list = deepSeeds();
  return list[Math.floor(random() * list.length)];
}

/** One possible next word, or null when the vine cannot grow further. */
export function hintFor(word, random = Math.random) {
  const kids = childrenOf(word);
  if (kids.length === 0) return null;
  return kids[Math.floor(random() * kids.length)];
}

/** How many words of each length the list holds (for the how-to screen). */
export function wordCounts() {
  const counts = {};
  for (const [len, set] of byLength) counts[len] = set.size;
  return counts;
}
