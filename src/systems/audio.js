// All sound is synthesised here; the melody is original.
let ctx, master, noise, last = 0, note = 0, suspended = false;
const tone = (f, len, vol, type = 'triangle', at = 0) => {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(master); o.start(t); o.stop(t + len);
};
const hiss = (freq, vol, len, loop) => {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise; s.loop = loop; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f).connect(g).connect(master); s.start(); if (!loop) s.stop(ctx.currentTime + len);
};
function start() {
  if (suspended) return;
  if (ctx) return ctx.resume();
  ctx = new AudioContext(); master = ctx.createGain(); master.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  noise.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1; });
  hiss(350, 0.03, 0, true);
  const tune = [523, 659, 784, 659, 880, 784, 659, 0, 587, 698, 880, 784, 659, 587, 523, 0];
  setInterval(() => { const f = tune[note++ % tune.length]; if (f) { tone(f, 1.2, 0.04, 'sine'); tone(f * 2, 0.5, 0.01, 'sine'); } }, 430);
}
addEventListener('keydown', e => {
  start();
  if (e.code === 'KeyM' && !e.repeat && master) master.gain.value = master.gain.value ? 0 : 1;
});
export const audio = {
  suspend(on) { suspended = on; if (ctx) on ? ctx.suspend() : ctx.resume(); },
  step(now) { if (ctx && now - last > 290) { last = now; hiss(1400, 0.07, 0.07, false); } },
  talk() { tone(660, 0.1, 0.08, 'square'); tone(880, 0.12, 0.06, 'square', 0.08); },
  star() { [784, 988, 1319].forEach((f, i) => tone(f, 0.3, 0.08, 'triangle', i * 0.09)); }
};
