// The gloom wisps: four enemy kinds, their spawn patterns and movement.
const COLORS = {
  drifter: '#b78cff',
  weaver: '#7fe3ff',
  diver: '#ff9d5c',
  splitter: '#ff6b9d',
};

export function makeEnemy(G, kind, x, y) {
  const base = {
    kind, x, y, t: 0, dead: false,
    color: COLORS[kind],
    interval: 0,
  };
  if (kind === 'drifter') return { ...base, r: 13, hp: 1, vy: 95, vx: 0 };
  if (kind === 'weaver') return { ...base, r: 13, hp: 1, vy: 80, vx: 90, phase: G.rng() * Math.PI * 2 };
  if (kind === 'diver') return { ...base, r: 15, hp: 2, vy: 0, vx: 0, hover: 0.9, diving: false };
  return { ...base, r: 26, hp: 3, vy: 55, vx: 0 }; // splitter
}

// Build one wave's spawn queue: kinds and gaps, shuffled by difficulty.
export function spawnWave(G, n) {
  const total = 6 + n * 3;
  const queue = [];
  for (let i = 0; i < total; i++) {
    const roll = G.rng();
    let kind = 'drifter';
    if (n >= 3 && roll < 0.16) kind = 'splitter';
    else if (n >= 2 && roll < 0.38) kind = 'diver';
    else if (roll < 0.62) kind = 'weaver';
    const x = 50 + G.rng() * (G.W - 100);
    queue.push({ kind, x, interval: Math.max(0.35, 1.05 - n * 0.06) });
  }
  return queue;
}

export function updateEnemies(G, dt) {
  for (const e of G.enemies) {
    if (e.dead) continue;
    e.t += dt;
    if (e.kind === 'drifter') {
      e.y += e.vy * dt;
      e.x += Math.sin(e.t * 1.4) * 12 * dt;
    } else if (e.kind === 'weaver') {
      e.y += e.vy * dt;
      e.x += Math.sin(e.t * 2.6 + (e.phase || 0)) * e.vx * dt;
    } else if (e.kind === 'diver') {
      if (!e.diving) {
        e.y += 70 * dt;
        e.hover -= dt;
        if (e.hover <= 0 && e.y > 60) {
          e.diving = true;
          const dx = G.player.x - e.x, dy = G.player.y - e.y;
          const len = Math.hypot(dx, dy) || 1;
          e.vx = (dx / len) * 330; e.vy = (dy / len) * 330;
        }
      } else {
        e.x += e.vx * dt; e.y += e.vy * dt;
      }
    } else { // splitter
      e.y += e.vy * dt;
      e.x += Math.sin(e.t * 0.9) * 20 * dt;
    }
    if (e.y > G.H + 50 || e.x < -60 || e.x > G.W + 60) e.dead = true;
  }
  G.enemies = G.enemies.filter((e) => !e.dead);
}

function drawWisp(ctx, e) {
  // A gloom wisp: dark body, glowing rim, angry eyes.
  ctx.save();
  ctx.translate(e.x, e.y);
  const pulse = 1 + Math.sin(e.t * 6) * 0.06;
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(10, 8, 24, 0.9)';
  ctx.strokeStyle = e.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, e.r, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // Inner swirl.
  ctx.strokeStyle = e.color;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.arc(0, 0, e.r * 0.55, e.t * 2, e.t * 2 + Math.PI * 1.4);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // Eyes.
  ctx.fillStyle = '#fff';
  const ey = -e.r * 0.15;
  ctx.beginPath(); ctx.arc(-e.r * 0.32, ey, e.r * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(e.r * 0.32, ey, e.r * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a0818';
  ctx.beginPath(); ctx.arc(-e.r * 0.32, ey + 1, e.r * 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(e.r * 0.32, ey + 1, e.r * 0.08, 0, Math.PI * 2); ctx.fill();
  if (e.kind === 'splitter') {
    ctx.strokeStyle = e.color;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + e.t;
      ctx.moveTo(Math.cos(a) * e.r, Math.sin(a) * e.r);
      ctx.lineTo(Math.cos(a) * (e.r + 7), Math.sin(a) * (e.r + 7));
    }
    ctx.stroke();
  }
  if (e.hp > 1) {
    ctx.fillStyle = e.color;
    for (let i = 0; i < e.hp; i++) ctx.fillRect(-9 + i * 7, e.r + 5, 5, 3);
  }
  ctx.restore();
}

export function drawEnemies(ctx, G) {
  for (const e of G.enemies) drawWisp(ctx, e);
}
