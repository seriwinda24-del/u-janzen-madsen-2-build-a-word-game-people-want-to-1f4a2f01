// render.js — every pixel the player sees. Each screen is one function of the
// game state, so the same code draws the live game and the screenshots.
import { MAX_WILTS, ROUND_SECONDS, ROUNDS_PER_GAME } from './scoring.js';
import { endReasonText } from './game.js';
import { wordCounts } from './dictionary.js';

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function mmss(seconds) {
  const s = Math.max(0, seconds);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function letterTiles(word, grownLetter) {
  return `<div class="tiles" aria-label="current word ${esc(word)}">` +
    [...word].map((ch, i) => {
      const hot = grownLetter !== undefined && ch === grownLetter && i === word.indexOf(grownLetter);
      return `<span class="tile${hot ? ' tile-hot' : ''}">${esc(ch.toUpperCase())}</span>`;
    }).join('') +
    `</div>`;
}

/** The vine: a stem with one leaf per grown word, oldest at the bottom.
 *  Labels sit clear of the leaves so every word stays readable. */
function vineSvg(chain) {
  const leaves = chain.map((step, i) => {
    const y = 318 - i * 46;
    const side = i % 2 === 0 ? 1 : -1;
    const ex = 150 + side * 38;
    const tx = 150 + side * 72;
    const anchor = side === 1 ? 'start' : 'end';
    const color = i === 0 ? '#8a6d3b' : (i >= 4 ? '#f2c14e' : '#58b368');
    return `<g>
      <path d="M150 ${y + 6} Q ${150 + side * 22} ${y - 4} ${ex} ${y - 8}" stroke="#2f7a3d" stroke-width="3" fill="none"/>
      <ellipse cx="${ex}" cy="${y - 8}" rx="24" ry="11" fill="${color}" transform="rotate(${side * -25} ${ex} ${y - 8})"/>
      <text x="${tx}" y="${y - 4}" class="vine-word" text-anchor="${anchor}">${esc(step.word.toUpperCase())}</text>
      <text x="${tx}" y="${y + 12}" class="vine-pts" text-anchor="${anchor}">${step.points ? `+${step.points}` : 'seed'}</text>
    </g>`;
  }).join('');
  return `<svg class="vine" viewBox="0 0 300 360" role="img" aria-label="vine of grown words">
    <path d="M150 350 C 138 280, 162 220, 150 150 C 144 100, 156 60, 150 18" stroke="#2f7a3d" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${leaves}
  </svg>`;
}

function header(state, title) {
  return `<header class="topbar">
    <div class="brand">🌱 WORDVINE</div>
    <div class="top-title">${esc(title)}</div>
    <div class="top-stats">
      <span class="stat">VINE ${state.round}/${ROUNDS_PER_GAME}</span>
      <span class="stat ${state.timeLeft <= 15 && state.screen === 'play' ? 'stat-hot' : ''}">⏱ ${mmss(state.timeLeft)}</span>
      <span class="stat stat-score">SCORE ${state.score}</span>
    </div>
  </header>`;
}

function renderHow(state) {
  const counts = wordCounts();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return `<div class="screen how">
    ${header(state, 'HOW TO PLAY')}
    <h1 class="game-title">WORDVINE</h1>
    <p class="tagline">Grow the word, grow the vine. One letter at a time.</p>
    <div class="rules">
      <div class="rule"><div class="rule-num">1</div><div><b>START WITH A SEED</b><br>Every vine starts as a 3-letter word, like <b>CAT</b>.</div></div>
      <div class="rule"><div class="rule-num">2</div><div><b>ADD EXACTLY ONE LETTER</b><br>Slip one letter in anywhere to make a new real word: CAT → CART → CHART → CHARTS.</div></div>
      <div class="rule"><div class="rule-num">3</div><div><b>KEEP IT GROWING</b><br>Each grow scores points. Reach 7 letters and the vine <b>BLOOMS (+50)</b>. Three wrong guesses wilt the vine.</div></div>
    </div>
    <div class="twist">✦ THE TWIST — the word itself is the vine. Every grow must keep all the old letters in order, so the path you pick decides how far you can grow. A careless grow dead-ends; a clever one blooms.</div>
    <div class="sample">${letterTiles('cat')}<span class="arrow">→</span>${letterTiles('cart')}<span class="arrow">→</span>${letterTiles('chart')}<span class="arrow">→</span>${letterTiles('charts')}</div>
    <div class="controls">CONTROLS — Type your word &amp; press <b>Enter</b> or click <b>GROW</b> · <b>HINT</b> reveals one grow (−15) · <b>HARVEST</b> banks the vine early · <b>R</b> starts a new game</div>
    <button class="big-btn" id="startBtn">▶ &nbsp;START GROWING — 3 VINES, 90 SECONDS EACH</button>
    <p class="fine">${total.toLocaleString('en-US')} everyday words in the garden · No two vines grow the same way</p>
  </div>`;
}

function renderPlay(state) {
  const fb = state.feedback;
  const wiltLeaves = Array.from({ length: MAX_WILTS }, (_, i) =>
    `<span class="wilt ${i < state.wilts ? 'wilt-dead' : ''}">${i < state.wilts ? '🥀' : '🌿'}</span>`).join('');
  const lastGrown = state.chain.length > 1 ? state.chain[state.chain.length - 1].word : null;
  return `<div class="screen play">
    ${header(state, 'GROW THE WORD')}
    <div class="play-grid">
      <aside class="vine-col">
        <h2>THE VINE</h2>
        ${vineSvg(state.chain)}
        <p class="vine-note">${state.chain.length} word${state.chain.length === 1 ? '' : 's'} grown · next: ${state.current.length + 1} letters</p>
      </aside>
      <section class="play-col">
        <p class="prompt">Add <b>ONE</b> letter to grow this word:</p>
        ${letterTiles(state.current)}
        <div class="input-row">
          <input id="guess" type="text" maxlength="${Math.min(8, state.current.length + 1)}" value="${esc(state.input)}" placeholder="type your grow…" autocomplete="off" spellcheck="false" aria-label="your grow">
          <button class="grow-btn" id="growBtn">GROW 🌱</button>
        </div>
        <p class="feedback fb-${fb.kind}" role="status">${esc(fb.text)}</p>
        <div class="play-actions">
          <button class="mini-btn" id="hintBtn">💡 HINT (${state.hintsLeft} left, −15)</button>
          <button class="mini-btn" id="harvestBtn">🧺 HARVEST — bank this vine</button>
        </div>
        <div class="chain-strip">
          <span class="chain-label">CHAIN</span>
          ${state.chain.map((s) => `<span class="chain-word">${esc(s.word.toUpperCase())}${s.points ? ` <b>+${s.points}</b>` : ''}</span>`).join('<span class="chain-arrow">→</span>')}
        </div>
        <p class="scoring">SCORE — each grow: length × 10 · streak +5 each · rare letter J/Q/X/Z +15 · 7 letters BLOOMS +50 · wrong guess −5</p>
      </section>
      <aside class="side-col">
        <h2>THIS VINE</h2>
        <div class="side-row"><span>Round score</span><b>${state.roundScore}</b></div>
        <div class="side-row"><span>Streak</span><b>🔥 ${state.streak}</b></div>
        <div class="side-row"><span>Wilts</span><b>${wiltLeaves}</b></div>
        <div class="side-row"><span>Hints left</span><b>${state.hintsLeft}</b></div>
        <div class="side-row"><span>Longest word</span><b>${state.current.toUpperCase()} (${state.current.length})</b></div>
        ${state.bloom ? '<div class="bloom-badge">🌸 BLOOMED!</div>' : ''}
        <h2>HOW IT WORKS</h2>
        <p class="side-help">Keep every letter of the old word, in order, and add one new letter anywhere — front, middle or end. CAT → <b>SCAT</b> works; CAT → DOG does not.</p>
      </aside>
    </div>
  </div>`;
}

function renderRoundEnd(state) {
  const reason = endReasonText(state.endReason);
  const grows = state.chain.length - 1;
  return `<div class="screen end">
    ${header(state, state.endReason === 'full' ? 'FULLY GROWN!' : 'VINE ' + state.round + ' DONE')}
    <h1 class="end-title">${state.endReason === 'full' ? '🌸 FULLY GROWN!' : state.endReason === 'wilted' ? '🥀 WILTED' : state.endReason === 'time' ? '🌇 TIME’S UP' : '🧺 HARVESTED'}</h1>
    <p class="end-reason">${esc(reason)}</p>
    <div class="end-chain">
      ${state.chain.map((s) => `<span class="end-word">${esc(s.word.toUpperCase())}<small>${s.points ? `+${s.points}` : 'seed'}</small></span>`).join('<span class="end-arrow">→</span>')}
    </div>
    <div class="score-card">
      <div class="score-row"><span>Words grown</span><b>${grows}</b></div>
      <div class="score-row"><span>Longest word</span><b>${esc(state.current.toUpperCase())} (${state.current.length} letters)</b></div>
      <div class="score-row"><span>Best streak</span><b>${state.streak} in a row</b></div>
      <div class="score-row big"><span>VINE ${state.round} SCORE</span><b>${state.roundScore} pts</b></div>
      <div class="score-row big"><span>TOTAL SCORE</span><b>${state.score} pts</b></div>
    </div>
    <button class="big-btn" id="nextBtn">${state.round >= ROUNDS_PER_GAME ? '🏆 &nbsp;SEE FINAL RESULTS' : `▶ &nbsp;GROW VINE ${state.round + 1} OF ${ROUNDS_PER_GAME}`}</button>
  </div>`;
}

function renderFinal(state) {
  const totalGrows = state.roundChains.reduce((n, c) => n + c.length - 1, 0);
  return `<div class="screen end">
    ${header(state, 'FINAL RESULTS')}
    <h1 class="end-title">🏆 THE GARDEN IS GROWN</h1>
    <p class="end-reason">Three vines, ${totalGrows} grows, one gardener. Here is how your garden did.</p>
    <div class="score-card">
      ${state.roundScores.map((s, i) => `<div class="score-row"><span>Vine ${i + 1} — ${esc(state.roundChains[i].join(' → ').toUpperCase())}</span><b>${s} pts</b></div>`).join('')}
      <div class="score-row big"><span>TOTAL SCORE</span><b>${state.score} pts</b></div>
      <div class="score-row"><span>Best vine</span><b>${esc(state.bestChain.join(' → ').toUpperCase())}</b></div>
    </div>
    <button class="big-btn" id="againBtn">↻ &nbsp;PLAY AGAIN — NEW SEEDS</button>
    <p class="fine">WORDVINE — grow the word, grow the vine.</p>
  </div>`;
}

export function render(state) {
  const app = document.getElementById('app');
  if (!app) return;
  if (state.screen === 'how') app.innerHTML = renderHow(state);
  else if (state.screen === 'play') app.innerHTML = renderPlay(state);
  else if (state.screen === 'roundEnd') app.innerHTML = renderRoundEnd(state);
  else app.innerHTML = renderFinal(state);
  const input = document.getElementById('guess');
  if (input) {
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }
}
