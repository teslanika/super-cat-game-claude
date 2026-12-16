// Pixel art drawn as text. Each character is one pixel; '.' is transparent.
// makeTextures() paints these onto canvases and registers them as sprite sheets.

// ---------- Hero: an orange tabby cat, 16x16 (small) and 16x24 (big) ----------
const CAT_TOP = [
  '................',
  '........k...k...',
  '.......kok.kok..',
  '.......kooooook.',
  '.k.....koOooOok.',
  'kok....koeboebk.',
  'kOk....kwwwpwwk.',
  'kok.kkkkkwwwwkk.',
  '.kokkoOooOooOok.',
  '..kooOooOooOook.',
  '...kooooowwwwok.',
  '...kooooowwwwok.',
];
const CAT_LEGS = {
  idle: ['...kookkkkkkook.', '...kook....kook.', '...kwwk....kwwk.', '...kkkk....kkkk.'],
  walk1: ['...kkkkkkkkkkkk.', '..kook......kook', '..kwwk......kwwk', '..kkkk......kkkk'],
  walk2: ['...kkkkkkkkkkkk.', '....kook.kook...', '....kwwk.kwwk...', '....kkkk.kkkk...'],
};
const CAT = [CAT_LEGS.idle, CAT_LEGS.walk1, CAT_LEGS.walk2].map((legs) => [...CAT_TOP, ...legs]);
// The big cat is the same cat with a longer body: body rows are repeated to reach 24 px.
const BIG_ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 13, 14, 15];
const CAT_BIG = CAT.map((f) => BIG_ROWS.map((r) => f[r]));
const CAT_PAL = { k: '#2b1a10', o: '#f08a24', O: '#b8560e', w: '#fff4e0', p: '#ff8fa8', e: '#46d16f', b: '#111111' };

// ---------- Blob: a stompable jelly walker ----------
const E4 = ['................', '................', '................', '................'];
const BLOB = [
  [
    ...E4,
    '......kkkk......',
    '....kkvvvvkk....',
    '...kvVVvvvvvk...',
    '..kvVVvvvvvvvk..',
    '..kvVwwvvwwvvk..',
    '.kvvvwbvvwbvvvk.',
    '.kvvvwbvvwbvvvk.',
    '.kvvvvvvvvvvvvk.',
    '.kvvvvvkkvvvvvk.',
    '.kvvvvvvvvvvvvk.',
    '..kvvvvvvvvvvk..',
    '...kkkkkkkkkk...',
  ],
  [
    ...E4,
    '................',
    '.....kkkkkk.....',
    '...kkvVVvvvvkk..',
    '..kvVVvvvvvvvvk.',
    '.kvVwwvvvwwvvvk.',
    '.kvvwbvvvwbvvvk.',
    '.kvvwbvvvwbvvvk.',
    'kvvvvvvvvvvvvvvk',
    'kvvvvvvkkvvvvvvk',
    'kvvvvvvvvvvvvvvk',
    '.kvvvvvvvvvvvvk.',
    '..kkkkkkkkkkkk..',
  ],
  [
    ...E4, ...E4, ...E4,
    '...kkkkkkkkkk...',
    '.kvvwbvvvvwbvvk.',
    '.kvvvvvvvvvvvvk.',
    '.kkkkkkkkkkkkkk.',
  ],
];
const BLOB_PAL = { k: '#2a1240', v: '#8a4fd8', V: '#c39cf5', w: '#ffffff', b: '#111111' };

// ---------- Turtle: walks, becomes a shell when stomped, the shell can be kicked ----------
const TURTLE_TOP = [
  ...E4,
  '.......kkkkkk...',
  '.....kksSssSskk.',
  '.kkk.ksssSssSssk',
  'kgggkksSssSsssSk',
  'kgbgkksssSssSssk',
  'kgggkkSssSssSssk',
  '.kggkkkkkkkkkkkk',
  '..kkkyyyyyyyyyk.',
  '....kkkkkkkkkk..',
];
const TURTLE = [
  [...TURTLE_TOP, '....kgk....kgk..', '....kgk....kgk..', '....kkk....kkk..'],
  [...TURTLE_TOP, '...kgk......kgk.', '...kgk......kgk.', '...kkk......kkk.'],
];
const SHELL = [[
  ...E4, ...E4,
  '.....kkkkkk.....',
  '...kksSssSskk...',
  '..ksssSssSsssk..',
  '.kSssSssSssSssk.',
  '.ksSssSssSssSsk.',
  '.kkkkkkkkkkkkkk.',
  '..kyyyyyyyyyyk..',
  '...kkkkkkkkkk...',
]];
const TURTLE_PAL = { k: '#2b1a0a', s: '#e0892e', S: '#9c5214', g: '#9be36a', b: '#111111', y: '#ffe08a' };

