import Phaser from 'phaser';
import Game from './scenes/Game.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#78c6ff',
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 400,
    height: 224,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 1000 }, debug: false },
  },
  scene: [Game],
});

// Handy for debugging in the browser console during development
if (import.meta.env.DEV) window.game = game;
