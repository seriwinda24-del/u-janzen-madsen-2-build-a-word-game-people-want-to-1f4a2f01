// main.js — boot. Live play starts on the how-to screen with a 1-second timer;
// ?shot=how|play|bloom|end renders one frozen state for a screenshot instead.
import { newGame, tick } from './game.js';
import { render } from './render.js';
import { wire, wireGlobalKeys } from './input.js';
import { shotState } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const state = shot ? shotState(shot) || newGame() : newGame();

function redraw() {
  render(state);
  wire(state, redraw);
}

if (shot) {
  redraw();
} else {
  redraw();
  wireGlobalKeys(state, redraw);
  window.setInterval(() => {
    if (state.screen === 'play') {
      tick(state);
      redraw();
    }
  }, 1000);
}
