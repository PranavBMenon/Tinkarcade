import { writeFileSync } from 'fs';
const W = 48, H = 36;
const ground = [], walls = Array(W * H).fill(0), objects = [];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ground.push((x * 7 + y * 13) % 11 < 2 ? 2 : 1);
const rect = (a, x, y, w, h, g) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) a[j * W + i] = g; };
const path = (...r) => rect(ground, ...r, 3);
path(18, 13, 12, 10); path(8, 10, 33, 2); path(23, 7, 2, 23); path(9, 29, 31, 2);
path(8, 9, 2, 1); path(38, 9, 2, 1); path(9, 28, 2, 1); path(37, 28, 2, 1);
const add = (type, x, y, extra = {}) => objects.push({ id: objects.length + 1, name: type, type, x: x * 16, y: y * 16, width: 0, height: 0, ...extra });
const solid = (x, y, w = 1, h = 1) => rect(walls, x, y, w, h, 4);
for (const [key, x, y] of [['workshop', 6, 4], ['hall', 21, 2], ['shop', 36, 4], ['arcade', 7, 23], ['missions', 35, 23]]) {
  add('building', x + 3, y + 5, { name: key }); solid(x, y + 1, 6, 4);
}
add('tree', 24, 18); solid(22, 16, 4, 2);
const prop = (t, x, y) => { add(t, x + 0.5, y + 1); solid(x, y); };
for (let x = 1; x < W; x += 3) { prop('pine', x, 2); prop('pine', x, 34); }
for (let y = 5; y < 33; y += 3) { prop('pine', 1, y); prop('pine', 46, y); }
[[4,14],[5,18],[13,6],[16,4],[31,5],[33,3],[43,13],[42,18],[4,27],[17,26],[30,25],[43,28],[14,19],[33,17]].forEach(p => prop('pine', ...p));
[[18,13],[29,13],[18,22],[29,22],[13,12],[34,12],[13,28],[34,28]].forEach(p => prop('lamp', ...p));
[[15,15],[31,20],[15,8],[28,27]].forEach(p => prop('snowman', ...p));
[[20,17],[27,17],[14,8],[33,9]].forEach(p => prop('gift', ...p));
for (let x = 11; x < 18; x++) { prop('fence', x, 22); prop('fence', x + 20, 14); }
for (let x = 0; x < W; x++) { prop('fence', x, 0); prop('fence', x, H - 1); }
for (let y = 1; y < H - 1; y++) { prop('fence', 0, y); prop('fence', W - 1, y); }
add('spawn', 24, 21);
const tl = (id, name, data) => ({ id, name, data, type: 'tilelayer', width: W, height: H, x: 0, y: 0, opacity: 1, visible: name !== 'collision' });
writeFileSync('public/assets/tilesets/town.json', JSON.stringify({
  type: 'map', version: '1.10', orientation: 'orthogonal', renderorder: 'right-down', infinite: false,
  width: W, height: H, tilewidth: 16, tileheight: 16, nextlayerid: 4, nextobjectid: objects.length + 1,
  layers: [tl(1, 'ground', ground), tl(2, 'collision', walls), { id: 3, name: 'objects', type: 'objectgroup', objects, x: 0, y: 0, opacity: 1, visible: true }],
  tilesets: [{ firstgid: 1, name: 'town', image: 'town.png', imagewidth: 64, imageheight: 16, tilewidth: 16, tileheight: 16, tilecount: 4, columns: 4, margin: 0, spacing: 0 }]
}));
