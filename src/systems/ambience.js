import { BUILDINGS } from '../config/town.js';
import { SCALE } from '../art/people.js';
import { glow } from './effects.js';
import { audio } from './audio.js';
import { hud } from '../ui/hud.js';

const CHIMNEYS = { bakery: [46, -102], workshop: [34, -112], house1: [22, -96], house4: [22, -96], smith: [22, -96] };
export function liven(scene, img, key) {
  const { x, y } = img;
  if (!['pond', 'star', 'fence', 'pine', 'pine2', 'pine3', 'tree', ...Object.keys(BUILDINGS)].includes(key))
    scene.add.image(x, y - 1, 'shade').setDepth(1).setScale(key === 'tree' ? 3.5 : 1);
  if (key === 'never') scene.add.ellipse(x + 16, y + 2, 46, 14, 0x4a55b0, 0.22).setAngle(18).setDepth(0.5);
  if (key.startsWith('pine') || key === 'sapling' || key === 'bush')
    scene.tweens.add({ targets: img, angle: { from: -0.8, to: 0.8 }, duration: 1800 + (x % 7) * 150, delay: x % 900, ease: 'Sine.inOut', yoyo: true, repeat: -1 });
  if (key === 'star') { scene.stars.push(img); scene.tweens.add({ targets: img, y: y - 4, alpha: 0.6, duration: 800, yoyo: true, repeat: -1 }); }
  if (key === 'pond') for (let i = 0; i < 5; i++) {
    const s = scene.add.image(x - 48 + i * 24, y - 70 + (i * 13) % 36, 'bulb').setAlpha(0).setDepth(1);
    scene.tweens.add({ targets: s, alpha: 1, duration: 500, delay: i * 600, hold: 100, yoyo: true, repeat: -1, repeatDelay: 1800 });
  }
  const h = BUILDINGS[key];
  if (h) {
    const at = CHIMNEYS[key]; // offsets from the door, in screen pixels
    if (at) scene.add.particles(x + at[0], y + at[1], 'puff', { lifespan: 3000, frequency: 600, speedY: { min: -14, max: -8 }, speedX: { min: 1, max: 8 },
      scale: { start: 0.6, end: 2 }, alpha: { start: 0.7, end: 0 } }).setDepth(y + 2);
    for (const dx of [-1, 1]) glow(scene, x + dx * (h.w * 8 - 18), y - 8);
  }
}
// skaters on the pond and villagers strolling; decoration only, no collisions
export function townsfolk(scene) {
  [0xffd0d0, 0xd0e0ff, 0xd8ffd8, 0xfff0c0].forEach((tint, i) => { // tinted so they differ from the NPCs
    const key = `folk${i}`;
    const skate = i < 2, p = { t: i * 3 }, s = scene.add.sprite(0, 0, key).setOrigin(0.5, 1).setScale(SCALE).setTint(tint);
    scene.tweens.add({ targets: p, t: p.t + Math.PI * 2, duration: skate ? 7000 + i * 1500 : 16000, repeat: -1,
      onUpdate: () => {
        const x = skate ? 336 + Math.cos(p.t) * (66 - i * 22) : 496 + Math.sin(p.t) * 90;
        const y = skate ? 654 + Math.sin(p.t) * (28 - i * 9) : i === 2 ? 400 : 216;
        const left = x < s.x, moving = Math.abs(x - s.x) > 0.05;
        s.setFrame((left ? 4 : 8) + (moving && !skate ? 2 + (Math.floor(x / 6) & 1) : 0)).setPosition(x, y).setDepth(y);
      } });
  });
}
export function lookAround(scene, npcs) {
  for (const n of npcs) {
    if (n.info.tile) continue; // custom sheets have no side-facing frames
    const tick = () => scene.time.delayedCall(2500 + Math.random() * 4000, () => {
      if (!(scene.talking && scene.near === n)) {
        n.anims.stop(); n.setFrame(Math.random() < 0.5 ? 4 : 8);
        scene.time.delayedCall(900, () => { if (!(scene.talking && scene.near === n)) n.play(n.texture.key); });
      }
      tick();
    });
    tick();
  }
}
export function collectStar(scene) {
  const p = scene.player, i = scene.stars.findIndex(s => Math.hypot(s.x - p.x, s.y - p.y) < 14);
  if (i < 0) return;
  scene.stars.splice(i, 1)[0].destroy();
  hud.stars(5 - scene.stars.length); audio.star();
}
