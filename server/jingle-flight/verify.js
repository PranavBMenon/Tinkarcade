// Server-side score validation: replays the run; client score values are ignored.
import { createSim, MAX_TICKS } from '../../src/games/jingle-flight/rules.js';

/**
 * run: record YOUR server stored when issuing the seed: { seed, userId, issuedAt(ms) }
 * payload: request body. userId: from the existing auth session, never from the body.
 * The caller must consume the run atomically (single use) before saving the score.
 */
export function verifyRun(run, payload, userId, now = Date.now()) {
  const fail = (m) => { throw new Error(`jingle-flight: ${m}`); };
  if (!run || run.userId !== userId) fail('unknown run');
  const rle = payload?.inputs;
  if (payload.gameId !== 'jingle-flight' || !Array.isArray(rle) || rle.length % 2 || rle.length > 40000) fail('bad payload');
  const sim = createSim(run.seed);
  for (let i = 0; i < rle.length; i += 2) {
    const v = rle[i], n = rle[i + 1];
    if (![0, 1, 2].includes(v) || !Number.isInteger(n) || n < 1 || sim.ticks + n > MAX_TICKS) fail('bad input');
    for (let k = 0; k < n; k++) { if (sim.dead) fail('input after death'); sim.step(v); }
  }
  if (!sim.dead) fail('unfinished run');
  if (now - run.issuedAt < (sim.ticks / 60) * 1000 - 1000) fail('faster than real time');
  return { gameId: 'jingle-flight', score: sim.score, distance: sim.distance,
    collectibles: sim.collectibles, completed: true };
}
