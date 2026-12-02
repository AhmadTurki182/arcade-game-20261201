// Lumen Drift — main loop, state machine and wiring.
// The game is a lantern-ship arcade shooter: steer with mouse or arrow
// keys, hold Space or the mouse button to fire, catch sparks, survive
// the waves. Score sits at the top, lives in the top-right corner, the
// wave number at the top-left, and game over shows the final score.
import { createPlayer, updatePlayer, drawPlayer } from './player.js';
import { spawnWave, makeEnemy, updateEnemies, drawEnemies } from './enemies.js';
import { updateBolts, drawBolts } from './projectiles.js';
import { updatePickups, drawPickups, dropPickup } from './pickups.js';
import { createStarfield, drawBackground, burst, addText, updateEffects, drawEffects } from './effects.js';
import { sfx } from './audio.js';
import { drawHUD, drawTitle, drawGameOver, drawWaveBanner, drawPaused } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// Deterministic RNG (mulberry32) so screenshot presets render the same
// scene every time. Real play seeds from the clock.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot'); // title | play | over — screenshot presets
const seed = params.has('seed') ? Number(params.get('seed')) : (Date.now() % 2147483647);

const G = {
  W: 1280, H: 720,
  state: 'title', // title | playing | waveclear | gameover
  paused: false,
  time: 0,
  score: 0, mult: 1, streak: 0, lives: 3, wave: 0,
  best: Number(localStorage.getItem('lumen-drift-best') || 0),
  player: null,
  enemies: [], bolts: [], pickups: [], particles: [], texts: [],
  stars: createStarfield(1280, 720),
  spawnQueue: [], spawnTimer: 0, waveTimer: 0,
  shake: 0, flash: 0,
  rng: mulberry32(seed),
  input: { mouseX: 640, mouseY: 600, mouseDown: false, keys: new Set(), usingMouse: false },
  muted: false,
};

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  G.W = window.innerWidth; G.H = window.innerHeight;
  canvas.width = Math.round(G.W * dpr); canvas.height = Math.round(G.H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

export function addScore(base, x, y, label) {
  const gained = base * G.mult;
  G.score += gained;
  G.streak += 1;
  G.mult = Math.min(8, 1 + Math.floor(G.streak / 5));
  addText(G, x, y, `+${gained}`, '#ffd75e');
  if (label) addText(G, x, y + 18, label, '#9fb4ff');
}

export function damagePlayer() {
  if (G.player.invincible > 0 || G.state !== 'playing') return;
  G.lives -= 1;
  G.streak = 0; G.mult = 1;
  G.shake = 14; G.flash = 0.5;
  sfx.hit();
  burst(G, G.player.x, G.player.y, '#ff5d5d', 26);
  statusEl.textContent = `Hit! ${G.lives} ${G.lives === 1 ? 'life' : 'lives'} left.`;
  if (G.lives <= 0) {
    gameOver();
  } else {
    G.player.invincible = 2;
  }
}

export function killEnemy(e) {
  const pts = { drifter: 100, weaver: 150, diver: 250, splitter: 300 }[e.kind] || 100;
  addScore(pts, e.x, e.y);
  burst(G, e.x, e.y, e.color, e.kind === 'splitter' ? 30 : 16);
  sfx.boom(e.kind === 'splitter');
  dropPickup(G, e.x, e.y);
  if (e.kind === 'splitter') {
    for (const dx of [-26, 26]) {
      G.enemies.push({
        kind: 'drifter', x: e.x + dx, y: e.y, r: 13, hp: 1,
        vy: 90, vx: dx * 1.6, t: 0, color: '#b78cff', score: 100,
      });
    }
  }
}

function startWave(n) {
  G.wave = n;
  G.spawnQueue = spawnWave(G, n);
  G.spawnTimer = 0.6;
  G.state = 'playing';
  sfx.wave();
  statusEl.textContent = `Wave ${n}.`;
}

function waveCleared() {
  const bonus = 250 * G.wave;
  G.score += bonus;
  G.state = 'waveclear';
  G.waveTimer = 2.5;
  sfx.wave();
  statusEl.textContent = `Wave ${G.wave} clear! Bonus ${bonus}.`;
}

export function gameOver() {
  G.state = 'gameover';
  G.flash = 0.8;
  sfx.gameover();
  if (G.score > G.best) {
    G.best = G.score;
    localStorage.setItem('lumen-drift-best', String(G.best));
  }
  statusEl.textContent = `Game over. Final score ${G.score}, wave ${G.wave}.`;
}

export function startGame() {
  G.score = 0; G.mult = 1; G.streak = 0; G.lives = 3;
  G.enemies = []; G.bolts = []; G.pickups = []; G.particles = []; G.texts = [];
  G.player = createPlayer(G.W / 2, G.H - 90);
  G.input.mouseX = G.W / 2; G.input.mouseY = G.H - 90;
  startWave(1);
}

function nextWave() {
  startWave(G.wave + 1);
}

// ---- screenshot presets: real game states, jumped to directly ----
function applyShot() {
  if (shot === 'play') {
    startGame();
    G.wave = 3; G.score = 1250; G.mult = 3; G.streak = 12;
    // Hold fire so the shot shows live bolts streaming from the ship.
    G.input.mouseDown = true;
    G.spawnQueue = spawnWave(G, 3);
    // Pre-place a busy mid-wave scene: enemies, bolts, sparks.
    for (let i = 0; i < 9; i++) {
      const kind = ['drifter', 'weaver', 'diver', 'splitter'][i % 4];
      G.enemies.push({
        kind, x: 120 + i * 115 + G.rng() * 40, y: 90 + (i % 3) * 70,
        r: kind === 'splitter' ? 26 : 15, hp: kind === 'splitter' ? 3 : kind === 'diver' ? 2 : 1,
        vy: 60 + G.rng() * 40, vx: 0, t: G.rng() * 3,
        color: { drifter: '#b78cff', weaver: '#7fe3ff', diver: '#ff9d5c', splitter: '#ff6b9d' }[kind],
      });
    }
    for (let i = 0; i < 4; i++) {
      G.bolts.push({ x: G.player.x - 60 + i * 40, y: G.player.y - 80 - i * 55, vy: -640, r: 5 });
    }
    G.pickups.push({ kind: 'spark', x: G.player.x + 90, y: G.player.y - 150, vy: 55, r: 10, t: 0 });
    G.pickups.push({ kind: 'spark', x: G.player.x - 130, y: G.player.y - 220, vy: 55, r: 10, t: 1 });
    burst(G, 300, 220, '#b78cff', 10);
    burst(G, 900, 160, '#7fe3ff', 10);
  } else if (shot === 'over') {
    startGame();
    G.score = 4280; G.wave = 6; G.lives = 0; G.best = Math.max(G.best, 4280);
    G.state = 'gameover';
    G.enemies = [];
  }
  // shot=title (or none): title screen, the default.
}

// ---- input ----
canvas.addEventListener('mousemove', (e) => {
  G.input.mouseX = e.clientX; G.input.mouseY = e.clientY; G.input.usingMouse = true;
});
canvas.addEventListener('mousedown', (e) => {
  G.input.mouseDown = true;
  sfx.unlock();
  if (G.state === 'title' || G.state === 'gameover') startGame();
});
window.addEventListener('mouseup', () => { G.input.mouseDown = false; });
window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  G.input.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  sfx.unlock();
  if (e.key === 'Enter' && (G.state === 'title' || G.state === 'gameover')) startGame();
  if ((e.key === 'r' || e.key === 'R') && G.state === 'gameover') startGame();
  if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && G.state === 'playing') G.paused = !G.paused;
  if (e.key === 'm' || e.key === 'M') { G.muted = !G.muted; sfx.setMuted(G.muted); }
});
window.addEventListener('keyup', (e) => {
  G.input.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
});