// ---------- Coin, 4-step spin ----------
const E3 = ['................', '................', '................'];
const COIN_WIDE = [
  ...E3,
  '......kkkk......',
  '.....kyYyyk.....',
  '....kyYyyydk....',
  '....kyYyyydk....',
  '....kyYyyydk....',
  '....kyYyyydk....',
  '....kyYyyydk....',
  '....kyyyyddk....',
  '.....kyyddk.....',
  '......kkkk......',
  ...E3,
];
const COIN_THIN = [
  ...E3,
  '.......kk.......',
  ...Array(7).fill('......kYdk......'),
  '......kydk......',
  '.......kk.......',
  ...E3,
];
const COIN_EDGE = [
  ...E3,
  '.......kk.......',
  ...Array(8).fill('.......yd.......'),
  '.......kk.......',
  ...E3,
];
const COIN_PAL = { k: '#7a4e0a', y: '#ffcf3a', Y: '#fff3a8', d: '#d08a12' };

// ---------- Mushroom power-up ----------
const MUSHROOM = [[
  '................',
  '.....kkkkkk.....',
  '...kkcCCwwckk...',
  '..kcCCwwwwccck..',
  '.kcCwwccccwwcck.',
  '.kcCwwccccwwcck.',
  'kccccccwwccccwck',
  'kcwwccwwwwccwwck',
  'kcwwccwwwwccwwck',
  'kkcccccccccccckk',
  '.kkkkkkkkkkkkkk.',
  '...kmmmmmmmmk...',
  '...kmmbmmbmmk...',
  '...kmmbmmbmmk...',
  '...kmmmmmmmmk...',
  '....kkkkkkkk....',
]];
const MUSHROOM_PAL = { k: '#12302c', c: '#22b3a6', C: '#86ecdf', w: '#ffffff', m: '#ffe6b8', b: '#111111' };

// ---------- Tiles: index = frame in the 'tiles' sheet ----------
export const TILE = { GRASS: 0, DIRT: 1, BRICK: 2, PRIZE: 3, USED: 4, STONE: 5 };

const grid16 = (fn) => Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => fn(x, y)).join(''));
const dirtPx = (x, y) => ((x * 7 + y * 13) % 11 === 0 ? 'D' : 'd');

const GRASS = grid16((x, y) => {
  const top = ['GGGGGGGGGGGGGGGG', 'GGGgGGGGGGGgGGGG', 'gGgggGGgGgggGGgG', 'dgdddggdddgddgdd'];
  return y < 4 ? top[y][x] : dirtPx(x, y);
});
const DIRT = grid16(dirtPx);
const BRICK = grid16((x, y) => {
  if (y % 4 === 0) return 'k';
  const shifted = Math.floor(y / 4) % 2 === 1;
  const bx = shifted ? (x + 4) % 16 : x;
  if (bx % 8 === 7) return 'k';
  return bx % 8 === 0 && y % 4 === 1 ? 'R' : 'r';
});
const PRIZE = [
  'kkkkkkkkkkkkkkkk',
  'kYYYYYYYYYYYYYok',
  'kYyyyyyyyyyyyyok',
  'kYyyykyyyykyyyok',
  'kYykyyyyyyyykyok',
  'kYyyyyyyyyyyyyok',
  'kYyyyykkkkyyyyok',
  'kYyyykkkkkkyyyok',
  'kYyyykkkkkkyyyok',
  'kYyyyykkkkyyyyok',
  'kYyyyyyyyyyyyyok',
  'kYyyyyyyyyyyyyok',
  'kYyyyyyyyyyyyyok',
  'kYyyyyyyyyyyyyok',
  'kooooooooooooook',
  'kkkkkkkkkkkkkkkk',
];
const USED = grid16((x, y) => {
  if (y === 0 || y === 15 || x === 0 || x === 15) return 'k';
  if (y === 14 || x === 14) return 'O';
  if (y === 1 || x === 1) return 'U';
  return 'u';
});
const STONE = grid16((x, y) => {
  if (y === 15 || x === 15) return 'x';
  if (y === 0 || x === 0) return 'S';
  if ((x === 4 && y > 2 && y < 7) || (y === 10 && x > 8 && x < 13)) return 'x';
  return 's';
});
const TILES = [GRASS, DIRT, BRICK, PRIZE, USED, STONE];
const TILES_PAL = {
  G: '#63d35a', g: '#2f9a3a', d: '#b86a2c', D: '#8a4a1a',
  r: '#c8502a', R: '#ef8a56', k: '#3a1a0a',
  y: '#ffc22e', Y: '#fff0a0', o: '#d4860c',
  u: '#a0683a', U: '#c99466', O: '#6a4020',
  S: '#dfe4ee', s: '#9aa3b5', x: '#5b6375',
};

