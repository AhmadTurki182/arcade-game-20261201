// Player bolts: light shots fired from the lantern ship.
export function updateBolts(G, dt) {
  for (const b of G.bolts) {
    b.y += b.vy * dt;
    b.x += b.vx * dt;
    if (b.y < -20 || b.x < -10 || b.x > G.W + 10) b.dead = true;
  }
  G.bolts = G.bolts.filter((b) => !b.dead);
}

export function drawBolts(ctx, G) {
  for (const b of G.bolts) {
    ctx.save();
    ctx.translate(b.x, b.y);
    const grad = ctx.createLinearGradient(0, -12, 0, 8);
    grad.addColorStop(0, '#fff7c4');
    grad.addColorStop(0.5, '#ffd65e');
    grad.addColorStop(1, 'rgba(255, 150, 60, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.quadraticCurveTo(5, -2, 0, 8);
    ctx.quadraticCurveTo(-5, -2, 0, -12);
    ctx.fill();
    ctx.restore();
  }
}
