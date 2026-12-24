// Deterministic simulation shared by client and server. 60 ticks/s. No Math.random.
export const W = 480, H = 270, GROUND = 248, PX = 140, MAX_TICKS = 60 * 60 * 20;
export const POINTS = { bell: 10, present: 25, star: 50 };

export function createSim(seed) {
  let a = seed >>> 0;
  const rnd = () => { // mulberry32
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const s = { y: 120, vy: 0, px: 0, ticks: 0, next: 420, gapY: 130, dead: false,
    obstacles: [], items: [], collectibles: 0, bonus: 0, distance: 0, score: 0 };

  function spawn() {
    const hard = Math.min(s.px / 12000, 1);
    const gap = 112 - 34 * hard;
    // limited vertical change keeps every gap reachable
    s.gapY = Math.max(32 + gap / 2, Math.min(216 - gap / 2, s.gapY + (rnd() * 2 - 1) * 58));
    const kind = ['chimney', 'tree', 'cane'][Math.floor(rnd() * 3)];
    s.obstacles.push({ x: s.next, w: 36, top: s.gapY - gap / 2, bot: s.gapY + gap / 2,
      kind, orn: Math.floor(rnd() * 2) });
    if (rnd() < 0.75) {
      const r = rnd();
      s.items.push({ x: s.next + 18, y: s.gapY + (rnd() - 0.5) * 30,
        type: r < 0.55 ? 'bell' : r < 0.85 ? 'present' : 'star' });
    }
    s.next += 190 - 20 * hard;
  }

  // input: 0 silent (gravity), 1 sustained voice (lift), 2 new burst (flap)
  s.step = (input) => {
    if (s.dead) return;
    if (input === 2) s.vy = -2.6;
    else s.vy += input === 1 ? -0.11 : 0.13;
    s.vy = Math.max(-2.6, Math.min(3.4, s.vy));
    s.y += s.vy;
    if (s.y < 14) { s.y = 14; s.vy = 0; }
    const speed = 1.6 + 1.4 * Math.min(s.px / 15000, 1);
    s.px += speed; s.ticks++;
    while (s.next - s.px < W + 40) spawn();
    for (const o of s.obstacles) {
      const x = o.x - s.px;
      if (x < PX + 9 && x + o.w > PX - 9 && (s.y - 15 < o.top || s.y + 17 > o.bot)) s.dead = true;
    }
    if (s.y + 20 >= GROUND) s.dead = true;
    s.items = s.items.filter((i) => {
      const x = i.x - s.px;
      if (Math.abs(x - PX) < 20 && Math.abs(i.y - s.y) < 26) {
        s.collectibles++; s.bonus += POINTS[i.type]; return false;
      }
      return x > -30;
    });
    s.obstacles = s.obstacles.filter((o) => o.x - s.px > -60);
    s.distance = Math.floor(s.px / 20);
    s.score = s.distance + s.bonus;
  };
  return s;
}
