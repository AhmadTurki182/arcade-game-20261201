// On-screen display: score at the top, lives in a corner, wave number,
// and the title, wave banner, pause and game-over screens.
const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

function lanternIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#2b3a6b';
  ctx.strokeStyle = '#ffd65e'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.bezierCurveTo(6, -3, 6, 4, 0, 7);
  ctx.bezierCurveTo(-6, 4, -6, -3, 0, -9);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd65e';
  ctx.beginPath(); ctx.arc(0, -1, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawHUD(ctx, G) {
  const W = G.W;
  // Top strip.
  ctx.fillStyle = 'rgba(5, 6, 15, 0.55)';
  ctx.fillRect(0, 0, W, 58);
  ctx.strokeStyle = 'rgba(255, 214, 94, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, 58); ctx.lineTo(W, 58); ctx.stroke();
  // Wave, top-left.
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#9fb4ff';
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillText(`WAVE ${G.wave}`, 18, 36);
  // Score, top-center, big.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd75e';
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText(G.score.toLocaleString('en-US'), W / 2, 38);
  if (G.mult > 1) {
    ctx.fillStyle = '#7fe3ff';
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText(`COMBO x${G.mult}`, W / 2, 54);
  }
  // Lives, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fb4ff';
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('LIVES', W - 18, 22);
  for (let i = 0; i < G.lives; i++) lanternIcon(ctx, W - 30 - i * 26, 40, 1);
  // Controls hint, bottom-left, faint.
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(159, 180, 255, 0.55)';
  ctx.font = `13px ${FONT}`;
  ctx.fillText('Mouse / arrows to steer — hold Space or click to fire — P pause — M mute', 14, G.H - 14);
}

export function drawTitle(ctx, G) {
  const W = G.W, H = G.H;
  ctx.textAlign = 'center';
  // Lantern emblem.
  ctx.save();
  ctx.translate(W / 2, H * 0.24);
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 90);
  glow.addColorStop(0, 'rgba(255, 214, 94, 0.5)');
  glow.addColorStop(1, 'rgba(255, 214, 94, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.fill();
  lanternIcon(ctx, 0, 0, 4.2);
  ctx.restore();
  ctx.fillStyle = '#ffd75e';
  ctx.font = `bold 64px ${FONT}`;
  ctx.fillText('LUMEN DRIFT', W / 2, H * 0.44);
  ctx.fillStyle = '#cdd8ff';
  ctx.font = `20px ${FONT}`;
  ctx.fillText('Guard the last lantern. Burn the gloom. Catch the sparks.', W / 2, H * 0.44 + 38);
  ctx.fillStyle = '#9fb4ff';
  ctx.font = `17px ${FONT}`;
  ctx.fillText('Mouse or arrow keys to steer  •  Hold Space or click to fire', W / 2, H * 0.58);
  ctx.fillText('Wisps dive and split — chain kills to raise the combo up to x8', W / 2, H * 0.58 + 28);
  ctx.fillText('Sparks are worth more the closer you dare to catch them', W / 2, H * 0.58 + 56);
  const blink = Math.sin(G.time * 4) > -0.2;
  if (blink) {
    ctx.fillStyle = '#ffd75e';
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText('CLICK OR PRESS ENTER TO PLAY', W / 2, H * 0.74);
  }
  if (G.best > 0) {
    ctx.fillStyle = '#9fb4ff';
    ctx.font = `16px ${FONT}`;
    ctx.fillText(`BEST  ${G.best.toLocaleString('en-US')}`, W / 2, H * 0.74 + 34);
  }
}

export function drawWaveBanner(ctx, G) {
  const W = G.W, H = G.H;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd75e';
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText(`WAVE ${G.wave} CLEAR`, W / 2, H * 0.42);
  ctx.fillStyle = '#cdd8ff';
  ctx.font = `22px ${FONT}`;
  ctx.fillText(`Bonus +${(250 * G.wave).toLocaleString('en-US')} — next wave incoming`, W / 2, H * 0.42 + 40);
}

export function drawGameOver(ctx, G) {
  const W = G.W, H = G.H;
  ctx.fillStyle = 'rgba(5, 6, 15, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b81';
  ctx.font = `bold 58px ${FONT}`;
  ctx.fillText('GAME OVER', W / 2, H * 0.34);
  ctx.fillStyle = '#9fb4ff';
  ctx.font = `20px ${FONT}`;
  ctx.fillText('The lantern fades — but its light is remembered.', W / 2, H * 0.34 + 36);
  ctx.fillStyle = '#ffd75e';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText('FINAL SCORE', W / 2, H * 0.52);
  ctx.font = `bold 56px ${FONT}`;
  ctx.fillText(G.score.toLocaleString('en-US'), W / 2, H * 0.52 + 62);
  ctx.fillStyle = '#cdd8ff';
  ctx.font = `20px ${FONT}`;
  ctx.fillText(`Wave reached: ${G.wave}    •    Best: ${G.best.toLocaleString('en-US')}`, W / 2, H * 0.52 + 104);
  const blink = Math.sin(G.time * 4) > -0.2;
  if (blink) {
    ctx.fillStyle = '#ffd75e';
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', W / 2, H * 0.78);
  }
}

export function drawPaused(ctx, G) {
  ctx.fillStyle = 'rgba(5, 6, 15, 0.6)';
  ctx.fillRect(0, 0, G.W, G.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cdd8ff';
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillText('PAUSED', G.W / 2, G.H / 2);
  ctx.font = `18px ${FONT}`;
  ctx.fillText('Press P to resume', G.W / 2, G.H / 2 + 34);
}
