import { Player, Enemy, Bullet, Particle, GameState } from './types';
import {
  CANVAS_WIDTH, CANVAS_HEIGHT,
  PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_SPEED, PLAYER_FOCUS_SPEED,
  PLAYER_SHOOT_INTERVAL, PLAYER_INVINCIBLE_FRAMES, PLAYER_MAX_HP, PLAYER_HITBOX_RADIUS,
  BULLET_SPEED_PLAYER, BULLET_SPEED_ENEMY,
  MAX_BULLETS, MAX_ENEMIES, MAX_PARTICLES,
  STAR_COUNT, COLORS,
} from './constants';
import {
  straightDown, spreadShot, circleShot, aimAtPlayer, spiralShot, waveShot,
  bossPattern1, bossPattern2, bossPattern3,
} from './bulletPatterns';
import { STAGE_WAVES, Wave } from './enemyWaves';
import {
  initStars, updateStars, Star,
  drawBackground, drawPlayer, drawEnemy, drawBullet, drawParticle, drawHUD,
  drawPauseScreen, drawGameOver, drawTitleScreen, drawStageClear,
} from './renderer';

function rectOverlap(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number): boolean {
  return ax - aw / 2 < bx + bw / 2 &&
         ax + aw / 2 > bx - bw / 2 &&
         ay - ah / 2 < by + bh / 2 &&
         ay + ah / 2 > by - bh / 2;
}

