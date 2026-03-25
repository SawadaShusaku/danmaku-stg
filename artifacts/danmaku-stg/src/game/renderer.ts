import { Player, Enemy, Bullet, Particle } from './types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, PLAYER_HITBOX_RADIUS, COLORS } from './constants';

interface Star {
  x: number;
  y: number;
  speed: number;
  brightness: number;
  size: number;
}

export function drawBackground(ctx: CanvasRenderingContext2D, stars: Star[], frame: number) {
  ctx.fillStyle = '#050510';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  for (const star of stars) {
    const brightness = 0.4 + star.brightness * 0.6 * (0.8 + 0.2 * Math.sin(frame * 0.05 + star.x));
    ctx.globalAlpha = brightness;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

export function drawPlayer(ctx: CanvasRenderingContext2D, player: Player, frame: number, focusMode: boolean) {
  if (!player.active) return;

  const { x, y } = player;
  const blink = player.invincibleTimer > 0 && Math.floor(player.invincibleTimer / 4) % 2 === 0;
  if (blink) return;

  ctx.save();

  const engineGlow = 0.5 + 0.5 * Math.sin(frame * 0.2);
  ctx.shadowColor = '#4488ff';
  ctx.shadowBlur = 10 + engineGlow * 8;

  ctx.strokeStyle = '#88ccff';
  ctx.lineWidth = 1.5;
  ctx.fillStyle = '#224488';

  ctx.beginPath();
  ctx.moveTo(x, y - 16);
  ctx.lineTo(x - 12, y + 12);
  ctx.lineTo(x - 6, y + 8);
  ctx.lineTo(x, y + 14);
  ctx.lineTo(x + 6, y + 8);
  ctx.lineTo(x + 12, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4499ff';
  ctx.beginPath();
  ctx.moveTo(x, y - 12);
  ctx.lineTo(x - 7, y + 4);
  ctx.lineTo(x, y + 2);
  ctx.lineTo(x + 7, y + 4);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = '#00ffff';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#00ffff';
  ctx.beginPath();
  ctx.arc(x, y - 4, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y - 4, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(0, 150, 255, ${0.7 + engineGlow * 0.3})`;
  ctx.shadowColor = '#0066ff';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(x - 5, y + 12);
  ctx.lineTo(x + 5, y + 12);
  ctx.lineTo(x, y + 12 + 8 + engineGlow * 6);
  ctx.closePath();
  ctx.fill();

  if (focusMode) {
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, PLAYER_HITBOX_RADIUS * 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(x, y, PLAYER_HITBOX_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawEnemy(ctx: CanvasRenderingContext2D, enemy: Enemy, frame: number) {
  if (!enemy.active) return;

  const { x, y, width, height, type, hp, maxHp } = enemy;
  const colors: Record<string, string> = COLORS.enemy;
  const color = colors[type] || '#ff6600';

  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;

  if (type === 'boss') {
    drawBoss(ctx, x, y, width, height, color, frame, hp, maxHp);
  } else if (type === 'zigzag') {
    drawDiamond(ctx, x, y, width, height, color);
  } else if (type === 'circle') {
    drawOctagon(ctx, x, y, width, height, color);
  } else if (type === 'spreader') {
    drawTriangle(ctx, x, y, width, height, color);
  } else if (type === 'spiral') {
    drawStar(ctx, x, y, width, height, color, frame);
  } else {
    drawBasicEnemy(ctx, x, y, width, height, color);
  }

  if (type !== 'boss') {
    const barW = width * 1.2;
    const barX = x - barW / 2;
    const barY = y - height / 2 - 8;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(barX, barY, barW, 4);
    ctx.fillStyle = color;
    ctx.fillRect(barX, barY, barW * (hp / maxHp), 4);
  }

  ctx.restore();
}

function drawBasicEnemy(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.lineTo(x - w / 2, y);
  ctx.lineTo(x - w / 4, y + h / 2);
  ctx.lineTo(x + w / 4, y + h / 2);
  ctx.lineTo(x + w / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawDiamond(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffccff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x, y + h / 2);
  ctx.lineTo(x - w / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawOctagon(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  const r = Math.min(w, h) / 2;
  ctx.fillStyle = color;
  ctx.strokeStyle = '#ccaaff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i - Math.PI / 8;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawTriangle(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.strokeStyle = '#aaffcc';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.lineTo(x + w / 2, y + h / 2);
  ctx.lineTo(x - w / 2, y + h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, frame: number) {
  const r = Math.min(w, h) / 2;
  const rot = frame * 0.03;
  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffeeaa';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a1 = (Math.PI / 3) * i + rot;
    const a2 = a1 + Math.PI / 6;
    const p1x = x + Math.cos(a1) * r;
    const p1y = y + Math.sin(a1) * r;
    const p2x = x + Math.cos(a2) * r * 0.5;
    const p2y = y + Math.sin(a2) * r * 0.5;
    if (i === 0) ctx.moveTo(p1x, p1y); else ctx.lineTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawBoss(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, frame: number, hp: number, maxHp: number) {
  const r = Math.min(w, h) / 2;
  const rot = frame * 0.015;

  ctx.fillStyle = 'rgba(255, 34, 0, 0.15)';
  ctx.beginPath();
  ctx.arc(x, y, r * 1.5, 0, Math.PI * 2);
  ctx.fill();

  for (let ring = 0; ring < 3; ring++) {
    ctx.strokeStyle = `rgba(255, ${100 + ring * 50}, 0, ${0.3 + ring * 0.2})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, r * (1.2 + ring * 0.3), 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#220000';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a1 = (Math.PI / 4) * i + rot;
    const a2 = a1 + Math.PI / 8;
    const p1x = x + Math.cos(a1) * r;
    const p1y = y + Math.sin(a1) * r;
    const p2x = x + Math.cos(a2) * r * 0.6;
    const p2y = y + Math.sin(a2) * r * 0.6;
    if (i === 0) ctx.moveTo(p1x, p1y); else ctx.lineTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,100,0,0.8)';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.25, 0, Math.PI * 2);
  ctx.fill();

  const barW = w * 2;
  const barX = x - barW / 2;
  const barY = y - h / 2 - 18;
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(barX - 2, barY - 2, barW + 4, 10);
  ctx.fillStyle = `hsl(${(hp / maxHp) * 120}, 100%, 50%)`;
  ctx.fillRect(barX, barY, barW * (hp / maxHp), 6);
  ctx.strokeStyle = '#ff4400';
  ctx.lineWidth = 1;
  ctx.strokeRect(barX, barY, barW, 6);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('BOSS', x, barY - 4);
}

export function drawBullet(ctx: CanvasRenderingContext2D, bullet: Bullet) {
  if (!bullet.active) return;

  const { x, y, color, size, isPlayer } = bullet;

  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;

  if (isPlayer) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.6, size * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y - size * 0.3, size * 0.25, size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(x - size * 0.3, y - size * 0.3, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  if (!p.active) return;
  const alpha = p.life / p.maxLife;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = p.color;
  ctx.shadowColor = p.color;
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHUD(ctx: CanvasRenderingContext2D, score: number, highScore: number, lives: number, bombs: number, stage: number, bossHp?: { current: number, max: number }) {
  ctx.save();

  ctx.fillStyle = 'rgba(0, 0, 20, 0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 36);
  ctx.fillRect(0, CANVAS_HEIGHT - 32, CANVAS_WIDTH, 32);

  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#aaccff';
  ctx.fillText(`SCORE`, 8, 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(`${score.toString().padStart(8, '0')}`, 8, 30);

  ctx.font = 'bold 10px monospace';
  ctx.fillStyle = '#aaccff';
  ctx.textAlign = 'center';
  ctx.fillText(`HI ${highScore.toString().padStart(8, '0')}`, CANVAS_WIDTH / 2, 16);

  ctx.font = 'bold 11px monospace';
  ctx.fillStyle = '#ffee44';
  ctx.textAlign = 'right';
  ctx.fillText(`STAGE ${stage}`, CANVAS_WIDTH - 8, 16);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#aaccff';
  ctx.font = '11px monospace';
  ctx.fillText('♥', 8, CANVAS_HEIGHT - 10);
  for (let i = 0; i < lives; i++) {
    ctx.fillStyle = '#ff4466';
    ctx.beginPath();
    ctx.arc(28 + i * 18, CANVAS_HEIGHT - 15, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#aaccff';
  ctx.font = '11px monospace';
  ctx.fillText('◈', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 10);
  for (let i = 0; i < bombs; i++) {
    ctx.fillStyle = '#44aaff';
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH / 2 + 16 + i * 18, CANVAS_HEIGHT - 15, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawPauseScreen(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 20, 0.75)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.font = 'bold 36px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#4488ff';
  ctx.shadowBlur = 20;
  ctx.fillText('PAUSE', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
  ctx.font = '14px monospace';
  ctx.fillStyle = '#aaccff';
  ctx.shadowBlur = 0;
  ctx.fillText('Press P to resume', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
  ctx.restore();
}

export function drawGameOver(ctx: CanvasRenderingContext2D, score: number, frame: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 10, 0.85)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const pulse = Math.sin(frame * 0.05) * 0.5 + 0.5;
  ctx.font = 'bold 42px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = `rgba(255, ${50 + pulse * 50}, 50, 1)`;
  ctx.shadowColor = '#ff2200';
  ctx.shadowBlur = 20 + pulse * 15;
  ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50);

  ctx.shadowBlur = 0;
  ctx.font = 'bold 18px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`SCORE: ${score.toString().padStart(8, '0')}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 10);

  ctx.font = '14px monospace';
  ctx.fillStyle = '#aaccff';
  ctx.fillText('Press Enter or click to retry', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);
  ctx.restore();
}

export function drawTitleScreen(ctx: CanvasRenderingContext2D, frame: number, highScore: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 20, 0.85)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const pulse = Math.sin(frame * 0.04) * 0.5 + 0.5;

  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#aaccff';
  ctx.fillText('〜 弾幕シューティング 〜', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 100);

  ctx.font = 'bold 44px monospace';
  ctx.fillStyle = `hsl(${200 + pulse * 40}, 100%, 70%)`;
  ctx.shadowColor = '#00aaff';
  ctx.shadowBlur = 20 + pulse * 20;
  ctx.fillText('DANMAKU', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50);
  ctx.font = 'bold 24px monospace';
  ctx.fillText('STRIKER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 18);

  ctx.shadowBlur = 0;
  ctx.font = '13px monospace';
  ctx.fillStyle = '#88aacc';
  ctx.fillText('移動: 矢印キー / WASD', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);
  ctx.fillText('射撃: 自動', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);
  ctx.fillText('集中: Shift (低速・ヒットボックス表示)', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 70);
  ctx.fillText('ボム: X キー', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 90);
  ctx.fillText('一時停止: P キー', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 110);

  const blinkAlpha = pulse > 0.5 ? 1 : 0.4;
  ctx.globalAlpha = blinkAlpha;
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#00ffcc';
  ctx.fillText('▶ Press Enter or click to start', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 145);
  ctx.globalAlpha = 1;

  ctx.font = '11px monospace';
  ctx.fillStyle = '#667799';
  ctx.fillText(`HI-SCORE: ${highScore.toString().padStart(8, '0')}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 170);

  ctx.restore();
}

export function drawStageClear(ctx: CanvasRenderingContext2D, frame: number, stage: number, score: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 20, 0.8)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const pulse = Math.sin(frame * 0.06) * 0.5 + 0.5;
  ctx.font = 'bold 36px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = `hsl(${60 + pulse * 60}, 100%, 70%)`;
  ctx.shadowColor = '#ffcc00';
  ctx.shadowBlur = 20;
  ctx.fillText('STAGE CLEAR!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 40);

  ctx.shadowBlur = 0;
  ctx.font = '16px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Stage ${stage} Complete`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);

  ctx.font = '14px monospace';
  ctx.fillStyle = '#aaccff';
  ctx.fillText(`Score: ${score.toString().padStart(8, '0')}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);

  const blinkAlpha = pulse > 0.5 ? 1 : 0.4;
  ctx.globalAlpha = blinkAlpha;
  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = '#00ffcc';
  ctx.fillText('Press Enter to continue', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 70);
  ctx.globalAlpha = 1;

  ctx.restore();
}

export function initStars(count: number): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * CANVAS_HEIGHT,
      speed: 0.3 + Math.random() * 1.2,
      brightness: Math.random(),
      size: Math.random() < 0.8 ? 1 : 2,
    });
  }
  return stars;
}

export function updateStars(stars: Star[]) {
  for (const star of stars) {
    star.y += star.speed;
    if (star.y > CANVAS_HEIGHT) {
      star.y = 0;
      star.x = Math.random() * CANVAS_WIDTH;
    }
  }
}

export { Star };
