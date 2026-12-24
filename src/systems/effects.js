const COLORS = [0xff5964, 0xffd23f, 0x5fd0ff, 0x7dff8a];
export function twinkle(scene, x, y, i, depth) {
  const b = scene.add.image(x, y, 'bulb').setTint(COLORS[i % 4]).setDepth(depth);
  scene.tweens.add({ targets: b, alpha: 0.25, duration: 600, delay: (i % 4) * 220, yoyo: true, repeat: -1 });
}
export function glow(scene, x, y) {
  const g = scene.add.image(x, y, 'glow').setBlendMode('ADD').setDepth(9000);
  scene.tweens.add({ targets: g, alpha: 0.65, duration: 1400, yoyo: true, repeat: -1 });
}
export function snow(scene, width, height) {
  scene.add.particles(0, 0, 'flake', {
    x: { min: 0, max: width }, y: { min: -20, max: height },
    lifespan: 5000, speedY: { min: 12, max: 30 }, speedX: { min: -10, max: 6 },
    alpha: { start: 0.95, end: 0 }, scale: { min: 0.5, max: 1 }, frequency: 25, quantity: 1, advance: 5000
  }).setDepth(10000);
  scene.add.particles(0, 0, 'flake', { x: { min: 0, max: width }, y: { min: -20, max: height }, lifespan: 4000, speedY: { min: 35, max: 55 }, speedX: { min: -18, max: 4 },
    scale: { min: 1.2, max: 2 }, alpha: { start: 0.8, end: 0 }, frequency: 110, advance: 4000 }).setDepth(10001);
}
