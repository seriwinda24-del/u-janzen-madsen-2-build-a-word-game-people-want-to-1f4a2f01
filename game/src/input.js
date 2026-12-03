// input.js — keyboard and mouse. One function wires a freshly rendered screen
// to the state machine; main.js calls it after every render.
import { harvest, nextRound, startGame, submitGuess, useHint } from './game.js';

export function wire(state, onChange) {
  const startBtn = document.getElementById('startBtn');
  if (startBtn) startBtn.addEventListener('click', () => { startGame(state); onChange(); });

  const nextBtn = document.getElementById('nextBtn');
  if (nextBtn) nextBtn.addEventListener('click', () => { nextRound(state); onChange(); });

  const againBtn = document.getElementById('againBtn');
  if (againBtn) againBtn.addEventListener('click', () => { startGame(state); onChange(); });

  const guess = document.getElementById('guess');
  const growBtn = document.getElementById('growBtn');
  if (guess && growBtn) {
    guess.focus();
    const submit = () => {
      if (state.screen !== 'play') return;
      submitGuess(state, guess.value);
      onChange();
    };
    growBtn.addEventListener('click', submit);
    guess.addEventListener('input', () => { state.input = guess.value; });
    guess.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); submit(); }
    });
  }

  const hintBtn = document.getElementById('hintBtn');
  if (hintBtn) hintBtn.addEventListener('click', () => { useHint(state); onChange(); });

  const harvestBtn = document.getElementById('harvestBtn');
  if (harvestBtn) harvestBtn.addEventListener('click', () => { harvest(state); onChange(); });
}

/** Global keys that work on any screen: R starts a new game. */
export function wireGlobalKeys(state, onChange) {
  document.addEventListener('keydown', (event) => {
    if ((event.key === 'r' || event.key === 'R') && state.screen !== 'play') {
      startGame(state);
      onChange();
    }
  });
}
