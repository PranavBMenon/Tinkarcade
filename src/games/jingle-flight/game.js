import { createSim, W, H, GROUND, PX, MAX_TICKS } from './rules.js';

// sprite rects [x, y, w, h] in world.png
const S = { hills: [6, 12, 244, 31], village: [6, 49, 244, 34], snow: [14, 88, 80, 22],
  house: [7, 117, 53, 40], tree: [127, 161, 25, 37], cane: [234, 123, 13, 35],
  bell: [9, 204, 18, 20], present: [62, 202, 23, 22], star: [205, 204, 20, 19],
  orn0: [163, 204, 11, 30], orn1: [174, 204, 11, 23] };
const FRAMES = [9, 72, 131, 190];
const CSS = `.jf{position:relative;width:100%;max-width:960px;margin:auto;font:16px/1.4 "Courier New",monospace;color:#fff;user-select:none}
.jf canvas{display:block;width:100%;aspect-ratio:16/9;image-rendering:pixelated;background:#0d1b3e;touch-action:none}
.jf-ui{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;background:#0d1b3ecc;padding:8px;overflow:auto}
.jf-ui[hidden]{display:none}.jf h2{margin:0;color:#ffd75e;font-size:28px}.jf p{margin:0;max-width:42ch}
.jf button{font:inherit;font-weight:bold;background:#b8232f;color:#fff;border:2px solid #fff;padding:6px 14px;cursor:pointer}
.jf button:focus-visible{outline:3px solid #ffd75e}.jf meter{width:220px;height:18px}
.jf-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:6px;background:#0d1b3e}`;

/**
 * opts: assetBase, startRun() -> {runId, seed}, submitScore(result) -> any,
 *       getPersonalBest() -> number, onExit(). Returns destroy().
 */
