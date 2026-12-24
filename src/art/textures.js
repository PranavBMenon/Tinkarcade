import { building } from './buildings.js';
// Original pixel art drawn onto canvas textures (CC0).
import { BUILDINGS, NPCS } from '../config/town.js';
const OUT = '#2a2238', SNOW = '#f4f8ff', SHADE = '#c4d4ee';

function make(scene, key, w, h, draw) {
  const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
  const r = (col, x, y, rw = 1, rh = 1) => { c.fillStyle = col; c.fillRect(x, y, rw, rh); };
  const box = (col, x, y, rw, rh) => { r(OUT, x - 1, y - 1, rw + 2, rh + 2); r(col, x, y, rw, rh); };
  draw(r, box, c); t.refresh(); return t;
}
const rnd = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
const dots = (r, col, n, x, y, w, h) => { for (let i = 0; i < n; i++) r(col, x + Math.floor(rnd(i + n + x) * w), y + Math.floor(rnd(i * 3 + n + 7) * h)); };

export function character(scene, key, { coat, hat, hair }) {
  const t = make(scene, key, 64, 80, r => {
    for (let d = 0; d < 4; d++) for (let f = 0; f < 4; f++) { // down, left, right, up
      const x = f * 16, y = d * 20, b = f === 1 ? 1 : 0, side = d === 1 || d === 2;
      const a = f === 2 ? 1 : 0, z = f === 3 ? 1 : 0;
      r('#00000030', x + 3, y + 18, 10, 2);
      r(OUT, x + 4, y + 15, 3, 4 - a); r(OUT, x + 9, y + 15, 3, 4 - z);
      r(OUT, x + 3, y + 10 + b, 10, 7 - b); r(coat, x + 4, y + 11, 8, 5); r('#ffe08a', x + 4, y + 14, 8, 1);
      r('#f0b890', x + 2, y + 12 + z, 2, 2); r('#f0b890', x + 12, y + 12 + a, 2, 2);
      r(OUT, x + 3, y + 3 + b, 10, 8); r('#f6c9a0', x + 4, y + 5 + b, 8, 5);
      if (d === 3) r(hair, x + 4, y + 5 + b, 8, 5);
      else {
        r(hair, x + 4, y + 5 + b, 8, 1);
        if (side) { r(hair, x + (d === 1 ? 9 : 4), y + 5 + b, 3, 4); r(OUT, x + (d === 1 ? 5 : 10), y + 7 + b, 1, 2); }
        else { r(OUT, x + 6, y + 7 + b, 1, 2); r(OUT, x + 9, y + 7 + b, 1, 2); r('#e8908a', x + 5, y + 9 + b); r('#e8908a', x + 10, y + 9 + b); }
      }
      r(hat, x + 4, y + 2 + b, 8, 3); r(hat, x + 6, y + b, 5, 2); r(SNOW, x + 3, y + 4 + b, 10, 1);
      r(SNOW, x + (d === 2 ? 4 : 10), y + b, 2, 2);
    }
  });
  for (let i = 0; i < 16; i++) t.add(i, 0, (i % 4) * 16, Math.floor(i / 4) * 20, 16, 20);
}

function frost(scene) {
  make(scene, 'pine', 48, 72, r => {
    r(OUT, 19, 52, 10, 20); r('#8a5048', 20, 52, 8, 19); r('#5c3248', 25, 52, 3, 19);
    for (let t = 3; t >= 0; t--) {
      const top = 2 + t * 12, max = 11 + t * 4;
      for (let i = 0; i < 22; i++) {
        const w = Math.max(1, Math.round(max * (i + 3) / 25) - (i > 17 && i % 2 ? 3 : 0));
        r('#2c3478', 23 - w, top + i, w * 2 + 2, 1); r('#5a70c4', 24 - w, top + i, w * 2, 1); r('#8ca6e8', 24 - w, top + i, w, 1);
        for (let x = 24 - w; x < 24 + w; x++) {
          const k = Math.floor(rnd(Math.floor((x + (i >> 1)) / 3) * 17 + Math.floor((top + i) / 2) * 131) * 11);
          if (k < (i < 9 ? 6 : 2)) r(x < 27 ? '#f2f6ff' : '#b9c9f6', x, top + i, 2, 1); else if (k === 8) r('#3b4a9c', x, top + i, 2, 2);
        }
      }
    }
  });
}

function pine(r, cx, base, tiers, half) {
  r(OUT, cx - 4, base - 8, 8, 8); r('#7a4a2c', cx - 3, base - 8, 6, 7);
  for (let t = 0; t < tiers; t++) {
    const top = base - 8 - (tiers - t) * 10 - 4, max = half - (tiers - 1 - t) * 4;
    for (let i = 0; i < 14; i++) {
      const w = Math.max(1, Math.round(max * (i + 2) / 15));
      r(OUT, cx - w - 1, top + i, w * 2 + 2, 1); r(i < 3 ? SNOW : '#1f6a4a', cx - w, top + i, w * 2, 1);
      r('#2f8a5c', cx - w, top + i, i > 3 ? w : 0, 1);
    }
    r(SNOW, cx - max + 2, top + 12, 5, 2); r(SNOW, cx + max - 8, top + 12, 6, 2);
  }
}

