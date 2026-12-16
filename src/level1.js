import { TILE } from './art.js';

// Level 1, built with small helpers so it is easy to read and change.
// Coordinates are in tiles: x from the left, y from the top. The map is 14 tiles tall;
// rows 12 and 13 are the ground, so things standing on the ground sit on row 11.
export function buildLevel1() {
  const W = 200;
  const H = 14;
  const grid = Array.from({ length: H }, () => Array(W).fill(-1));
  const prizes = {};
  const coins = [];
  const enemies = [];

  const set = (x, y, t) => {
    if (x >= 0 && x < W && y >= 0 && y < H) grid[y][x] = t;
  };
  const prize = (x, y, content = 'coin') => {
    set(x, y, TILE.PRIZE);
    prizes[`${x},${y}`] = content;
  };
  const bricks = (x0, x1, y) => {
    for (let x = x0; x <= x1; x++) set(x, y, TILE.BRICK);
  };
  const column = (x, h) => {
    for (let i = 0; i < h; i++) set(x, 11 - i, TILE.STONE);
  };
  const pillar = (x, h) => {
    column(x, h);
    column(x + 1, h);
  };
  const stairsUp = (x0, n) => {
    for (let i = 0; i < n; i++) column(x0 + i, i + 1);
  };
  const stairsDown = (x0, n) => {
    for (let i = 0; i < n; i++) column(x0 + i, n - i);
  };
  const coinRow = (x0, x1, y) => {
    for (let x = x0; x <= x1; x++) coins.push({ x, y });
  };
  const blob = (x) => enemies.push({ type: 'blob', x, y: 11 });
  const turtle = (x) => enemies.push({ type: 'turtle', x, y: 11 });

  // Ground, with three pits
  const gaps = [[69, 70], [86, 88], [153, 154]];
  for (let x = 0; x < W; x++) {
    if (gaps.some(([a, b]) => x >= a && x <= b)) continue;
    set(x, 12, TILE.GRASS);
    set(x, 13, TILE.DIRT);
  }

  // 1. Warm-up: first prize block, first mushroom, first blob
  prize(16, 8);
  bricks(20, 24, 8);
  prize(21, 8, 'mushroom');
  prize(23, 8);
  prize(22, 4);
  blob(24);

  // 2. Stone pillars of growing height
  pillar(28, 2);
  coinRow(31, 35, 7);
  pillar(38, 3);
  blob(41);
  pillar(46, 4);
  blob(51);
  blob(53);
  pillar(57, 4);

  // 3. First pit, with a coin arc over it
  coins.push({ x: 67, y: 9 }, { x: 68, y: 8 }, { x: 69, y: 7 }, { x: 70, y: 7 }, { x: 71, y: 8 }, { x: 72, y: 9 });

  // 4. Brick bridge high above the second pit
  bricks(77, 79, 8);
  prize(78, 8);
  bricks(80, 87, 4);
  coinRow(81, 85, 3);
  blob(83);

  // 5. The first turtle and a row of prize blocks
  bricks(91, 93, 4);
  prize(94, 4);
  prize(94, 8);
  turtle(97);
  prize(100, 8);
  prize(103, 8);
  prize(106, 8);
  prize(103, 4, 'mushroom');
  blob(108);
  blob(110);

  // 6. Brick clusters
  set(118, 8, TILE.BRICK);
  bricks(121, 123, 4);
  turtle(126);
  set(128, 4, TILE.BRICK);
  prize(129, 4);
  prize(130, 4);
  set(131, 4, TILE.BRICK);
  bricks(129, 130, 8);
  blob(133);
  blob(135);

  // 7. Stairs, then stairs around the last pit
  stairsUp(137, 4);
  stairsDown(141, 4);
  stairsUp(149, 4);
  stairsDown(155, 4);
  blob(162);
  blob(164);
  bricks(167, 170, 8);
  prize(169, 8);

  // 8. Final staircase and the goal flag
  stairsUp(174, 8);
  column(182, 8);
  const goalX = 190;
  set(goalX, 11, TILE.STONE);

  return { W, H, grid, prizes, coins, enemies, start: { x: 3, y: 11 }, goalX };
}