export function mountJingleFlight(container, opts = {}) {
  const base = opts.assetBase ?? new URL('./', import.meta.url).href;
  const ac = new AbortController(), on = (t, e, f) => t.addEventListener(e, f, { signal: ac.signal });
  const root = document.createElement('div');
  root.className = 'jf';
  root.innerHTML = `<style>${CSS}</style><div style="position:relative"><canvas width="${W}" height="${H}" aria-label="Jingle Flight"></canvas><div class="jf-ui"></div></div>
<div class="jf-bar">Mic <meter min="0" max="1" value="0"></meter><label>Sensitivity <input type="range" min="1" max="10" value="5"></label><button data-a="pause">Pause</button><button data-a="exit">Return to village</button></div>`;
  container.append(root);
  const cv = root.querySelector('canvas'), g = cv.getContext('2d'), ui = root.querySelector('.jf-ui');
  const meter = root.querySelector('meter'), slider = root.querySelector('input');
  g.imageSmoothingEnabled = false;
  const load = (f) => Object.assign(new Image(), { src: base + f });
  const world = load('world.png'), peng = load('penguin.png');

  let state = 'menu', sim = createSim(1), run = null, best = 0, raf, last = 0, acc = 0, count = 0;
  let stream, audio, analyser, buf, floor = 0.01, level = 0, voiced = false, calib = null, micGen = 0;
  let space = false, touch = false, held = false, log = [], alive = true;

  Promise.resolve(opts.getPersonalBest?.()).then((b) => { best = Math.max(best, b || 0); if (state === 'menu') menu(); }).catch(() => {});

  const show = (html, focus = true) => { ui.hidden = !html; ui.innerHTML = html || ''; if (focus) ui.querySelector('button')?.focus(); };
  function menu(note = '') {
    state = 'menu';
    show(`<h2>Jingle Flight</h2><p>Make a short sound to flap, hum to climb, stay quiet to glide down. Space or holding the screen works too.</p>
<p>Audio stays on this device and is never recorded.</p>${note ? `<p>${note}</p>` : ''}<p>Best: ${best}</p>
<button data-a="mic">Play with voice</button><button data-a="keys">Play without mic</button>`);
  }

  function stopMic() {
    micGen++;
    stream?.getTracks().forEach((t) => t.stop());
    audio?.close().catch(() => {});
    stream = audio = analyser = null; level = 0; meter.value = 0;
  }

  async function startMic() {
    stopMic();
    const gen = micGen;
    state = 'calibrating';
    show('<p>Waiting for microphone permission…</p>');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } });
      if (!alive || gen !== micGen) return s.getTracks().forEach((t) => t.stop());
      stream = s;
      audio = new (window.AudioContext || window.webkitAudioContext)();
      await audio.resume();
      if (gen !== micGen) return;
      analyser = audio.createAnalyser(); analyser.fftSize = 1024;
      buf = new Float32Array(analyser.fftSize);
      audio.createMediaStreamSource(stream).connect(analyser);
      calibrate();
    } catch (e) {
      if (!alive || gen !== micGen) return;
      stopMic();
      menu(e?.name === 'NotAllowedError' ? 'Microphone blocked. Allow it in your browser settings, or play without mic.' : 'No working microphone found. You can play without mic.');
    }
  }

  function calibrate() {
    state = 'calibrating';
    calib = { until: performance.now() + 2000, samples: [] };
    show('<h2>Stay quiet</h2><p>Measuring room noise…</p>');
  }

  const threshold = () => Math.max(0.008, floor * 1.8) + (10 - slider.value) * 0.007;

  async function begin() {
    state = 'loading';
    show('<p>Getting ready…</p>');
    try {
      run = opts.startRun ? await opts.startRun() : { runId: null, seed: (Math.random() * 2 ** 32) >>> 0 };
    } catch {
      return menu('Could not start a run. Check your connection and try again.');
    }
    if (!alive) return;
    sim = createSim(run.seed); log = []; voiced = held = space = touch = false;
    countdown();
  }

  function countdown() { state = 'countdown'; count = 180; show(''); }
  function pause() {
    if (state !== 'playing' && state !== 'countdown') return;
    state = 'paused'; space = touch = false;
    show('<h2>Paused</h2><button data-a="resume">Resume</button><button data-a="exit">Return to village</button>');
  }

  async function submit(result) {
    const note = () => ui.querySelector('[data-note]');
    if (!opts.submitScore) { if (note()) note().textContent = 'Score not submitted (demo mode).'; return; }
    if (note()) note().textContent = 'Saving score…';
    try {
      await opts.submitScore(result);
      if (note()) note().textContent = 'Score saved.';
      ui.querySelector('[data-a=retry]')?.remove();
    } catch {
      if (!note()) return;
      note().textContent = 'Score not saved.';
      if (!ui.querySelector('[data-a=retry]')) note().insertAdjacentHTML('afterend', '<button data-a="retry">Retry saving</button>');
    }
  }

  let result;
  function gameOver() {
    state = 'over'; best = Math.max(best, sim.score);
    result = { gameId: 'jingle-flight', score: sim.score, distance: sim.distance,
      collectibles: sim.collectibles, completed: true, runId: run.runId, inputs: log };
    show(`<h2>Game over</h2><p>Score ${sim.score}<br>Distance ${sim.distance} m, collected ${sim.collectibles}<br>Best ${best}</p>
<p data-note aria-live="polite"></p><button data-a="again">Fly again</button><button data-a="exit">Return to village</button>`, false); // no autofocus: a held Space must not restart
    submit(result);
  }

  on(root, 'click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'mic') startMic();
    else if (a === 'keys') { stopMic(); begin(); }
    else if (a === 'go') begin();
    else if (a === 'recal') calibrate();
    else if (a === 'again') begin();
    else if (a === 'pause') pause();
    else if (a === 'resume') countdown();
    else if (a === 'retry') submit(result);
    else if (a === 'exit') { destroy(); opts.onExit?.(); }
  });
  on(window, 'keydown', (e) => {
    if (e.code === 'Space' && (state === 'playing' || state === 'countdown')) { e.preventDefault(); space = true; }
    if (e.code === 'Escape' || e.code === 'KeyP') state === 'paused' ? countdown() : pause();
  });
  on(window, 'keyup', (e) => { if (e.code === 'Space') space = false; });
  on(cv, 'pointerdown', () => { touch = true; });
  on(window, 'pointerup', () => { touch = false; });
  on(window, 'pointercancel', () => { touch = false; });
  on(window, 'blur', pause);
  on(document, 'visibilitychange', () => document.hidden && pause());

  function listen(now) {
    if (!analyser) return;
    analyser.getFloatTimeDomainData(buf);
    let sum = 0; for (const v of buf) sum += v * v;
    level = Math.sqrt(sum / buf.length);
    meter.value = Math.min(1, level / (threshold() * 3));
    voiced = level > threshold() * (voiced ? 0.75 : 1); // hysteresis stops flutter
    if (state === 'calibrating' && calib) {
      calib.samples.push(level);
      if (now >= calib.until) {
        const s = calib.samples.sort((a, b) => a - b);
        floor = s[Math.floor(s.length * 0.8)] || 0.005; calib = null;
        show('<h2>Test your voice</h2><p>Hum: the meter below should pass one third. Adjust sensitivity if needed.</p><button data-a="go">Start flying</button><button data-a="recal">Recalibrate</button>');
      }
    }
  }

  function tick() {
    if (state === 'countdown') { if (--count <= 0) state = 'playing'; return; }
    if (state !== 'playing') return;
    const now = space || touch || (!!analyser && voiced);
    const input = now ? (held ? 1 : 2) : 0;
    held = now;
    if (log[log.length - 2] === input) log[log.length - 1]++; else log.push(input, 1);
    sim.step(input);
    if (sim.dead || sim.ticks >= MAX_TICKS) gameOver();
  }

  const spr = (r, x, y, k = 1) => g.drawImage(world, ...r, Math.round(x), Math.round(y), r[2] * k, r[3] * k);
  const layer = (r, y, k, speed) => { const w = r[2] * k; for (let x = -((sim.px * speed) % w); x < W; x += w) spr(r, x, y, k); };

  function obstacle(o) {
    const x = Math.round(o.x - sim.px);
    // hanging ornament: ribbon down to a 2x bauble ending at the hitbox edge
    const orn = S['orn' + o.orn], oh = Math.min(orn[3] * 2, o.top);
    g.fillStyle = '#b8232f'; g.fillRect(x + 4, 0, 28, o.top - oh);
    g.fillStyle = '#fff'; for (let y = 6; y < o.top - oh; y += 12) g.fillRect(x + 4, y, 28, 4);
    g.drawImage(world, orn[0], orn[1] + orn[3] - oh / 2, orn[2], oh / 2, x + 7, o.top - oh, 22, oh);
    g.save(); g.beginPath(); g.rect(x - 8, o.bot, 52, GROUND - o.bot); g.clip();
    if (o.kind === 'chimney') {
      g.fillStyle = '#8c3b32'; g.fillRect(x, o.bot, 36, GROUND - o.bot);
      g.fillStyle = '#5a2420';
      for (let y = o.bot + 14, r = 0; y < GROUND; y += 8, r++) { g.fillRect(x, y, 36, 2); for (let i = r % 2 ? 6 : 15; i < 36; i += 18) g.fillRect(x + i, y - 6, 2, 6); }
      g.fillStyle = '#eef6ff'; g.fillRect(x - 3, o.bot, 42, 9);
    } else if (o.kind === 'tree') {
      for (let i = Math.ceil((GROUND - o.bot) / 30); i >= 0; i--) spr(S.tree, x - 7, o.bot + i * 30, 2);
    } else {
      const [sx, sy] = S.cane;
      for (let y = o.bot + 28; y < GROUND; y += 16) g.drawImage(world, sx, sy + 18, 13, 8, x + 5, y, 26, 16);
      g.drawImage(world, sx, sy, 13, 14, x + 5, o.bot, 26, 28);
    }
    g.restore();
  }

  function draw(now) {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0b1438'); sky.addColorStop(1, '#2b4d8c');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) g.fillRect((i * i * 97) % W, (i * i * 53 + i * 7) % 130, 1, 1);
    layer(S.hills, 120, 2, 0.15);
    layer(S.village, GROUND - 68, 2, 0.4);
    for (let x = 300 - ((sim.px * 0.7) % 620); x < W; x += 620) spr(S.house, x, GROUND - 40);
    sim.obstacles.forEach(obstacle);
    for (const i of sim.items) { const r = S[i.type]; spr(r, i.x - sim.px - r[2] / 2, i.y - r[3] / 2 + Math.sin(now / 200 + i.x) * 2); }
    layer(S.snow, GROUND, 1, 1);
    const f = sim.vy < -0.3 ? 1 + (Math.floor(now / 100) % 2) : sim.vy > 1 ? 3 : 0;
    g.drawImage(peng, FRAMES[f], 82, 54, 88, PX - 14, Math.round(sim.y) - 23, 27, 44);
    for (let i = 0; i < 50; i++) g.fillRect((i * i * 61 + Math.sin(now / 900 + i) * 8 + W) % W, (i * 37 + now * (0.015 + (i % 3) * 0.008)) % H, 2, 2);
    g.font = 'bold 14px "Courier New", monospace'; g.textAlign = 'left';
    g.fillText(`Score ${sim.score}   ${sim.distance} m   Items ${sim.collectibles}`, 8, 18);
    g.textAlign = 'right'; g.fillText(`Best ${Math.max(best, sim.score)}`, W - 8, 18);
    if (state === 'countdown') { g.textAlign = 'center'; g.font = 'bold 56px "Courier New", monospace'; g.fillText(Math.ceil(count / 60), W / 2, H / 2); }
  }

  function frame(now) {
    listen(now);
    acc += Math.min(now - (last || now), 100); last = now;
    while (acc >= 1000 / 60) { tick(); acc -= 1000 / 60; }
    draw(now);
    raf = requestAnimationFrame(frame);
  }

  function destroy() {
    if (!alive) return;
    alive = false; ac.abort(); cancelAnimationFrame(raf); stopMic(); root.remove();
  }

  menu();
  raf = requestAnimationFrame(frame);
  return destroy;
}
