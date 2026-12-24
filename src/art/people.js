// Characters from public/assets/characters/people.png: 10 frames a row (3 down, 2 right, 2 left, 3 up).
const ROWS = [[2, 43], [50, 83], [87, 127], [132, 170], [173, 213], [216, 255]];
const ORDER = [[0, 1, 2], [5, 6, 6], [4, 3, 3], [7, 8, 9]]; // idle, step A, step B for down, left, right, up
export const PEOPLE = { player: 0, elf: 1, curator: 2, santa: 3, keeper: 4, host: 5, folk0: 4, folk1: 2, folk2: 0, folk3: 5 };
export const CW = 28, CH = 44, SCALE = 2 / 3; // 2 screen pixels per sprite pixel at camera zoom 3

export function makePeople(scene) {
  const img = scene.textures.get('people').getSourceImage(), pitch = img.width / 10;
  for (const [key, row] of Object.entries(PEOPLE)) {
    const [y0, y1] = ROWS[row], h = y1 - y0;
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const t = scene.textures.createCanvas(key, CW * 4, CH * 4), c = t.getContext();
    ORDER.forEach(([idle, a, b], d) => [idle, idle, a, b].forEach((col, f) => {
      const probe = document.createElement('canvas'), w = Math.floor(pitch);
      probe.width = w; probe.height = h;
      const p = probe.getContext('2d', { willReadFrequently: true });
      p.drawImage(img, Math.round(col * pitch), y0, w, h, 0, 0, w, h);
      const px = p.getImageData(0, 0, w, h).data;
      let l = w, r = 0, bottom = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 20) { l = Math.min(l, x); r = Math.max(r, x); bottom = Math.max(bottom, y); }
      const x = f * CW + Math.round((CW - (r - l + 1)) / 2) - l, y = d * CH + CH - 1 - bottom;
      c.drawImage(probe, x, y);
      if (f === 1) { // breathing: head and chest dip one pixel
        const upper = Math.round(bottom * 0.65);
        c.clearRect(f * CW, d * CH, CW, y - d * CH + upper);
        c.drawImage(probe, 0, 0, w, upper, x, y + 1, w, upper);
      }
      if (d === 0 && f === 0) t.headTop = CH - 1 - bottom;
    }));
    t.refresh();
    for (let i = 0; i < 16; i++) t.add(i, 0, (i % 4) * CW, Math.floor(i / 4) * CH, CW, CH);
  }
}
