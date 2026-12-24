import Npc from './Npc.js';

export default class Waddles extends Npc {
  constructor(scene, x, y, data) {
    super(scene, x, y, 'waddles', data);
    const anim = (key, frames, frameRate) => scene.anims.create({ key, frameRate, frames: scene.anims.generateFrameNumbers('waddles', { frames }) });
    anim('waddles-wave', [3, 3, 0, 3, 3], 5);
    anim('waddles-talk', [3, 3, 2, 0, 2, 0, 2, 0, 4, 4, 4, 2, 0, 2, 0], 5);
  }
  greet() { this.play('waddles-wave').chain('waddles'); }
  talk() { this.play('waddles-talk').chain('waddles'); }
}
