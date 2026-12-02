// Pickups: sparks worth score, hearts for a life, novas that clear the sky.
export function dropPickup(G, x, y) {
  const roll = G.rng();
  if (roll < 0.32) G.pickups.push({ kind: 'spark', x, y, vy: 55, r: 10, t: 0, dead: false });
  else if (roll < 0.35) G.pickups.push({ kind: 'heart', x, y, vy: 45, r: 12, t: 0, dead: false });
  else if (roll < 0.37) G.pickups.push({ kind: 'nova', x, y, vy: 45, r: 13, t: 0, dead: false });
}

export function updatePickups(G, dt) {
  for (const p of G.pickups) {
    p.t += dt;
    p.y += p.vy * dt;
    p.x += Math.sin(p.t * 2.2) * 18 * dt;
    // Sparks drift toward the lantern when it is near: risk pays.
    if (G.player && p.kind === 'spark') {
      const dx = G.player.x - p.x, dy = G.player.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d < 110 && d > 1) {
        p.x += (dx / d) * 190 * dt;
        p.y += (dy / d) * 190 * dt;
      }
    }
    if (p.y > G.H + 20) p.dead = true;
  }
  G.pickups = G.pickups.filter((p) => !p.dead);
}

export function drawPickups(ctx, G) {
  for (const p of G.pickups) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const bob = Math.sin(p.t * 4) * 2;
    ctx.translate(0, bob);
    if (p.kind === 'spark') {
      const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 18);
      glow.addColorStop(0, 'rgba(255, 215, 94, 0.9)');
      glow.addColorStop(1, 'rgba(255, 215, 94, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd75e';
      ctx.beginPath();
      ctx.moveTo(0, -9); ctx.lineTo(4, -4); ctx.lineTo(9, 0); ctx.lineTo(4, 4);
      ctx.lineTo(0, 9); ctx.lineTo(-4, 4); ctx.lineTo(-9, 0); ctx.lineTo(-4, -4);
      ctx.closePath(); ctx.fill();
    } else if (p.kind === 'heart') {
      ctx.fillStyle = '#ff6b81';
      ctx.beginPath();
      ctx.moveTo(0, 9);
      ctx.bezierCurveTo(-12, -1, -8, -11, 0, -4);
      ctx.bezierCurveTo(8, -11, 12, -1, 0, 9);
      ctx.fill();
    } else { // nova
      ctx.strokeStyle = '#7fe3ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + p.t;
        ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
        ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
      }
      ctx.stroke();
      ctx.fillStyle = '#dff6ff';
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
