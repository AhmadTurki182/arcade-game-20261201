# Lumen Drift

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/AhmadTurki182/arcade-game-20261201/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/AhmadTurki182/arcade-game-20261201/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game for the make.fun bounty "Make the best arcade
game". You pilot the last lantern ship across a dark sky, burning the
gloom wisps that drift down on it and catching the sparks they drop.

## How to play

- **Steer** with the mouse or the arrow keys / WASD.
- **Hold Space or the mouse button** to fire light bolts.
- **Chain kills** to raise the combo multiplier, up to x8 — a hit resets it.
- **Catch sparks** for bonus points; they are worth more the closer you
  dare to catch them. Rare hearts restore a life, rare novas clear the sky.
- **Waves escalate**: drifters, weaving wisps, diving wisps and big
  splitters that break into two. Three lives; game over shows the final
  score, the wave reached and the best score.

## Run it

Serve `game/` with any static server (or `node serve.ts`, then open
http://localhost:8080) and play in a desktop browser. No network
requests, no assets: every sprite is drawn in code and every sound is
synthesized with WebAudio.

## Structure

- `game/index.html` — the page and canvas.
- `game/src/main.js` — game loop, state machine, waves, collisions.
- `game/src/player.js` — the lantern ship: movement, firing, drawing.
- `game/src/enemies.js` — the four gloom wisps and their spawn patterns.
- `game/src/projectiles.js` — player light bolts.
- `game/src/pickups.js` — sparks, hearts and novas.
- `game/src/effects.js` — starfield, nebula, particles, floating text.
- `game/src/audio.js` — synthesized sound effects.
- `game/src/hud.js` — score, lives, wave number and all screens.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's library.
