export interface Vector2 {
  x: number;
  y: number;
}

export interface Entity {
  x: number;
  y: number;
  width: number;
  height: number;
  active: boolean;
}

export interface Bullet extends Entity {
  vx: number;
  vy: number;
  damage: number;
  isPlayer: boolean;
  color: string;
  size: number;
  angle?: number;
  speed?: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  active: boolean;
}

export interface Enemy extends Entity {
  hp: number;
  maxHp: number;
  speed: number;
  type: EnemyType;
  shootTimer: number;
  shootInterval: number;
  moveTimer: number;
  points: number;
  phase: number;
  dx: number;
  dy: number;
  patternTimer: number;
}

export type EnemyType = 'basic' | 'zigzag' | 'circle' | 'boss' | 'spreader' | 'spiral';

export interface Player extends Entity {
  hp: number;
  maxHp: number;
  speed: number;
  shootTimer: number;
  shootInterval: number;
  invincibleTimer: number;
  power: number;
  bombs: number;
  focusMode: boolean;
}

export type GameState = 'title' | 'playing' | 'paused' | 'gameover' | 'stageclear';

export interface GameData {
  score: number;
  highScore: number;
  lives: number;
  stage: number;
  bombs: number;
}
