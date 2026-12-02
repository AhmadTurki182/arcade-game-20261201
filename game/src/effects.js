// Backdrop and feedback: starfield, nebula, particles, floating text.
export function createStarfield(W, H) {
  const stars = [];
  for (let i = 0; i < 130; i++) {
    stars.push({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.6 + 0.4,
      speed: 12 + Math.random() * 42,
      tw: Math.random() * Math.PI * 2,
    });
  }
  return stars;
}

export function burst(G, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 220;
    G.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.5 + Math.random() * 0.4, max: 0.9,
      r: 1.5 + Math.random() * 2.5, color, dead: false,
    });
  }
}

export function addText(G, x, y, text, color) {
  G.texts.push({ x, y, text, color, life: 0.9, dead: false });
}

export function updateEffects(G, dt) {
  for (const s of G.stars) {
    s.y += s.speed * dt;
    s.tw += dt * 2;
    if (s.y > G.H + 4) { s.y = -4; s.x = Math.random() * G.W; }
  }
  for (const p of G.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= 0.98; p.vy *= 0.98;
    p.life -= dt;
    if (p.life <= 0) p.dead = true;
  }
  for (const t of G.texts) {
    t.y -= 34 * dt;
    t.life -= dt;
    if (t.life <= 0) t.dead = true;
  }
  G.particles = G.particles.filter((p) => !p.dead);
  G.texts = G.texts.filter((t) => !t.dead);
}

export function drawBackground(ctx, G) {
  // Deep indigo sky.
  const sky = ctx.createLinearGradient(0, 0, 0, G.H);
  sky.addColorStop(0, '#0a0d24');
  sky.addColorStop(0.55, '#0d1030');
  sky.addColorStop(1, '#05060f');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, G.W + 40, G.H + 40);
  // Two slow nebula glows.
  const neb1 = ctx.createRadialGradient(G.W * 0.22, G.H * 0.24, 10, G.W * 0.22, G.H * 0.24, 320);
  neb1.addColorStop(0, 'rgba(88, 60, 160, 0.20)');
  neb1.addColorStop(1, 'rgba(88, 60, 160, 0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(-20, -20, G.W + 40, G.H + 40);
  const neb2 = ctx.createRadialGradient(G.W * 0.82, G.H * 0.62, 10, G.W * 0.82, G.H * 0.62, 280);
  neb2.addColorStop(0, 'rgba(28, 110, 140, 0.16)');
  neb2.addColorStop(1, 'rgba(28, 110, 140, 0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(-20, -20, G.W + 40, G.H + 40);
  // Stars.
  for (const s of G.stars) {
    ctx.globalAlpha = 0.35 + Math.abs(Math.sin(s.tw)) * 0.6;
    ctx.fillStyle = '#cdd8ff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  // Distant lighthouse beam at the bottom edge, the thing we guard.
  const beam = ctx.createLinearGradient(0, G.H, 0, G.H - 190);
  beam.addColorStop(0, 'rgba(255, 214, 94, 0.16)');
  beam.addColorStop(1, 'rgba(255, 214, 94, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(G.W / 2 - 130, G.H);
  ctx.lineTo(G.W / 2 + 130, G.H);
  ctx.lineTo(G.W / 2 + 34, G.H - 190);
  ctx.lineTo(G.W / 2 - 34, G.H - 190);
  ctx.closePath();
  ctx.fill();
}

export function drawEffects(ctx, G) {
  for (const p of G.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px "Trebuchet MS", "Segoe UI", sans-serif';
  for (const t of G.texts) {
    ctx.globalAlpha = Math.max(0, t.life / 0.9);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}
