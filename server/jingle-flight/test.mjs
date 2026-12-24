import assert from 'node:assert';
import { createSim } from '../../src/games/jingle-flight/rules.js';
import { verifyRun } from './verify.js';

// autopilot: proves gaps are passable and yields a real input log
function play(seed, limit) {
  const s = createSim(seed), log = []; let held = false;
  while (!s.dead) {
    const o = s.obstacles.find((o) => o.x + o.w - s.px > 128);
    const target = o ? (o.top + o.bot) / 2 : 130;
    const up = s.ticks < limit && s.y + s.vy * 6 > target + 6;
    const i = up ? (held ? 1 : 2) : 0; held = up; s.step(i);
    if (log.at(-2) === i) log[log.length - 1]++; else log.push(i, 1);
  }
  return { s, log };
}
let worst = Infinity;
for (let seed = 1; seed <= 50; seed++) worst = Math.min(worst, play(seed, 7200).s.ticks);
console.log('worst autopilot survival (s):', worst / 60);

const { s, log } = play(7, 3000), run = { seed: 7, userId: 'u', issuedAt: 0 };
const body = { gameId: 'jingle-flight', score: 999999, inputs: log };
assert.equal(verifyRun(run, body, 'u').score, s.score);
assert.throws(() => verifyRun(run, body, 'other'));
assert.throws(() => verifyRun(run, body, 'u', 100), /real time/);
assert.throws(() => verifyRun(run, { ...body, inputs: log.slice(0, -2) }, 'u'), /unfinished/);
console.log('validation ok');
