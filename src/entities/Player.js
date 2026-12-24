import Phaser from 'phaser';
import { SCALE, CH } from '../art/people.js';
const DIRS = ['down', 'left', 'right', 'up'];
export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player', 0);
    scene.add.existing(this); scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setScale(SCALE); this.body.setSize(15, 10.5).setOffset(6.5, CH - 10.5);
    this.facing = 'down';
    DIRS.forEach((d, i) => {
      const f = n => ({ key: 'player', frame: i * 4 + n });
      scene.anims.create({ key: `walk-${d}`, frames: [f(2), f(0), f(3), f(0)], frameRate: 8, repeat: -1 });
      scene.anims.create({ key: `idle-${d}`, frames: [f(0), f(1)], frameRate: 2, repeat: -1 });
    });
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
  }
  update(frozen) {
    const k = this.keys, on = (a, b) => (!frozen && (k[a].isDown || k[b].isDown) ? 1 : 0);
    const x = on('D', 'RIGHT') - on('A', 'LEFT'), y = on('S', 'DOWN') - on('W', 'UP');
    this.body.velocity.set(x, y).normalize().scale(90);
    if (x) this.facing = x < 0 ? 'left' : 'right';
    else if (y) this.facing = y < 0 ? 'up' : 'down';
    this.anims.play(`${x || y ? 'walk' : 'idle'}-${this.facing}`, true);
    this.setDepth(this.y);
  }
}
