import { Bullet } from './types';
import { COLORS, CANVAS_WIDTH } from './constants';

function makeBullet(x: number, y: number, vx: number, vy: number, colorIndex = 0): Bullet {
  const colors = COLORS.enemyBullet;
  return {
    x, y, vx, vy,
    width: 8, height: 8,
    active: true,
    damage: 1,
    isPlayer: false,
    color: colors[colorIndex % colors.length],
    size: 5,
  };
}

export function straightDown(x: number, y: number, speed: number, colorIndex = 0): Bullet[] {
  return [makeBullet(x, y, 0, speed, colorIndex)];
}

export function spreadShot(x: number, y: number, count: number, speed: number, colorIndex = 0): Bullet[] {
  const bullets: Bullet[] = [];
  const spread = Math.PI / 3;
  for (let i = 0; i < count; i++) {
    const angle = Math.PI / 2 + spread * (i / (count - 1) - 0.5);
    bullets.push(makeBullet(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, colorIndex));
  }
  return bullets;
}

export function circleShot(x: number, y: number, count: number, speed: number, angleOffset = 0, colorIndex = 0): Bullet[] {
  const bullets: Bullet[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + angleOffset;
    bullets.push(makeBullet(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, colorIndex));
  }
  return bullets;
}

export function spiralShot(x: number, y: number, count: number, speed: number, angleOffset: number, colorIndex = 0): Bullet[] {
  const bullets: Bullet[] = [];
  for (let i = 0; i < count; i++) {
    const angle = angleOffset + (Math.PI * 2 * i) / count;
    bullets.push(makeBullet(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, colorIndex));
  }
  return bullets;
}

export function aimAtPlayer(x: number, y: number, px: number, py: number, speed: number, spread = 0, colorIndex = 0): Bullet[] {
  const angle = Math.atan2(py - y, px - x);
  const bullets: Bullet[] = [];
  const offsets = spread > 0 ? [-spread, 0, spread] : [0];
  for (const off of offsets) {
    const a = angle + off;
    bullets.push(makeBullet(x, y, Math.cos(a) * speed, Math.sin(a) * speed, colorIndex));
  }
  return bullets;
}

export function waveShot(x: number, y: number, count: number, speed: number, wave: number, colorIndex = 0): Bullet[] {
  const bullets: Bullet[] = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.PI / 2 + Math.sin(wave + i * 0.5) * 0.8;
    const xOff = (i - count / 2) * 14;
    bullets.push(makeBullet(x + xOff, y, Math.cos(angle) * speed, Math.sin(angle) * speed, colorIndex));
  }
  return bullets;
}

export function bossPattern1(x: number, y: number, timer: number, colorIndex = 0): Bullet[] {
  const phase = Math.floor(timer / 30) % 4;
  const t = timer * 0.08;
  if (phase < 2) {
    return circleShot(x, y, 16, 3.5, t, colorIndex);
  } else {
    return spiralShot(x, y, 6, 4, t * 1.5, colorIndex);
  }
}

export function bossPattern2(x: number, y: number, px: number, py: number, timer: number): Bullet[] {
  const bullets: Bullet[] = [];
  if (timer % 20 === 0) {
    bullets.push(...aimAtPlayer(x, y, px, py, 4, 0.15, 1));
    bullets.push(...circleShot(x, y, 8, 2.5, timer * 0.05, 2));
  }
  return bullets;
}

export function bossPattern3(x: number, y: number, timer: number): Bullet[] {
  const bullets: Bullet[] = [];
  const t = timer * 0.06;
  for (let arm = 0; arm < 3; arm++) {
    const angleOffset = (Math.PI * 2 * arm) / 3 + t;
    const speed = 3 + Math.sin(t * 2) * 1.5;
    for (let r = 0; r < 3; r++) {
      const a = angleOffset + r * 0.25;
      bullets.push({
        x, y,
        vx: Math.cos(a) * (speed + r * 0.5),
        vy: Math.sin(a) * (speed + r * 0.5),
        width: 8, height: 8,
        active: true, damage: 1, isPlayer: false,
        color: COLORS.enemyBullet[3], size: 5,
      });
    }
  }
  return bullets;
}
