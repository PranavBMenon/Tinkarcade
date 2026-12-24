import Phaser from 'phaser';
import './style.css';
import TownScene from './scenes/TownScene.js';
import { initMinigames } from './games/index.js';
window.game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', pixelArt: true, roundPixels: true,
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  physics: { default: 'arcade' }, scene: [TownScene]
});
initMinigames(window.game);
