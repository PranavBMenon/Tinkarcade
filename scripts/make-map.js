import { writeFileSync } from 'fs';
import { BUILDINGS } from '../src/config/town.js';
const W = 60, H = 49;
const ground = [], walls = Array(W * H).fill(0), used = Array(W * H).fill(false), objects = [];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < W * H; i++) ground.push(rnd() < 0.18 ? 2 : 1);
const rect = (a, x, y, w, h, v) => { for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) a[j * W + i] = v; };
const disc = (cx, cy, r) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.hypot(x + .5 - cx, y + .5 - cy) < r) ground[y * W + x] = 3; };
const wind = (...p) => p.slice(1).forEach(([x, y], i) => { const [a, b] = p[i]; for (let t = 0; t <= 1; t += .015) { const s = Math.sin(t * Math.PI * 2) * .6; disc(a + (x - a) * t + s * .4, b + (y - b) * t + s, 1.25); } });
const add = (type, x, y, name = type) => objects.push({ id: objects.length + 1, name, type, x: x * 16, y: y * 16, width: 0, height: 0 });
const solid = (x, y, w = 1, h = 1) => { rect(walls, x, y, w, h, 4); rect(used, x - 1, y - 1, w + 2, h + 2, true); };
const prop = (t, x, y, w = 1) => { if (walls[y * W + x] || (ground[y * W + x] !== 1 && ground[y * W + x] !== 2 && t !== 'lamp')) return; add(t, x + .5, y + 1); solid(x - (w >> 1), y, w, 1); };

disc(32, 23.5, 6.5);
for (const y of [12, 23, 34, 45]) wind([3, y], [16, y - .5], [29, y + .5], [42, y - .5], [56, y]);
for (const x of [11, 26.5, 39.5, 46.5]) wind([x, 12], [x + .5, 23], [x - .5, 34], [x, 45]);
wind([32, 12], [32, 19]); wind([32, 29], [32, 34]);
rect(ground, 38, 46, 22, 2, 7);
for (let i = 0; i < W * H; i++) if (ground[i] > 2) used[i] = true;

for (const [name, b] of Object.entries(BUILDINGS)) {
  const x = Math.round(b.cx - b.w / 2), rows = Math.floor(b.h / 16);
  rect(ground, b.cx - 1, b.by, 2, 2, 3); rect(used, x, b.by - rows - 1, b.w, rows + 3, true);
  add('building', b.cx, b.by, name); rect(walls, x, b.by - rows + 2, b.w, rows - 2, 4);
}
add('tree', 32, 24); solid(30, 22, 4, 2);
add('pond', 30, 43); solid(24, 38, 12, 5);
add('spawn', 32, 27);
// street furniture and each shop's own clutter, beside the doors
const themed = { workshop: ['crate', 'barrel'], smith: ['barrel', 'crate'], bakery: ['table', 'barrel'], cafe: ['table', 'table'], post: ['mailbox', 'crate'],
  general: ['barrel', 'crate'], toy: ['gift', 'snowman'], shop: ['gift', 'gift'], station: ['bench', 'crate'], library: ['bench', 'bush'], townhall: ['lamp', 'lamp'], flower: ['bush', 'bush'] };
for (const [name, b] of Object.entries(BUILDINGS)) (themed[name] || ['bush', 'sapling']).forEach((t, i) => {
  const x = i ? Math.round(b.cx + b.w / 2) - 1 : Math.round(b.cx - b.w / 2), y = b.by;
  if (!walls[y * W + x]) { add(t, x + .5, y + 1); solid(x, y); }
});
[[26,19],[38,19],[26,28],[38,28],[9,13],[19,11],[50,13],[19,24],[54,24],[10,35],[30,35],[48,35],[20,46],[36,46]].forEach(p => prop('lamp', ...p));
[[27,29],[37,29],[29,31],[35,31]].forEach(p => prop('stall', ...p, 3));
[[28,19],[36,19],[22,44],[37,42]].forEach(p => prop('bench', ...p));
[[34,27],[30,19],[23,42]].forEach(p => prop('snowman', ...p));
[[29,13],[35,13],[13,45]].forEach(p => prop('sign', ...p));
for (let x = 13; x < 22; x++) prop('fence', x, 38);
for (let x = 40; x < 55; x++) if (x !== 46 && x !== 47) prop('fence', x, 25);
add('arch', 5, 46); solid(3, 45); solid(6, 45);
[[2,2],[57,2],[2,47],[57,24],[37,37]].forEach(([x, y]) => { add('star', x + .5, y + 1); rect(used, x - 1, y - 1, 3, 3, true); });
// fill every remaining gap: tall trees behind and between buildings, low plants beside streets
for (let y = 2; y < H - 1; y++) for (let x = 1 + (y % 2); x < W - 1; x += 2) {
  if (used[y * W + x] || walls[y * W + x] || walls[(y - 1) * W + x] || rnd() > .8) continue;
  const street = [1, 2].some(d => ground[(y - d) * W + x] === 3);
  prop(street || rnd() < .3 ? ['sapling', 'bush', 'bush', 'rock'][Math.floor(rnd() * 4)] : 'pine', x, y);
}
rect(walls, 0, 0, W, 1, 4); rect(walls, 0, H - 1, W, 1, 4); rect(walls, 0, 0, 1, H, 4); rect(walls, W - 1, 0, 1, H, 4);

// every door and star must be reachable from spawn
const seen = new Set([27 * W + 32]), q = [...seen];
for (const i of q) for (const n of [i + 1, i - 1, i + W, i - W]) if (n >= 0 && n < W * H && !walls[n] && !seen.has(n)) { seen.add(n); q.push(n); }
const lost = objects.filter(o => ['building', 'star'].includes(o.type) && !seen.has(Math.floor((o.y - (o.type === 'star' ? 1 : 0)) / 16) * W + Math.floor(o.x / 16)));
console.log('unreachable:', lost.map(o => o.name + ' ' + o.x / 16 + ',' + o.y / 16));

const tl = (id, name, data) => ({ id, name, data, type: 'tilelayer', width: W, height: H, x: 0, y: 0, opacity: 1, visible: name !== 'collision' });
writeFileSync('public/assets/tilesets/town.json', JSON.stringify({
  type: 'map', version: '1.10', orientation: 'orthogonal', renderorder: 'right-down', infinite: false,
  width: W, height: H, tilewidth: 16, tileheight: 16, nextlayerid: 4, nextobjectid: objects.length + 1,
  layers: [tl(1, 'ground', ground), tl(2, 'collision', walls), { id: 3, name: 'objects', type: 'objectgroup', objects, x: 0, y: 0, opacity: 1, visible: true }],
  tilesets: [{ firstgid: 1, name: 'town', image: 'town.png', imagewidth: 112, imageheight: 16, tilewidth: 16, tileheight: 16, tilecount: 7, columns: 7, margin: 0, spacing: 0 }]
}));