function circleOverlap(ax: number, ay: number, ar: number, bx: number, by: number, br: number): boolean {
  const dx = ax - bx, dy = ay - by;
  return dx * dx + dy * dy < (ar + br) * (ar + br);
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animFrame: number = 0;

  private gameState: GameState = 'title';
  private frame: number = 0;
  private score: number = 0;
  private highScore: number = 0;
  private lives: number = 3;
  private stage: number = 1;

  private player!: Player;
  private bullets: Bullet[] = [];
  private enemies: Enemy[] = [];
  private particles: Particle[] = [];
  private stars: Star[] = [];

  private keys: Record<string, boolean> = {};
  private stateTimer: number = 0;
  private waveIndex: number = 0;
  private waveTimer: number = 0;
  private bossAlive: boolean = false;
  private bombActive: boolean = false;
  private bombTimer: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.stars = initStars(STAR_COUNT);
    this.highScore = parseInt(localStorage.getItem('danmaku-hi') || '0');
    this.bindEvents();
    this.loop();
  }

  private bindEvents() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyP') this.togglePause();
      if (e.code === 'Enter') this.handleEnter();
      if (e.code === 'KeyX' || e.code === 'KeyZ') this.useBomb();
      e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
    this.canvas.addEventListener('click', () => this.handleEnter());
  }

  private handleEnter() {
    if (this.gameState === 'title') this.startGame();
    else if (this.gameState === 'gameover') this.startGame();
    else if (this.gameState === 'stageclear' && this.stateTimer > 60) this.nextStage();
  }

  private togglePause() {
    if (this.gameState === 'playing') this.gameState = 'paused';
    else if (this.gameState === 'paused') this.gameState = 'playing';
  }

  private startGame() {
    this.score = 0;
    this.lives = 3;
    this.stage = 1;
    this.initStage();
  }

  private initStage() {
    this.gameState = 'playing';
    this.frame = 0;
    this.waveIndex = 0;
    this.waveTimer = 0;
    this.bossAlive = false;
    this.bombActive = false;
    this.bombTimer = 0;
    this.bullets = [];
    this.enemies = [];
    this.particles = [];
    this.player = {
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT - 80,
      width: PLAYER_WIDTH,
      height: PLAYER_HEIGHT,
      hp: PLAYER_MAX_HP,
      maxHp: PLAYER_MAX_HP,
      speed: PLAYER_SPEED,
      shootTimer: 0,
      shootInterval: PLAYER_SHOOT_INTERVAL,
      invincibleTimer: 0,
      power: 1,
      bombs: 3,
      focusMode: false,
      active: true,
    };
  }

  private nextStage() {
    this.stage++;
    if (this.stage > STAGE_WAVES.length) {
      this.stage = 1;
    }
    this.initStage();
  }

  private useBomb() {
    if (this.gameState !== 'playing') return;
    if (this.player.bombs <= 0 || this.bombActive) return;
    this.player.bombs--;
    this.bombActive = true;
    this.bombTimer = 120;
    for (const b of this.bullets) {
      if (!b.isPlayer) {
        b.active = false;
        this.spawnParticles(b.x, b.y, 3, '#00ffff');
        this.score += 10;
      }
    }
    for (const e of this.enemies) {
      if (e.active) {
        e.hp -= 15;
        this.spawnParticles(e.x, e.y, 8, COLORS.enemy[e.type] || '#ff6600');
        if (e.hp <= 0) this.killEnemy(e);
      }
    }
  }

  private spawnParticles(x: number, y: number, count: number, color: string) {
    const colors = [color, '#ffffff', '#ffcc44'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      const slot = this.particles.find(p => !p.active);
      const p: Particle = {
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 30 + Math.random() * 30,
        maxLife: 60,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 2 + Math.random() * 4,
        active: true,
      };
      if (slot) Object.assign(slot, p);
      else if (this.particles.length < MAX_PARTICLES) this.particles.push(p);
    }
  }

  private killEnemy(e: Enemy) {
    e.active = false;
    this.score += e.points;
    const color = (COLORS.enemy as Record<string, string>)[e.type] || '#ff6600';
    this.spawnParticles(e.x, e.y, e.type === 'boss' ? 60 : 20, color);
    if (e.type === 'boss') {
      this.bossAlive = false;
      setTimeout(() => {
        if (this.gameState === 'playing') {
          this.gameState = 'stageclear';
          this.stateTimer = 0;
        }
      }, 1000);
    }
  }

  private updatePlayer() {
    const p = this.player;
    if (!p.active) return;

    const focus = this.keys['ShiftLeft'] || this.keys['ShiftRight'];
    p.focusMode = focus;
    const spd = focus ? PLAYER_FOCUS_SPEED : PLAYER_SPEED;

    if (this.keys['ArrowLeft'] || this.keys['KeyA']) p.x -= spd;
    if (this.keys['ArrowRight'] || this.keys['KeyD']) p.x += spd;
    if (this.keys['ArrowUp'] || this.keys['KeyW']) p.y -= spd;
    if (this.keys['ArrowDown'] || this.keys['KeyS']) p.y += spd;

    p.x = Math.max(p.width / 2, Math.min(CANVAS_WIDTH - p.width / 2, p.x));
    p.y = Math.max(40 + p.height / 2, Math.min(CANVAS_HEIGHT - 32 - p.height / 2, p.y));

    if (p.invincibleTimer > 0) p.invincibleTimer--;

    p.shootTimer++;
    if (p.shootTimer >= p.shootInterval) {
      p.shootTimer = 0;
      this.firePlayerBullets();
    }
  }

  private firePlayerBullets() {
    const p = this.player;
    const addBullet = (x: number, y: number, vx: number, vy: number) => {
      if (this.bullets.length >= MAX_BULLETS) return;
      this.bullets.push({
        x, y, vx, vy,
        width: 6, height: 10,
        active: true, damage: 1, isPlayer: true,
        color: '#00ffff', size: 5,
      });
    };

    addBullet(p.x, p.y - 16, 0, -BULLET_SPEED_PLAYER);

    if (p.power >= 2) {
      addBullet(p.x - 10, p.y - 10, -0.5, -BULLET_SPEED_PLAYER);
      addBullet(p.x + 10, p.y - 10, 0.5, -BULLET_SPEED_PLAYER);
    }
    if (p.power >= 3) {
      addBullet(p.x - 20, p.y, -1, -BULLET_SPEED_PLAYER * 0.9);
      addBullet(p.x + 20, p.y, 1, -BULLET_SPEED_PLAYER * 0.9);
    }
  }

  private spawnWaveEnemies() {
    const stageWaves = STAGE_WAVES[(this.stage - 1) % STAGE_WAVES.length];
    while (this.waveIndex < stageWaves.length) {
      const wave = stageWaves[this.waveIndex];
      if (this.waveTimer >= wave.time) {
        for (const eData of wave.enemies) {
          if (this.enemies.length < MAX_ENEMIES) {
            const e = { ...eData } as Enemy;
            if (e.type === 'boss') this.bossAlive = true;
            this.enemies.push(e);
          }
        }
        this.waveIndex++;
      } else {
        break;
      }
    }
    if (!this.bossAlive) this.waveTimer++;
  }

  private updateEnemy(e: Enemy) {
    if (!e.active) return;

    const { type } = e;

    if (type === 'boss') {
      if (e.y < 100) e.y += e.speed;
      else {
        e.x += Math.sin(this.frame * 0.02) * 1.5;
        e.x = Math.max(80, Math.min(CANVAS_WIDTH - 80, e.x));
      }
    } else if (type === 'zigzag') {
      e.moveTimer++;
      e.x += Math.sin(e.moveTimer * 0.08) * 3;
      e.y += e.speed;
    } else if (type === 'circle') {
      e.patternTimer++;
      e.y += e.speed * 0.5;
      e.x += Math.cos(e.patternTimer * 0.04) * 2;
    } else if (type === 'spiral') {
      e.y += e.speed;
      e.x += Math.sin(this.frame * 0.05) * 1.5;
    } else {
      e.y += e.speed;
    }

    if (e.y > CANVAS_HEIGHT + 60 || e.x < -60 || e.x > CANVAS_WIDTH + 60) {
      e.active = false;
      return;
    }

    e.shootTimer++;
    if (e.shootTimer >= e.shootInterval) {
      e.shootTimer = 0;
      this.fireEnemyBullets(e);
    }
  }

  private fireEnemyBullets(e: Enemy) {
    const { x, y, type, patternTimer } = e;
    const px = this.player.x, py = this.player.y;
    let newBullets: Bullet[] = [];

    const ci = Math.floor(this.frame / 120) % COLORS.enemyBullet.length;

    if (type === 'boss') {
      const phase = Math.min(2, Math.floor((1 - e.hp / e.maxHp) * 3));
      if (phase === 0) {
        newBullets = bossPattern1(x, y, this.frame, ci);
      } else if (phase === 1) {
        newBullets = [...bossPattern1(x, y, this.frame, ci), ...bossPattern2(x, y, px, py, this.frame)];
      } else {
        newBullets = [...bossPattern3(x, y, this.frame), ...aimAtPlayer(x, y, px, py, 4, 0.1, ci)];
      }
    } else if (type === 'basic') {
      newBullets = straightDown(x, y, BULLET_SPEED_ENEMY, ci);
    } else if (type === 'zigzag') {
      newBullets = spreadShot(x, y, 3, BULLET_SPEED_ENEMY, ci);
    } else if (type === 'circle') {
      newBullets = circleShot(x, y, 8, BULLET_SPEED_ENEMY * 0.85, patternTimer * 0.1, ci);
    } else if (type === 'spreader') {
      newBullets = spreadShot(x, y, 5, BULLET_SPEED_ENEMY, ci);
    } else if (type === 'spiral') {
      newBullets = spiralShot(x, y, 4, BULLET_SPEED_ENEMY, patternTimer * 0.15, ci);
    }

    for (const b of newBullets) {
      if (this.bullets.length < MAX_BULLETS) this.bullets.push(b);
    }
  }

  private updateBullets() {
    for (const b of this.bullets) {
      if (!b.active) continue;
      b.x += b.vx;
      b.y += b.vy;
      if (b.x < -20 || b.x > CANVAS_WIDTH + 20 || b.y < -20 || b.y > CANVAS_HEIGHT + 20) {
        b.active = false;
      }
    }
  }

  private checkCollisions() {
    const p = this.player;

    for (const b of this.bullets) {
      if (!b.active) continue;

      if (b.isPlayer) {
        for (const e of this.enemies) {
          if (!e.active) continue;
          if (rectOverlap(b.x, b.y, 8, 10, e.x, e.y, e.width, e.height)) {
            b.active = false;
            e.hp -= b.damage;
            this.spawnParticles(b.x, b.y, 3, (COLORS.enemy as Record<string, string>)[e.type] || '#ff6600');
            if (e.hp <= 0) this.killEnemy(e);
            break;
          }
        }
      } else {
        if (p.invincibleTimer > 0) continue;
        if (this.bombActive) continue;
        if (circleOverlap(b.x, b.y, b.size - 1, p.x, p.y, PLAYER_HITBOX_RADIUS)) {
          b.active = false;
          this.hitPlayer();
        }
      }
    }
  }

  private hitPlayer() {
    const p = this.player;
    p.hp--;
    p.invincibleTimer = PLAYER_INVINCIBLE_FRAMES;
    this.spawnParticles(p.x, p.y, 30, '#4488ff');

    for (const b of this.bullets) {
      if (!b.isPlayer) b.active = false;
    }

    if (p.hp <= 0) {
      p.active = false;
      this.lives--;
      if (this.lives <= 0) {
        if (this.score > this.highScore) {
          this.highScore = this.score;
          localStorage.setItem('danmaku-hi', String(this.highScore));
        }
        setTimeout(() => { this.gameState = 'gameover'; }, 1200);
      } else {
        setTimeout(() => {
          p.active = true;
          p.hp = PLAYER_MAX_HP;
          p.x = CANVAS_WIDTH / 2;
          p.y = CANVAS_HEIGHT - 80;
          p.invincibleTimer = PLAYER_INVINCIBLE_FRAMES * 2;
          p.power = 1;
        }, 1500);
      }
    }
  }

  private updateParticles() {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life--;
      if (p.life <= 0) p.active = false;
    }
  }

  private update() {
    if (this.gameState !== 'playing') {
      this.stateTimer++;
      updateStars(this.stars);
      return;
    }

    this.frame++;

    if (this.bombActive) {
      this.bombTimer--;
      if (this.bombTimer <= 0) this.bombActive = false;
    }

    updateStars(this.stars);
    this.updatePlayer();
    this.spawnWaveEnemies();

    for (const e of this.enemies) this.updateEnemy(e);
    this.updateBullets();
    this.checkCollisions();
    this.updateParticles();

    this.bullets = this.bullets.filter(b => b.active);
    this.enemies = this.enemies.filter(e => e.active);
    this.particles = this.particles.filter(p => p.active);
  }

  private draw() {
    const ctx = this.ctx;
    drawBackground(ctx, this.stars, this.frame);

    if (this.gameState === 'title') {
      drawTitleScreen(ctx, this.frame, this.highScore);
      return;
    }

    if (this.bombActive) {
      const alpha = Math.min(0.4, this.bombTimer / 30 * 0.4);
      ctx.save();
      ctx.fillStyle = `rgba(0, 200, 255, ${alpha})`;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.restore();
    }

    for (const p of this.particles) drawParticle(ctx, p);
    for (const b of this.bullets) drawBullet(ctx, b);
    for (const e of this.enemies) drawEnemy(ctx, e, this.frame);
    drawPlayer(ctx, this.player, this.frame, this.player.focusMode);

    const boss = this.enemies.find(e => e.type === 'boss' && e.active);
    drawHUD(ctx, this.score, this.highScore, this.lives, this.player.bombs, this.stage);

    if (this.gameState === 'paused') drawPauseScreen(ctx);
    if (this.gameState === 'gameover') drawGameOver(ctx, this.score, this.stateTimer);
    if (this.gameState === 'stageclear') drawStageClear(ctx, this.stateTimer, this.stage - 1, this.score);
  }

  private loop = () => {
    this.animFrame = requestAnimationFrame(this.loop);
    this.update();
    this.draw();
  };

  destroy() {
    cancelAnimationFrame(this.animFrame);
    window.removeEventListener('keydown', () => {});
    window.removeEventListener('keyup', () => {});
  }
}