export function makeTextures(scene) {
  make(scene, 'tiles', 112, 16, r => {
    r('#d3dcf8', 0, 0, 32, 16); dots(r, '#eef2ff', 16, 0, 0, 15, 15); dots(r, '#b7c3ee', 7, 0, 0, 15, 15);
    dots(r, '#eef2ff', 8, 16, 0, 15, 15); r('#b7c3ee', 19, 9, 6, 1); r('#f6f8ff', 19, 8, 4, 1); r('#b7c3ee', 25, 3, 3, 1);
    r('#bac4f0', 32, 0, 16, 16);
    for (const y of [0, 8]) { r('#8e98d6', 32, y + 7, 16, 1); r('#dde3fc', 32, y, 16, 1); }
    for (const [x, y] of [[39, 0], [35, 8], [47, 8]]) r('#8e98d6', x, y, 1, 7);
    r('#6f9fd8', 64, 0, 16, 16); r('#9cc8ee', 66, 3, 9, 1); r('#9cc8ee', 70, 11, 8, 1); r('#e8f4ff', 67, 4, 3, 1);
    r('#9a6a48', 80, 0, 16, 16); for (let y = 0; y < 16; y += 4) r('#5c3a34', 80, y, 16, 1); r(SNOW, 80, 0, 2, 16); r(SNOW, 94, 0, 2, 16);
    r('#8a88a8', 96, 0, 16, 16); for (let x = 97; x < 112; x += 5) r('#6a4a44', x, 1, 3, 14); r('#3a3a58', 96, 3, 16, 2); r('#3a3a58', 96, 11, 16, 2);
  });
  character(scene, 'player', { coat: '#3566c8', hat: '#d0333f', hair: '#4a2c1c' });
  for (const [k, n] of Object.entries(NPCS)) if (!n.tile) character(scene, k, n);
  for (const [k, b] of Object.entries(BUILDINGS)) building(scene, k, b);
  frost(scene);
  make(scene, 'tree', 80, 112, r => {
    pine(r, 40, 112, 8, 36);
    const balls = ['#e8414d', '#ffd23f', '#4fb4ff', '#ff86c8'];
    for (let i = 0; i < 36; i++) { const y = 30 + i * 2, s = 4 + i * .7; const x = Math.round(40 + Math.sin(i * 2.4) * s); r(OUT, x - 1, y - 1, 5, 5); r(balls[i % 4], x, y, 3, 3); r(SNOW, x, y); }
    r('#ffd23f', 38, 6, 5, 13); r('#ffd23f', 34, 10, 13, 5); r('#fff6b0', 39, 11, 3, 3);
  });
  make(scene, 'lamp', 16, 40, (r, box) => { box('#2f8a72', 6, 13, 4, 23); r('#7ad0b0', 6, 13, 1, 23); box('#2f8a72', 4, 35, 8, 4); box('#ffd866', 4, 4, 8, 9); r('#fff6c0', 6, 6, 3, 4); r(SNOW, 2, 1, 12, 4); box('#d0334f', 4, 16, 8, 3); r('#d0334f', 5, 19, 2, 4); r('#d0334f', 9, 19, 2, 4); });
  make(scene, 'snowman', 16, 28, (r, box) => { box(SNOW, 2, 17, 12, 10); box(SNOW, 4, 8, 8, 8); box('#35507a', 5, 2, 6, 5); r(OUT, 3, 7, 10, 1); r(OUT, 6, 10); r(OUT, 9, 10); r('#f08a24', 8, 12, 5, 1); r('#d0333f', 4, 15, 8, 2); r(OUT, 8, 20); r(OUT, 8, 23); });
  make(scene, 'gift', 16, 16, (r, box) => { box('#d0333f', 2, 6, 12, 9); r('#ffd23f', 7, 6, 2, 9); box('#ffd23f', 4, 3, 3, 2); box('#ffd23f', 9, 3, 3, 2); });
  make(scene, 'fence', 16, 18, (r, box) => { r(OUT, 0, 8, 16, 4); r('#a9713f', 0, 9, 16, 2); box('#8a5830', 6, 4, 4, 12); r(SNOW, 5, 2, 6, 3); });
  make(scene, 'bulb', 3, 3, r => { r('#fff', 1, 0, 1, 3); r('#fff', 0, 1, 3, 1); });
  make(scene, 'flake', 2, 2, r => r('#fff', 0, 0, 2, 2));
  make(scene, 'glow', 48, 48, (r, b, c) => { const g = c.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, '#ffaa3355'); g.addColorStop(1, '#ffaa3300'); r(g, 0, 0, 48, 48); });
}
