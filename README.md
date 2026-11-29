# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/quintana111/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/quintana111/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A slow, calm web puzzle for winding down. A night ring turns gently on its
own; six glowing wisps drift around it, each with a home hollow on the ring.
Turn the ring — drag it, or use the arrow keys — until each hollow meets its
wisp. A wisp that finds its hollow settles with a soft pulse and a quiet bell
chime, the scene dims one step, and the sound quiets one step. When all six
wisps are home, the night is at its darkest and a breathing cue appears: a
moon circle that slowly opens and closes, "breathe in…" and "breathe out…",
three slow breaths, then a quiet "goodnight."

There is no hurry here: nothing is counted, nothing runs out, nothing can be
lost. A wisp that misses its hollow simply keeps drifting until the ring
brings them together. One session lasts a few slow minutes.

## Play

Serve the `game/` folder with any static server and open `index.html`:

```sh
python3 -m http.server 8000 --directory game
```

Then open http://127.0.0.1:8000 in desktop Chrome. Drag the ring, or hold
the ← and → keys (A / D work too). Press M to mute the sound; sound starts
only after your first gesture. Press any key or tap to begin, and again to
play a fresh night after goodnight.

## Files

- `game/index.html` — the page, canvas and status line.
- `game/src/config.js` — palette, timings and tuning constants.
- `game/src/random.js` — seeded random numbers (mulberry32).
- `game/src/world.js` — the puzzle state: ring, wisps, hollows, settling, dimming.
- `game/src/input.js` — pointer drag and keyboard turning, eased.
- `game/src/render.js` — canvas painting: sky, moon, hills, ring, wisps, dimming.
- `game/src/sound.js` — WebAudio: a soft pad that quiets, a bell per settle.
- `game/src/breath.js` — the closing breathing cue: pace and count of breaths.
- `game/src/shots.js` — deterministic staging for `?shot=` screenshots.
- `game/src/main.js` — boot and the fixed-step loop: title, play, breath, goodnight.
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output`
  (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.
- `screenshots/` — four real renders: opening dusk, mid-session, deep night,
  and the breathing cue.

All art and sound are procedural; the game loads nothing over the network.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=pkyr5nq4&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
