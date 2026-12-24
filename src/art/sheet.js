// Slices public/assets/environment/winter.png. Boxes are [x0, y0, x1, y1]; empty margins are trimmed.
const PROPS = {
  pine: [130, 3, 171, 59], pine2: [172, 10, 205, 59], pine3: [205, 20, 230, 59], sapling: [231, 29, 252, 58],
  bush: [155, 83, 174, 101], rock: [132, 61, 152, 79], fence: [4, 132, 20, 147], lamp: [88, 131, 100, 168],
  bench: [4, 171, 33, 193], barrel: [33, 174, 48, 193], crate: [48, 173, 64, 193], mailbox: [96, 174, 110, 201],
  sign: [110, 172, 128, 208], snowman: [4, 192, 22, 218], gift: [42, 194, 54, 208], tree: [50, 195, 76, 234],
  stall: [3, 218, 36, 253], table: [38, 233, 77, 254]
};
export function applySheet(scene) {
  const img = scene.textures.get('sheet').getSourceImage();
  for (const [key, [x0, y0, x1, y1]] of Object.entries(PROPS)) {
    const probe = document.createElement('canvas'), w = x1 - x0, h = y1 - y0;
    probe.width = w; probe.height = h;
    const p = probe.getContext('2d', { willReadFrequently: true });
    p.drawImage(img, x0, y0, w, h, 0, 0, w, h);
    const a = p.getImageData(0, 0, w, h).data;
    let l = w, t = h, r = 0, b = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const out = scene.textures.createCanvas(key, r - l + 1, b - t + 1);
    out.context.drawImage(probe, -l, -t); out.refresh();
  }
  const tiles = scene.textures.get('tiles');
  [[6, 6], [9, 9], [83, 8]].forEach(([x, y], i) => tiles.context.drawImage(img, x, y, 16, 16, i * 16, 0, 16, 16));
  tiles.refresh();
}
