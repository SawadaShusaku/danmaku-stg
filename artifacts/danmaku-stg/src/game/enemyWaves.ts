import { Enemy } from './types';
import { CANVAS_WIDTH } from './constants';

export interface Wave {
  time: number;
  enemies: Partial<Enemy>[];
}

function basicEnemy(x: number, overrides: Partial<Enemy> = {}): Partial<Enemy> {
  return {
    x, y: -40,
    width: 32, height: 32,
    hp: 3, maxHp: 3,
    speed: 1.5,
    type: 'basic',
    shootTimer: 0,
    shootInterval: 80,
    moveTimer: 0,
    points: 100,
    phase: 0,
    dx: 0, dy: 1,
    patternTimer: 0,
    active: true,
    ...overrides,
  };
}

function zigzagEnemy(x: number, overrides: Partial<Enemy> = {}): Partial<Enemy> {
  return {
    ...basicEnemy(x),
    hp: 5, maxHp: 5,
    speed: 2,
    type: 'zigzag',
    shootInterval: 60,
    points: 200,
    ...overrides,
  };
}

function circleEnemy(x: number, overrides: Partial<Enemy> = {}): Partial<Enemy> {
  return {
    ...basicEnemy(x),
    hp: 8, maxHp: 8,
    speed: 1,
    type: 'circle',
    shootInterval: 50,
    points: 300,
    ...overrides,
  };
}

function spreaderEnemy(x: number, overrides: Partial<Enemy> = {}): Partial<Enemy> {
  return {
    ...basicEnemy(x),
    hp: 6, maxHp: 6,
    speed: 1.5,
    type: 'spreader',
    shootInterval: 70,
    points: 250,
    ...overrides,
  };
}

function spiralEnemy(x: number, overrides: Partial<Enemy> = {}): Partial<Enemy> {
  return {
    ...basicEnemy(x),
    hp: 10, maxHp: 10,
    speed: 0.8,
    type: 'spiral',
    shootInterval: 12,
    points: 400,
    ...overrides,
  };
}

export const STAGE_WAVES: Wave[][] = [
  // Stage 1
  [
    { time: 60,  enemies: [basicEnemy(100), basicEnemy(200), basicEnemy(300)] },
    { time: 150, enemies: [basicEnemy(80), basicEnemy(160), basicEnemy(240), basicEnemy(320)] },
    { time: 240, enemies: [zigzagEnemy(120), zigzagEnemy(280)] },
    { time: 330, enemies: [basicEnemy(60), basicEnemy(200), basicEnemy(340)] },
    { time: 420, enemies: [spreaderEnemy(180), spreaderEnemy(220)] },
    { time: 510, enemies: [zigzagEnemy(100), zigzagEnemy(200), zigzagEnemy(300)] },
    { time: 600, enemies: [
      { ...circleEnemy(200), hp: 40, maxHp: 40, width: 60, height: 60, type: 'boss', shootInterval: 15, points: 5000, speed: 0.5 }
    ]},
  ],
  // Stage 2
  [
    { time: 60,  enemies: [zigzagEnemy(80), zigzagEnemy(200), zigzagEnemy(320)] },
    { time: 160, enemies: [spreaderEnemy(120), spreaderEnemy(280)] },
    { time: 260, enemies: [circleEnemy(160), circleEnemy(240)] },
    { time: 360, enemies: [basicEnemy(60), spreaderEnemy(200), basicEnemy(340)] },
    { time: 460, enemies: [spiralEnemy(200)] },
    { time: 560, enemies: [zigzagEnemy(100), circleEnemy(200), zigzagEnemy(300)] },
    { time: 660, enemies: [spiralEnemy(130), spiralEnemy(270)] },
    { time: 760, enemies: [
      { ...circleEnemy(200), hp: 80, maxHp: 80, width: 70, height: 70, type: 'boss', shootInterval: 10, points: 10000, speed: 0.7 }
    ]},
  ],
  // Stage 3
  [
    { time: 60,  enemies: [spiralEnemy(100), spiralEnemy(200), spiralEnemy(300)] },
    { time: 160, enemies: [circleEnemy(80), circleEnemy(320)] },
    { time: 260, enemies: [zigzagEnemy(60), spreaderEnemy(200), zigzagEnemy(340)] },
    { time: 360, enemies: [spiralEnemy(160), spiralEnemy(240)] },
    { time: 460, enemies: [circleEnemy(100), circleEnemy(200), circleEnemy(300)] },
    { time: 560, enemies: [spreaderEnemy(80), spreaderEnemy(200), spreaderEnemy(320)] },
    { time: 660, enemies: [spiralEnemy(140), spiralEnemy(260)] },
    { time: 760, enemies: [
      { ...circleEnemy(200), hp: 150, maxHp: 150, width: 80, height: 80, type: 'boss', shootInterval: 8, points: 20000, speed: 1 }
    ]},
  ],
];
