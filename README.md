# WORDVINE — Grow the word, grow the vine

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/seriwinda24-del/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/seriwinda24-del/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for the [make.fun](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) bounty **"Build a Word Game People Want to Play"** ($100 prize, 10 paid places).

## The game

Every vine starts as a 3-letter seed word, like **CAT**. Grow it by adding
**exactly one letter** anywhere — front, middle or end — to make a new real
word: CAT → CART → CHART → CHARTS. The word itself is the vine: every grow
must keep all the old letters in order, so the path you pick decides how far
you can grow. A careless grow dead-ends; a clever one blooms.

- **3 vines per game, 90 seconds each.** Each grow scores length × 10 points,
  plus a streak bonus, plus +15 for a rare letter (J/Q/X/Z).
- **BLOOM (+50):** reach a 7-letter word and the vine blooms.
- **Hints (−15):** reveal one possible grow, 3 per vine.
- **Wilts:** three wrong guesses in a row wilt the vine; harvest early to bank
  your score.
- **2,400+ everyday words** in the garden, with chains up to 7 letters deep.

## Controls

Type your word and press **Enter** or click **GROW**. **HINT** reveals one
grow, **HARVEST** banks the vine early, **R** starts a new game.

## Play it

Serve `game/` with any static server and open `index.html` in desktop
Chrome — no install, no network:

```sh
python3 -m http.server --directory game 8000
# open http://localhost:8000/
```

## Layout

- `game/index.html` + `game/styles.css` — the page and its look
- `game/src/main.js` — boot (live play, or `?shot=` for screenshots)
- `game/src/game.js` — state machine: rounds, guesses, timer, wilts
- `game/src/render.js` — every screen the player sees
- `game/src/input.js` — keyboard and mouse
- `game/src/dictionary.js` — lookups: is it a word, can it grow, seeds, hints
- `game/src/scoring.js` — every point in the game
- `game/src/words.js` — the garden's word list
- `game/src/shots.js` — deterministic states for the screenshots
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via the vendored make.fun library
- `screenshots/` — real renders of the game in a browser
