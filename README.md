# Super Cat

A pixel platformer with a cat hero, built with [Phaser 4](https://github.com/phaserjs/phaser) and Vite.

## Play

- Arrows or A/D: move
- Up, W or Space: jump (hold for higher)
- Shift: run
- R: restart the level

Level 1 has jelly blobs (stomp them), turtles (stomp one into a shell, then kick the shell into
other enemies), coins, prize blocks and a mushroom that makes the cat bigger. A big cat breaks bricks
and survives one hit.

## Develop

```bash
npm install
npm run dev
```

All art is drawn as text in `src/art.js` (one character per pixel) and turned into textures at
start-up. The level is built in `src/level1.js`; the game rules are in `src/scenes/Game.js`.

`.claude/skills/` holds the Phaser 4.3.0 agent skills, copied from `node_modules/phaser/skills/`.

## Deploy

Every push to `main` builds the game and publishes it to GitHub Pages
(`.github/workflows/deploy.yml`).
