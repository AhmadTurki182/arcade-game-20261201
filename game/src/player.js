// The lantern ship: movement, firing and the ship's own drawing.
import { sfx } from './audio.js';

export function createPlayer(x, y) {
  return {
    x, y, r: 14,
    vx: 0, vy: 0,
    cooldown: 0, fireRate: 0.12,
    invincible: 0, tilt: 0, flame: 0,
  };
}

function fire(G) {
  const p = G.player;
  G.bolts.push({ x: p.x - 7, y: p.y - 14, vy: -640, vx: -18, r: 5 });
  G.bolts.push({ x: p.x + 7, y: p.y - 14, vy: -640, vx: 18, r: 5 });
  if (G.mult >= 4) G.bolts.push({ x: p.x, y: p.y - 18, vy: -700, vx: 0, r: 5 });
  sfx.shoot();
}

export function updatePlayer(G, dt) {
  const p = G.player;
  const input = G.input;
  p.cooldown -= dt;
  p.invincible = Math.max(0, p.invincible - dt);
  p.flame += dt;

  const speed = 460;
  let ax = 0, ay = 0;
  if (input.keys.has('ArrowLeft') || input.keys.has('a')) ax -= 1;
  if (input.keys.has('ArrowRight') || input.keys.has('d')) ax += 1;
  if (input.keys.has('ArrowUp') || input.keys.has('w')) ay -= 1;
  if (input.keys.has('ArrowDown') || input.keys.has('s')) ay += 1;
  if (ax !== 0 || ay !== 0) {
    const len = Math.hypot(ax, ay);
    p.x += (ax / len) * speed * dt;
    p.y += (ay / len) * speed * dt;
    p.tilt = (ax / len) * 0.35;
  } else if (input.usingMouse) {
    const tx = Math.max(26, Math.min(G.W - 26, input.mouseX));
    const ty = Math.max(G.H * 0.35, Math.min(G.H - 42, input.mouseY));
    const dx = tx - p.x, dy = ty - p.y;
    p.x += dx * Math.min(1, dt * 14);
    p.y += dy * Math.min(1, dt * 14);
    p.tilt = Math.max(-0.4, Math.min(0.4, dx * 0.004));
  }
  p.x = Math.max(26, Math.min(G.W - 26, p.x));
  p.y = Math.max(G.H * 0.35, Math.min(G.H - 42, p.y));

  const firing = input.mouseDown || input.keys.has(' ');
  if (firing && p.cooldown <= 0) {
    fire(G);
    p.cooldown = p.fireRate;
  }
}

export function drawPlayer(ctx, G) {
  const p = G.player;
  if (p.invincible > 0 && Math.floor(p.flame * 14) % 2 === 0) return; // blink
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.tilt);
  // Glow.
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
  glow.addColorStop(0, 'rgba(255, 214, 94, 0.55)');
  glow.addColorStop(1, 'rgba(255, 214, 94, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill();
  // Lantern body: teardrop hull.
  ctx.fillStyle = '#2b3a6b';
  ctx.strokeStyle = '#ffd65e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.bezierCurveTo(13, -8, 14, 6, 0, 14);
  ctx.bezierCurveTo(-14, 6, -13, -8, 0, -20);
  ctx.fill(); ctx.stroke();
  // Flame window.
  const flick = Math.sin(p.flame * 9) * 1.5;
  ctx.fillStyle = '#ffd65e';
  ctx.beginPath();
  ctx.moveTo(0, -11 + flick * 0.4);
  ctx.bezierCurveTo(6, -2, 5, 5, 0, 8);
  ctx.bezierCurveTo(-5, 5, -6, -2, 0, -11 + flick * 0.4);
  ctx.fill();
  // Cap and fins.
  ctx.fillStyle = '#ffd65e';
  ctx.fillRect(-4, -24, 8, 4);
  ctx.fillStyle = '#7fe3ff';
  ctx.beginPath(); ctx.moveTo(-13, 8); ctx.lineTo(-20, 16); ctx.lineTo(-10, 14); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(13, 8); ctx.lineTo(20, 16); ctx.lineTo(10, 14); ctx.closePath(); ctx.fill();
  // Engine glow.
  ctx.fillStyle = 'rgba(127, 227, 255, 0.8)';
  ctx.beginPath(); ctx.arc(0, 17, 3 + Math.sin(p.flame * 22) * 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
