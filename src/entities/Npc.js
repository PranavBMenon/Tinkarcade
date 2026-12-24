import Phaser from 'phaser';
import { SCALE } from '../art/people.js';
export default class Npc extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, id, data) {
    super(scene, x, y, id, 0);
    scene.add.existing(this); scene.physics.add.existing(this, true);
    this.info = data;
    this.setOrigin(0.5, 1).setDepth(y).setScale(SCALE);
    this.body.setSize(12, 8, false).setOffset(2, 12);
    this.body.position.set(x - 6, y - 8); this.body.updateCenter();
    scene.anims.create({ key: id, frames: scene.anims.generateFrameNumbers(id, { frames: [0, 1] }), frameRate: 1.6, repeat: -1 });
    this.play(id);
  }
  greet() {}
  talk(dx) { this.anims.stop(); this.setFrame(Math.abs(dx) > 12 ? (dx < 0 ? 4 : 8) : 0); }
}
