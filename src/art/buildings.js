// Original pixel-art buildings (CC0). Shape and material come from config/town.js.
const OUT = '#2a2238', SNOW = '#f4f8ff', SHADE = '#b9c6ee', DARK = '#2a223848';
const WARES = { bakery: ['#e8a04c', '#c87830'], library: ['#c04050', '#3f6ab0', '#3f8a60'], toy: ['#ff5a7a', '#5fd0ff', '#7dff8a'], flower: ['#ff86c8', '#c07aff', '#ff5964'],
  smith: ['#4a4a68', '#ff7a30'], shop: ['#d0334f', '#2f9e54'], post: ['#b07a44', '#c89a60'], general: ['#c04050', '#e0a030', '#3f8a8a'], cafe: ['#f4f8ff', '#8a5236'] };

// sprites from public/assets/environment/buildings.png, doubled so doors match the characters
function fromSheet(scene, key, { art: [x, y, w, h], sign, src }) {
  const t = scene.textures.createCanvas(key, w * 2, h * 2), c = t.getContext();
  c.imageSmoothingEnabled = false;
  c.drawImage(scene.textures.get(src || 'buildings').getSourceImage(), x, y, w, h, 0, 0, w * 2, h * 2);
  if (sign && !['shop', 'arcade', 'library'].includes(key)) { // these three have painted signs
    c.font = 'bold 9px monospace'; c.textAlign = 'center';
    const sw = Math.ceil(c.measureText(sign).width) + 8, sy = h * 2 - 46;
    c.fillStyle = '#2a2238'; c.fillRect(w - sw / 2 - 1, sy - 1, sw + 2, 13); c.fillStyle = '#5a3040'; c.fillRect(w - sw / 2, sy, sw, 11);
    c.fillStyle = '#ffe0a8'; c.fillText(sign, w, sy + 9);
  }
  t.refresh();
}

export function building(scene, key, cfg) {
  const { w, h, style, mat, wall, roof, sign } = cfg;
  if (cfg.art) return fromSheet(scene, key, cfg);
  const W = w * 16, mid = W / 2, T = h - 48;
  const t = scene.textures.createCanvas(key, W, h), c = t.getContext();
  const r = (col, x, y, rw = 1, rh = 1) => { c.fillStyle = col; c.fillRect(x, y, rw, rh); };
  const box = (col, x, y, rw, rh) => { r(OUT, x - 1, y - 1, rw + 2, rh + 2); r(col, x, y, rw, rh); };
  const slope = (top, bottom, half) => { // shingled roof, half-width per row
    for (let y = top; y < bottom; y++) {
      const a = Math.round(half(y - top)), x = mid - a, row = Math.floor(y / 5);
      r(OUT, x - 1, y, a * 2 + 2); r(roof, x, y, a * 2);
      for (let i = (row % 2) * 4; i < a * 2; i += 8) r(DARK, x + i, y, 1);
      if (y % 5 === 4) r(DARK, x, y, a * 2); else if (y % 5 === 0) r('#ffffff28', x, y, a * 2);
      r(SNOW, x, y, 4); r(SHADE, x + a * 2 - 4, y, 4);
      if (y - top < 6) r(SNOW, x, y, a * 2);
    }
  };
  const window_ = (x, y, ww, wh) => {
    box('#ffc84e', x, y, ww, wh); r('#fff3b0', x + 1, y + 1, ww / 2 - 2, wh / 2 - 1); r('#f08a3c', x, y + wh - 4, ww, 4);
    r('#7a3b30', x + ww / 2, y, 1, wh); r('#7a3b30', x, y + wh / 2, ww, 1); r(SNOW, x - 2, y + wh, ww + 4, 3);
  };

  if (style !== 'glass') { box('#6e4250', W - 22, 10, 10, T - 4); for (let y = 14; y < T; y += 4) r('#4a2c44', W - 22, y, 10, 1); r(SNOW, W - 24, 6, 14, 5); }
  box(wall, 5, T, W - 10, 46);
  const step = mat === 'stone' ? 7 : 4;
  for (let y = T + step, n = 0; y < h - 2; y += step, n++) {
    r(DARK, 5, y, W - 10, 1);
    if (mat !== 'wood') for (let x = 7 + (n % 2) * 5; x < W - 7; x += mat === 'brick' ? 9 : 13) { r(DARK, x, y - step, 1, step); r('#ffffff30', x + 2, y - step + 1, 4, 1); }
  }
  r('#2a223870', 5, T, W - 10, 6);

  if (style === 'gable') { slope(12, T + 3, y => Math.min(mid - 1, 5 + y * 0.9)); window_(mid - 7, T - 22, 14, 14); }
  if (style === 'side') { slope(14, T + 3, y => mid - 14 + Math.min(13, y * 0.5)); for (const x of [W * 0.22, W * 0.64]) { box(wall, x, T - 22, 14, 14); window_(x + 3, T - 19, 8, 9); r(SNOW, x - 3, T - 27, 20, 6); } }
  if (style === 'flat') { box(wall, 8, T - 26, W - 16, 26); box(wall, mid - 16, T - 36, 32, 10); r(SNOW, 6, T - 30, W - 12, 6); r(SNOW, mid - 19, T - 40, 38, 6); box(roof, 6, T - 6, W - 12, 8); window_(mid - 7, T - 32, 14, 14); }
  if (style === 'tower') {
    slope(T - 42, T + 3, y => mid - 16 + Math.min(15, y * 0.4));
    box(wall, mid - 18, 30, 36, T - 42); slope(4, 32, y => 2 + y * 0.8);
    box(SNOW, mid - 9, 40, 18, 18); r(OUT, mid - 1, 43, 2, 7); r(OUT, mid - 1, 49, 7, 2); window_(mid - 6, 66, 12, 12);
  }
  if (style === 'glass') {
    slope(20, T + 3, y => Math.min(mid - 2, 14 + y * 2.2));
    box('#bfe8e8', 9, T - 14, W - 18, 56);
    for (let x = 14; x < W - 14; x += 7) { r('#2f8a5c', x, h - 20 - (x % 5) * 3, 5, 18); r(x % 2 ? '#ff5964' : '#ffd23f', x + 1, h - 22 - (x % 5) * 3, 3, 3); }
    for (let x = 9; x < W - 9; x += 16) r('#f4f8ff', x, T - 14, 2, 56); r('#f4f8ff', 9, T + 4, W - 18, 2);
  }
  r(SNOW, 2, T - 2, W - 4, 4); for (let x = 5; x < W - 5; x += 5) r(SHADE, x, T + 2, 2, 1 + (x % 4));

  if (style !== 'glass') {
    for (let x = 10; x + 18 <= mid - 12; x += 24) for (const px of [x, W - x - 18]) {
      window_(px, T + 20, 18, 17);
      (WARES[key] || ['#2f8a5c']).forEach((col, i) => box(col, px + 2 + i * 5, T + 31, 3, 5));
    }
  }
  box('#6a3a34', mid - 8, h - 27, 16, 27); window_(mid - 4, h - 23, 8, 7); r('#ffd866', mid + 4, h - 11, 2, 2);
  r('#2f8a5c', mid - 3, h - 13, 6, 6); r('#e8414d', mid - 1, h - 9, 2, 2);
  if (sign) {
    c.font = 'bold 9px monospace'; c.textAlign = 'center';
    const sw = Math.ceil(c.measureText(sign).width) + 8;
    box('#5a3040', mid - sw / 2, T + 5, sw, 11); c.fillStyle = '#ffe0a8'; c.fillText(sign, mid, T + 14);
  }
  t.refresh();
}
