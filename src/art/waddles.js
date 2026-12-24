// public/assets/characters/waddles.png: top row holds 4 large front poses (idle, talk, wave, point);
// the 10-per-row walk cycles below are unused because he stands at his post.
const POSES = [[5, 60], [74, 124], [130, 187], [194, 253]]; // x0, x1
const TOP = 7, H = 77, K = 44 / H; // shrunk to villager height
const FW = 36, FH = 44;

export function makeWaddles(scene) {
  const img = scene.textures.get('waddles-sheet').getSourceImage();
  const t = scene.textures.createCanvas('waddles', FW * 5, FH), c = t.getContext();
  c.imageSmoothingEnabled = false;
  // frames: 0 idle, 1 breathe, 2 talk, 3 wave, 4 point. Anchored on the body so he doesn't slide between poses.
  [[0, 0], [0, 1], [1, 0], [2, 0], [3, 0]].forEach(([p, dip], f) => {
    const [x0, x1] = POSES[p], w = Math.round((x1 - x0) * K);
    const x = f * FW + [3, 4, 2, 3][p];
    c.drawImage(img, x0, TOP, x1 - x0, H, x, 0, w, FH);
    if (dip) { // head and chest drop one pixel; feet stay put
      c.clearRect(f * FW, 0, FW, 29);
      c.drawImage(img, x0, TOP, x1 - x0, 29 / K, x, 1, w, 29);
    }
  });
  t.refresh();
  for (let f = 0; f < 5; f++) t.add(f, 0, f * FW, 0, FW, FH);
  t.face = [6, 1, 24, 24]; // dialogue portrait crop
}
