// Original pixel art for village props (CC0).
const OUT = '#2a2238', SNOW = '#f4f8ff';
export function makeScenery(scene) {
  const make = (key, w, h, draw) => {
    const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
    const r = (col, x, y, rw = 1, rh = 1) => { c.fillStyle = col; c.fillRect(x, y, rw, rh); };
    draw(r, (col, x, y, rw, rh) => { r(OUT, x - 1, y - 1, rw + 2, rh + 2); r(col, x, y, rw, rh); });
    t.refresh();
  };
  const oval = (r, col, cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / ry) ** 2)); r(col, cx - w, cy + y, w * 2, 1); } };
  make('pond', 192, 100, r => {
    oval(r, OUT, 96, 50, 95, 49); oval(r, SNOW, 96, 50, 94, 48); oval(r, '#6f9fd8', 96, 52, 86, 41); oval(r, '#a9d2f0', 92, 49, 76, 33);
    for (let i = 0; i < 34; i++) r(SNOW, 36 + (i * 47) % 118, 26 + (i * 23) % 48, 7, 1);
  });
  make('bench', 24, 18, (r, box) => { box('#a9713f', 2, 3, 20, 3); box('#c28a52', 2, 9, 20, 3); box('#5a3620', 3, 13, 2, 4); box('#5a3620', 19, 13, 2, 4); r(SNOW, 2, 1, 20, 2); });
  make('stall', 48, 40, (r, box) => {
    box('#5a3620', 4, 12, 3, 27); box('#5a3620', 41, 12, 3, 27); box('#a9713f', 4, 27, 40, 12);
    for (let x = 1; x < 47; x += 6) { r(x % 12 === 1 ? '#d0333f' : SNOW, x, 4, 6, 10); r(x % 12 === 1 ? '#d0333f' : SNOW, x + 1, 14, 4, 2); }
    r(SNOW, 3, 1, 42, 3); ['#e8414d', '#ffd23f', '#4fb4ff', '#7dff8a', '#ff86c8'].forEach((c, i) => box(c, 10 + i * 6, 22, 4, 4));
  });
  make('bush', 16, 16, r => { oval(r, OUT, 8, 10, 8, 6); oval(r, '#2f8a5c', 8, 10, 7, 5); oval(r, SNOW, 7, 6, 5, 2); for (const [x, y] of [[4, 10], [10, 12], [11, 8]]) r('#e8414d', x, y, 2, 2); });
  make('sign', 16, 22, (r, box) => { box('#5a3620', 7, 10, 2, 11); box('#c28a52', 1, 4, 14, 7); r(OUT, 3, 7, 10, 1); r(SNOW, 0, 1, 16, 3); });
  make('star', 11, 11, r => { r('#ffd23f', 4, 0, 3, 11); r('#ffd23f', 0, 4, 11, 3); r('#ffd23f', 2, 2, 7, 7); r('#fff6b0', 4, 4, 3, 3); });
  make('barrel', 14, 18, (r, box) => { box('#8a5236', 2, 3, 10, 14); r('#3a3a58', 2, 6, 10, 2); r('#3a3a58', 2, 13, 10, 2); r(SNOW, 2, 1, 10, 3); });
  make('crate', 16, 16, (r, box) => { box('#b07a44', 1, 4, 14, 11); r('#6a4430', 1, 9, 14, 1); r('#6a4430', 7, 4, 2, 11); r(SNOW, 1, 2, 14, 3); });
  make('table', 28, 26, (r, box) => { box('#d0455f', 6, 2, 16, 5); r(SNOW, 8, 1, 12, 2); r(OUT, 13, 7, 2, 11); box('#c28a52', 6, 15, 16, 3); box('#6a4430', 1, 13, 4, 11); box('#6a4430', 23, 13, 4, 11); r('#ffd866', 12, 12, 4, 3); });
  make('mailbox', 14, 22, (r, box) => { box('#3a3a58', 6, 12, 2, 9); box('#d0334f', 2, 4, 10, 9); r(OUT, 4, 7, 6, 1); r(SNOW, 1, 1, 12, 4); });
  make('sapling', 24, 36, r => { r('#6a4044', 10, 28, 4, 8); for (let t = 0; t < 3; t++) for (let i = 0; i < 12; i++) { const w = Math.round((5 + t * 3) * (i + 2) / 13), y = 2 + t * 8 + i; r('#2c3478', 11 - w, y, w * 2 + 2, 1); r('#2f6a6a', 12 - w, y, w * 2, 1); if (i < 4 || (i * 7 + t) % 5 === 0) r('#e6edff', 12 - w, y, Math.max(1, w), 1); } });
  make('arch', 64, 56, (r, box) => { box('#7a5236', 4, 14, 7, 41); box('#7a5236', 53, 14, 7, 41); box('#9a6a48', 1, 8, 62, 12); r(SNOW, 0, 4, 64, 6); for (let x = 6; x < 60; x += 8) { r('#2f8a5c', x, 19, 6, 4); r('#e8414d', x + 2, 22, 2, 2); } r('#f4dfb0', 18, 11, 28, 6); r(OUT, 22, 13, 20, 1); });
  make('rock', 12, 10, r => { oval(r, OUT, 6, 6, 6, 4); oval(r, '#8c90bc', 6, 6, 5, 3); oval(r, SNOW, 5, 4, 4, 2); });
  make('shade', 24, 8, r => oval(r, '#2a223830', 12, 4, 12, 3));
  make('puff', 8, 8, r => oval(r, '#dfe4f0', 4, 4, 4, 3));
}