// ---- collisions ----
function collide() {
  // Bolts vs enemies.
  for (const b of G.bolts) {
    if (b.dead) continue;
    for (const e of G.enemies) {
      if (e.dead) continue;
      const dx = b.x - e.x, dy = b.y - e.y;
      const rr = b.r + e.r;
      if (dx * dx + dy * dy < rr * rr) {
        b.dead = true; e.hp -= 1;
        burst(G, b.x, b.y, '#ffe9a8', 4);
        if (e.hp <= 0) { e.dead = true; killEnemy(e); }
        break;
      }
    }
  }
  // Enemies vs player.
  if (G.player && G.player.invincible <= 0) {
    for (const e of G.enemies) {
      if (e.dead) continue;
      const dx = e.x - G.player.x, dy = e.y - G.player.y;
      const rr = e.r + G.player.r - 4;
      if (dx * dx + dy * dy < rr * rr) {
        e.dead = true;
        burst(G, e.x, e.y, e.color, 18);
        damagePlayer();
        break;
      }
    }
  }
  // Pickups vs player.
  if (G.player) {
    for (const p of G.pickups) {
      if (p.dead) continue;
      const dx = p.x - G.player.x, dy = p.y - G.player.y;
      const rr = p.r + G.player.r + 6;
      if (dx * dx + dy * dy < rr * rr) {
        p.dead = true;
        if (p.kind === 'spark') { addScore(50, p.x, p.y, 'SPARK'); sfx.pickup(); }
        else if (p.kind === 'heart') {
          G.lives = Math.min(5, G.lives + 1);
          addText(G, p.x, p.y, '+1 LIFE', '#7dff9a'); sfx.pickup();
        } else if (p.kind === 'nova') {
          for (const e of G.enemies) if (!e.dead) { e.dead = true; killEnemy(e); }
          addText(G, p.x, p.y, 'NOVA!', '#ffd75e'); sfx.boom(true);
        }
      }
    }
  }
  G.bolts = G.bolts.filter((b) => !b.dead);
  G.enemies = G.enemies.filter((e) => !e.dead);
  G.pickups = G.pickups.filter((p) => !p.dead);
}