// ---------- Decor ----------
// A soft blob made of circles, with an outline and a darker bottom.
function blobArt(w, h, circles) {
  const inside = (x, y) => circles.some(([cx, cy, r]) => (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r);
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => {
      if (!inside(x, y)) return '.';
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || (y + 1 < h && !inside(x, y + 1));
      if (edge) return 'k';
      return y > h * 0.62 ? 's' : 'f';
    }).join(''),
  );
}
const CLOUD = [blobArt(32, 16, [[9, 10, 5.5], [16, 7.5, 6.5], [23, 10, 5.5], [16, 11, 4.5]])];
const CLOUD_PAL = { f: '#ffffff', s: '#dcefff', k: '#a9cdf0' };
const BUSH = [blobArt(32, 16, [[8, 13, 6], [16, 10, 8], [24, 13, 6]])];
const BUSH_PAL = { f: '#46c24f', s: '#2e8f39', k: '#164a1f' };

const FLAG = [[
  'kkkkkkkkkkkkk...',
  'kwwwwwwwwwwwwk..',
  'kwwwwoooowwwwwk.',
  'kwwwoooooowwowwk',
  'kwwoooboooooowwk',
  'kwwoooooooooowwk',
  'kwwwoooooowwowwk',
  'kwwwwoooowwwwwk.',
  'kwwwwwwwwwwwwk..',
  'kkkkkkkkkkkkk...',
]];
const FLAG_PAL = { k: '#2b2b2b', w: '#ffffff', o: '#f08a24', b: '#111111' };

const POLE_H = 144;
const POLE = [Array.from({ length: POLE_H }, (_, y) => {
  const ball = ['.gg.', 'gGgg', 'gggg', '.gg.'];
  return y < 4 ? ball[y] : '.pP.';
})];
const POLE_PAL = { p: '#cfd6e0', P: '#8a93a3', g: '#46d16f', G: '#b8f5c8' };

const FRAG = [['.kkkk.', 'krRrrk', 'kRrrrk', 'krrrrk', 'krrrrk', '.kkkk.']];
const FRAG_PAL = { k: '#3a1a0a', r: '#c8502a', R: '#ef8a56' };

// ---------- Texture factory ----------
function sheet(scene, key, frames, palette, fw, fh) {
  const canvas = document.createElement('canvas');
  canvas.width = fw * frames.length;
  canvas.height = fh;
  const ctx = canvas.getContext('2d');
  frames.forEach((rows, i) => {
    if (rows.length !== fh) console.warn(`[art] ${key}#${i}: ${rows.length} rows, expected ${fh}`);
    rows.forEach((row, y) => {
      if (row.length !== fw) console.warn(`[art] ${key}#${i} row ${y}: ${row.length} px, expected ${fw}`);
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        const color = palette[ch];
        if (!color) return console.warn(`[art] ${key}: no colour for '${ch}'`);
        ctx.fillStyle = color;
        ctx.fillRect(i * fw + x, y, 1, 1);
      });
    });
  });
  scene.textures.addSpriteSheet(key, canvas, { frameWidth: fw, frameHeight: fh });
}

export function makeTextures(scene) {
  if (scene.textures.exists('cat')) return;
  sheet(scene, 'cat', CAT, CAT_PAL, 16, 16);
  sheet(scene, 'catbig', CAT_BIG, CAT_PAL, 16, 24);
  sheet(scene, 'blob', BLOB, BLOB_PAL, 16, 16);
  sheet(scene, 'turtle', TURTLE, TURTLE_PAL, 16, 16);
  sheet(scene, 'shell', SHELL, TURTLE_PAL, 16, 16);
  sheet(scene, 'coin', [COIN_WIDE, COIN_THIN, COIN_EDGE], COIN_PAL, 16, 16);
  sheet(scene, 'mushroom', MUSHROOM, MUSHROOM_PAL, 16, 16);
  sheet(scene, 'tiles', TILES, TILES_PAL, 16, 16);
  sheet(scene, 'cloud', CLOUD, CLOUD_PAL, 32, 16);
  sheet(scene, 'bush', BUSH, BUSH_PAL, 32, 16);
  sheet(scene, 'flag', FLAG, FLAG_PAL, 16, 10);
  sheet(scene, 'pole', POLE, POLE_PAL, 4, POLE_H);
  sheet(scene, 'frag', FRAG, FRAG_PAL, 6, 6);
}

export function makeAnims(scene) {
  if (scene.anims.exists('cat-walk')) return;
  const nums = (key, frames) => scene.anims.generateFrameNumbers(key, { frames });
  scene.anims.create({ key: 'cat-walk', frames: nums('cat', [1, 2]), frameRate: 10, repeat: -1 });
  scene.anims.create({ key: 'catbig-walk', frames: nums('catbig', [1, 2]), frameRate: 10, repeat: -1 });
  scene.anims.create({ key: 'blob-walk', frames: nums('blob', [0, 1]), frameRate: 4, repeat: -1 });
  scene.anims.create({ key: 'turtle-walk', frames: nums('turtle', [0, 1]), frameRate: 5, repeat: -1 });
  scene.anims.create({ key: 'coin-spin', frames: nums('coin', [0, 1, 2, 1]), frameRate: 8, repeat: -1 });
}
