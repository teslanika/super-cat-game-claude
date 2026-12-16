import Phaser from 'phaser';
import { makeTextures, makeAnims, TILE } from '../art.js';
import { buildLevel1 } from '../level1.js';

const T = 16;
const WALK = 100;
const RUN = 165;
const JUMP = 400;
const JUMP_CUT = 140;
const COYOTE_MS = 90;
const BUFFER_MS = 120;
const ENEMY_SPEED = 30;
const SHELL_SPEED = 200;

export default class Game extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    makeTextures(this);
    makeAnims(this);

    this.level = buildLevel1();
    const { W, H } = this.level;
    this.score = 0;
    this.coinCount = 0;
    this.big = false;
    this.dead = false;
    this.won = false;
    this.invulnUntil = 0;
    this.lastGround = -Infinity;
    this.jumpBufferUntil = 0;
    this.hitTiles = [];

    this.addDecor();

    // Tile map from the level grid
    const map = this.make.tilemap({ data: this.level.grid, tileWidth: T, tileHeight: T });
    const tiles = map.addTilesetImage('tiles');
    this.ground = map.createLayer(0, tiles, 0, 0);
    this.ground.setCollision(Object.values(TILE));

    // The world is open at the bottom, so falling into a pit leaves it
    this.physics.world.setBounds(0, 0, W * T, H * T);
    this.physics.world.setBoundsCollision(true, true, false, false);

    // Hero
    const { start } = this.level;
    this.player = this.physics.add.sprite(start.x * T + 8, (start.y + 1) * T, 'cat', 0);
    this.player.setOrigin(0.5, 1).setDepth(3).setCollideWorldBounds(true);
    this.applyHeroSize();

    // Groups
    this.enemies = this.physics.add.group();
    this.items = this.physics.add.group();
    this.coins = this.physics.add.group({ allowGravity: false, immovable: true });

    for (const c of this.level.coins) {
      const coin = this.coins.create(c.x * T + 8, c.y * T + 8, 'coin', 0);
      coin.setDepth(1).play('coin-spin');
      coin.body.setSize(10, 12);
    }
    for (const e of this.level.enemies) this.spawnEnemy(e);

    this.addGoal();

    // Physics rules
    this.physics.add.collider(this.player, this.ground, this.onPlayerTile, null, this);
    this.physics.add.collider(this.enemies, this.ground);
    this.physics.add.collider(this.items, this.ground);
    this.physics.add.overlap(this.enemies, this.enemies, this.onEnemyEnemy, null, this);
    this.physics.add.overlap(this.player, this.enemies, this.onPlayerEnemy, null, this);
    this.physics.add.overlap(this.player, this.coins, this.onCoin, null, this);
    this.physics.add.overlap(this.player, this.items, this.onItem, null, this);

    // Camera
    const cam = this.cameras.main;
    cam.setBounds(0, 0, W * T, H * T);
    cam.startFollow(this.player, true, 0.15, 0.15);

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,D,SHIFT,R');

    this.addHud();
  }

  // ---------- Building the scene ----------

  addDecor() {
    const { W } = this.level;
    for (let i = 0; i < W; i += 9) {
      const x = i * T * 0.6 + ((i * 37) % 60);
      const y = 18 + ((i * 13) % 50);
      this.add.image(x, y, 'cloud').setScrollFactor(0.6, 1).setDepth(-3);
    }
    for (let i = 5; i < W; i += 13) {
      if (this.level.grid[12][i] === -1 || this.level.grid[11][i] !== -1) continue;
      this.add.image(i * T, 12 * T, 'bush').setOrigin(0.5, 1).setDepth(-2);
    }
  }

  addGoal() {
    const gx = this.level.goalX * T + 8;
    this.add.image(gx, 11 * T, 'pole').setOrigin(0.5, 1).setDepth(-1);
    this.flag = this.add.image(gx - 1, 11 * T - 136, 'flag').setOrigin(1, 0).setDepth(-1);
    // The zone starts at the left edge of the stone base, so walking into the base counts
    const zone = this.add.zone(gx - 8, 0, 10, 12 * T).setOrigin(0.5, 0);
    this.physics.add.existing(zone, true);
    this.physics.add.overlap(this.player, zone, this.onGoal, null, this);
  }

  addHud() {
    const style = { fontFamily: '"Courier New", monospace', fontSize: '10px', fontStyle: 'bold', color: '#ffffff', stroke: '#1b1b2f', strokeThickness: 3 };
    this.hud = this.add.text(6, 4, '', style).setScrollFactor(0).setDepth(10);
    this.updateHud();
    const help = this.add
      .text(this.scale.width / 2, 40, 'ARROWS/WASD move   SPACE jump   SHIFT run', style)
      .setOrigin(0.5, 0).setScrollFactor(0).setDepth(10);
    this.tweens.add({ targets: help, alpha: 0, delay: 4000, duration: 800, onComplete: () => help.destroy() });
  }

  updateHud() {
    const score = String(this.score).padStart(6, '0');
    const coins = String(this.coinCount).padStart(2, '0');
    this.hud.setText(`SUPER CAT   SCORE ${score}   COINS x${coins}   LEVEL 1`);
  }

  spawnEnemy({ type, x, y }) {
    const e = this.enemies.create(x * T + 8, (y + 1) * T, type, 0);
    e.setOrigin(0.5, 1).setDepth(2);
    e.body.setSize(12, 11, false).setOffset(2, 5);
    e.setData({ type, dir: -1, state: 'walk', awake: false, dead: false, graceUntil: 0 });
    e.play(`${type}-walk`);
  }

  applyHeroSize() {
    const key = this.big ? 'catbig' : 'cat';
    this.player.setTexture(key, 0).setOrigin(0.5, 1);
    this.player.body.setSize(10, this.big ? 22 : 14, false).setOffset(3, 2);
  }

  // ---------- Main loop ----------

  update(time) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.R)) return this.scene.restart();
    this.updateEnemies();
    this.updateItems();
    if (this.dead || this.won) return;

    this.processHitTiles();
    this.updatePlayer(time);

    if (this.player.y > this.level.H * T + 24) this.die();
  }

  updatePlayer(now) {
    const p = this.player;
    const body = p.body;
    const left = this.cursors.left.isDown || this.keys.A.isDown;
    const right = this.cursors.right.isDown || this.keys.D.isDown;
    const jumpDown =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.keys.W);
    const jumpHeld = this.cursors.up.isDown || this.cursors.space.isDown || this.keys.W.isDown;
    const onFloor = body.blocked.down;

    if (onFloor) this.lastGround = now;

    // Run and walk with a little inertia
    const max = this.keys.SHIFT.isDown ? RUN : WALK;
    const target = left === right ? 0 : left ? -max : max;
    let vx = Phaser.Math.Linear(body.velocity.x, target, onFloor ? 0.25 : 0.1);
    if (Math.abs(vx) < 4) vx = 0;
    p.setVelocityX(vx);
    if (target < 0) p.setFlipX(true);
    else if (target > 0) p.setFlipX(false);

    // Jump with coyote time and a jump buffer; let go early for a short hop
    if (jumpDown) this.jumpBufferUntil = now + BUFFER_MS;
    if (now < this.jumpBufferUntil && now - this.lastGround < COYOTE_MS) {
      p.setVelocityY(-JUMP);
      this.jumpBufferUntil = 0;
      this.lastGround = -Infinity;
    }
    if (!jumpHeld && body.velocity.y < -JUMP_CUT) p.setVelocityY(-JUMP_CUT);

    // Animation
    const key = this.big ? 'catbig' : 'cat';
    if (!onFloor) {
      p.anims.stop();
      p.setFrame(1);
    } else if (Math.abs(vx) > 8) {
      p.anims.play(`${key}-walk`, true);
      p.anims.timeScale = Math.abs(vx) / WALK;
    } else {
      p.anims.stop();
      p.setFrame(0);
    }
  }

  updateEnemies() {
    const cam = this.cameras.main;
    const wakeLine = cam.scrollX + cam.width + 24;
    for (const e of [...this.enemies.getChildren()]) {
      if (!e.active) continue;
      if (e.y > this.level.H * T + 40) {
        e.destroy();
        continue;
      }
      if (e.getData('dead')) continue;
      if (!e.getData('awake')) {
        if (e.x > wakeLine) {
          e.setVelocityX(0);
          continue;
        }
        e.setData('awake', true);
      }
      const state = e.getData('state');
      if (state === 'shell') {
        e.setVelocityX(0);
        continue;
      }
      if (e.body.blocked.left) e.setData('dir', 1);
      else if (e.body.blocked.right) e.setData('dir', -1);
      const dir = e.getData('dir');
      e.setVelocityX(dir * (state === 'slide' ? SHELL_SPEED : ENEMY_SPEED));
      if (e.getData('type') === 'turtle' && state === 'walk') e.setFlipX(dir > 0);
    }
  }

  updateItems() {
    for (const m of [...this.items.getChildren()]) {
      if (m.y > this.level.H * T + 40) {
        m.destroy();
        continue;
      }
      if (m.body.blocked.right) m.setData('dir', -1);
      else if (m.body.blocked.left) m.setData('dir', 1);
      m.body.setVelocityX(m.getData('dir') * 55);
    }
  }

  // ---------- Blocks ----------

  onPlayerTile(player, tile) {
    if (player.body.blocked.up && tile.pixelY + T <= player.body.top + 2) this.hitTiles.push(tile);
  }

  processHitTiles() {
    if (!this.hitTiles.length) return;
    const px = this.player.x;
    const tile = this.hitTiles.reduce((a, b) => (Math.abs(a.getCenterX() - px) <= Math.abs(b.getCenterX() - px) ? a : b));
    this.hitTiles.length = 0;
    this.hitBlock(tile);
  }

  hitBlock(tile) {
    const { x, y, index } = tile;
    if (index === TILE.PRIZE) {
      const content = this.level.prizes[`${x},${y}`] || 'coin';
      this.ground.putTileAt(TILE.USED, x, y);
      this.bumpTile(x, y, TILE.USED);
      if (content === 'mushroom') this.spawnMushroom(x, y);
      else this.popCoin(x, y);
    } else if (index === TILE.BRICK) {
      if (this.big) this.breakBrick(x, y);
      else this.bumpTile(x, y, TILE.BRICK);
    } else {
      return;
    }
    // Knock out any enemy standing on the block
    const cx = x * T + 8;
    for (const e of this.enemies.getChildren()) {
      if (!e.getData('dead') && Math.abs(e.x - cx) < 14 && Math.abs(e.body.bottom - y * T) < 4) {
        this.killEnemy(e, e.x < cx ? -1 : 1);
      }
    }
  }

  bumpTile(x, y, frame) {
    const tile = this.ground.getTileAt(x, y);
    if (!tile) return;
    tile.setVisible(false);
    const img = this.add.image(x * T + 8, y * T + 8, 'tiles', frame).setDepth(1);
    this.tweens.add({
      targets: img, y: img.y - 5, duration: 80, yoyo: true,
      onComplete: () => {
        img.destroy();
        const t = this.ground.getTileAt(x, y);
        if (t) t.setVisible(true);
      },
    });
  }

  breakBrick(x, y) {
    this.ground.removeTileAt(x, y);
    this.addScore(50, x * T + 8, y * T);
    const cx = x * T + 8;
    const cy = y * T + 8;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 0], [1, 0]]) {
      const f = this.physics.add.image(cx + dx * 4, cy + dy * 4, 'frag').setDepth(4);
      f.setVelocity(dx * 70, -260 + dy * -60);
      f.setAngularVelocity(dx * 400);
      this.time.delayedCall(1200, () => f.destroy());
    }
  }

  popCoin(x, y) {
    const coin = this.add.sprite(x * T + 8, y * T - 4, 'coin').setDepth(1).play('coin-spin');
    this.tweens.chain({
      targets: coin,
      tweens: [
        { y: coin.y - 32, duration: 220, ease: 'Quad.easeOut' },
        { y: coin.y - 20, alpha: 0, duration: 200 },
      ],
      onComplete: () => coin.destroy(),
    });
    this.coinCount += 1;
    this.addScore(200, x * T + 8, y * T - 20);
  }

  spawnMushroom(x, y) {
    const m = this.add.sprite(x * T + 8, (y + 1) * T, 'mushroom').setOrigin(0.5, 1).setDepth(-0.5);
    this.tweens.add({
      targets: m, y: y * T, duration: 600,
      onComplete: () => {
        this.items.add(m);
        m.setDepth(2);
        m.body.setSize(14, 15, false).setOffset(1, 1);
        m.setData('dir', 1);
      },
    });
  }

  // ---------- Contacts ----------

  onCoin(_player, coin) {
    coin.destroy();
    this.coinCount += 1;
    this.addScore(200);
  }

  onItem(player, item) {
    item.destroy();
    this.addScore(1000, player.x, player.y - 24);
    if (this.big) return;
    this.big = true;
    this.applyHeroSize();
    this.tweens.add({ targets: player, scaleY: { from: 0.7, to: 1 }, duration: 90, repeat: 2 });
  }

  onPlayerEnemy(player, enemy) {
    if (this.dead || this.won || enemy.getData('dead')) return;
    const now = this.time.now;
    if (now < enemy.getData('graceUntil')) return;

    const state = enemy.getData('state');
    const away = player.x < enemy.x ? 1 : -1;
    const stomp = player.body.velocity.y > 0 && player.body.bottom <= enemy.body.top + 7;

    if (stomp) {
      const held = this.cursors.up.isDown || this.cursors.space.isDown || this.keys.W.isDown;
      player.setVelocityY(held ? -320 : -220);
      enemy.setData('graceUntil', now + 250);
      if (enemy.getData('type') === 'blob') this.squash(enemy);
      else if (state === 'shell') this.kick(enemy, away);
      else this.toShell(enemy);
      return;
    }
    if (state === 'shell') return this.kick(enemy, away);
    this.hurt();
  }

  onEnemyEnemy(a, b) {
    if (a.getData('dead') || b.getData('dead')) return;
    const sa = a.getData('state');
    const sb = b.getData('state');
    if (sa === 'slide' || sb === 'slide') {
      if (sa === 'slide') this.killEnemy(b, a.getData('dir'));
      if (sb === 'slide') this.killEnemy(a, b.getData('dir'));
      return;
    }
    // Walkers turn around when they meet
    if (sa !== 'shell') a.setData('dir', a.x < b.x ? -1 : 1);
    if (sb !== 'shell') b.setData('dir', b.x < a.x ? -1 : 1);
  }

  onGoal() {
    if (this.won || this.dead) return;
    this.won = true;
    const p = this.player;
    p.anims.stop();
    p.setFrame(1).setFlipX(false);
    p.setVelocity(0, 0);
    p.body.setAllowGravity(false);
    p.x = this.level.goalX * T + 4;
    const bonus = Math.max(100, Math.round((11 * T - p.y) / 10) * 100 + 400);
    this.addScore(bonus, p.x, p.y - 24);
    this.tweens.add({ targets: this.flag, y: 11 * T - 12, duration: 900 });
    this.tweens.add({
      targets: p, y: 11 * T, duration: 900,
      onComplete: () => {
        p.body.setAllowGravity(true);
        p.setVelocityX(60);
        p.play(this.big ? 'catbig-walk' : 'cat-walk');
        this.showBanner('LEVEL CLEAR!');
        this.time.delayedCall(3500, () => this.scene.restart());
      },
    });
  }

  // ---------- Enemy states ----------

  squash(e) {
    e.setData('dead', true);
    e.anims.stop();
    e.setFrame(2);
    e.body.enable = false;
    this.addScore(100, e.x, e.y - 16);
    this.time.delayedCall(500, () => e.destroy());
  }

  toShell(e) {
    e.setData('state', 'shell');
    e.anims.stop();
    e.setTexture('shell', 0).setFlipX(false);
    e.body.setSize(12, 7, false).setOffset(2, 9);
    e.setVelocityX(0);
    this.addScore(100, e.x, e.y - 16);
  }

  kick(e, dir) {
    e.setData({ state: 'slide', dir, graceUntil: this.time.now + 250 });
    this.addScore(400, e.x, e.y - 16);
  }

  killEnemy(e, dir) {
    if (e.getData('dead')) return;
    e.setData('dead', true);
    e.anims.stop();
    e.setFlipY(true).setDepth(4);
    e.body.checkCollision.none = true;
    e.setVelocity(dir * 60, -200);
    this.addScore(100, e.x, e.y - 16);
    this.time.delayedCall(1500, () => e.destroy());
  }

  // ---------- Hero states ----------

  hurt() {
    if (this.time.now < this.invulnUntil) return;
    if (!this.big) return this.die();
    this.big = false;
    this.applyHeroSize();
    this.invulnUntil = this.time.now + 1500;
    this.tweens.add({ targets: this.player, alpha: 0.2, duration: 100, yoyo: true, repeat: 7, onComplete: () => this.player.setAlpha(1) });
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    const p = this.player;
    p.anims.stop();
    p.setFrame(0).setFlipY(true);
    p.setCollideWorldBounds(false);
    p.body.checkCollision.none = true;
    p.setVelocity(0, -320);
    this.cameras.main.stopFollow();
    this.showBanner('OOPS!');
    this.time.delayedCall(1800, () => this.scene.restart());
  }

  // ---------- Feedback ----------

  addScore(points, x, y) {
    this.score += points;
    this.updateHud();
    if (x === undefined) return;
    const t = this.add
      .text(x, y, String(points), { fontFamily: '"Courier New", monospace', fontSize: '8px', fontStyle: 'bold', color: '#ffffff', stroke: '#1b1b2f', strokeThickness: 2 })
      .setOrigin(0.5).setDepth(9);
    this.tweens.add({ targets: t, y: y - 18, alpha: 0, duration: 700, onComplete: () => t.destroy() });
  }

  showBanner(text) {
    const style = { fontFamily: '"Courier New", monospace', fontSize: '20px', fontStyle: 'bold', color: '#ffe14d', stroke: '#1b1b2f', strokeThickness: 4 };
    this.add.text(this.scale.width / 2, this.scale.height / 2 - 20, text, style).setOrigin(0.5).setScrollFactor(0).setDepth(10);
  }
}