// ---- main loop ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.time += dt;
  if (!G.paused) {
    if (G.state === 'playing') {
      // Spawn from the wave queue.
      G.spawnTimer -= dt;
      if (G.spawnQueue.length > 0 && G.spawnTimer <= 0) {
        const next = G.spawnQueue.shift();
        G.enemies.push(makeEnemy(G, next.kind, next.x, -30));
        G.spawnTimer = next.interval;
      }
      updatePlayer(G, dt);
      updateEnemies(G, dt);
      updateBolts(G, dt);
      updatePickups(G, dt);
      collide();
      if (G.spawnQueue.length === 0 && G.enemies.length === 0 && G.state === 'playing') waveCleared();
    } else if (G.state === 'waveclear') {
      G.waveTimer -= dt;
      updateEffects(G, dt);
      if (G.waveTimer <= 0) nextWave();
    }
    updateEffects(G, dt);
  }
  // ---- draw ----
  ctx.save();
  if (G.shake > 0) {
    ctx.translate((G.rng() - 0.5) * G.shake, (G.rng() - 0.5) * G.shake);
    G.shake = Math.max(0, G.shake - dt * 30);
  }
  drawBackground(ctx, G);
  if (G.state === 'title') {
    drawTitle(ctx, G);
  } else {
    drawEnemies(ctx, G);
    drawPickups(ctx, G);
    drawBolts(ctx, G);
    if (G.player) drawPlayer(ctx, G);
    drawEffects(ctx, G);
    drawHUD(ctx, G);
    if (G.state === 'waveclear') drawWaveBanner(ctx, G);
    if (G.state === 'gameover') drawGameOver(ctx, G);
    if (G.paused) drawPaused(ctx, G);
  }
  if (G.flash > 0) {
    ctx.fillStyle = `rgba(255, 80, 80, ${G.flash * 0.35})`;
    ctx.fillRect(-20, -20, G.W + 40, G.H + 40);
    G.flash = Math.max(0, G.flash - dt * 1.5);
  }
  ctx.restore();
  requestAnimationFrame(frame);
}

applyShot();
requestAnimationFrame(frame);
