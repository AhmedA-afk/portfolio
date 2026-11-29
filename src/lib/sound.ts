"use client";

/**
 * A tiny synth for the site's sounds, built from oscillators and noise: no audio files.
 * Like KPR, sound only starts after the visitor's first gesture (browsers require it), and it can be muted;
 * the choice is remembered. Everything is quiet: these are UI sounds, not music.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let enabled = true;
const listeners = new Set<(on: boolean) => void>();

if (typeof window !== "undefined") {
  try {
    enabled = window.localStorage.getItem("sound") !== "off";
  } catch {
    enabled = true;
  }
}

export function isEnabled() {
  return enabled;
}

export function setEnabled(on: boolean) {
  enabled = on;
  try {
    window.localStorage.setItem("sound", on ? "on" : "off");
  } catch {}
  if (master && ctx)
    master.gain.setTargetAtTime(on ? 0.55 : 0, ctx.currentTime, 0.05);
  listeners.forEach((fn) => fn(on));
}

export function subscribe(fn: (on: boolean) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Call from a user gesture (pointerdown / keydown). Safe to call often. */
export function unlock() {
  if (typeof window === "undefined") return;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = enabled ? 0.55 : 0;
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
}

function ready() {
  // a context that is still resuming queues the sound and plays it a moment later
  return ctx && master && ctx.state !== "closed" && enabled
    ? { ctx, out: master }
    : null;
}

function env(
  g: GainNode,
  t: number,
  peak: number,
  attack: number,
  decay: number,
) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

/** A soft rollover tick, for switching sides and hovering things that matter. */
export function tick(pitch = 1) {
  const r = ready();
  if (!r) return;
  const { ctx, out } = r;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(2300 * pitch, t);
  o.frequency.exponentialRampToValueAtTime(1500 * pitch, t + 0.04);
  env(g, t, 0.05, 0.004, 0.06);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.08);
}

/** A rising charge while a hold button is pressed. Returns a stopper. */
export function charge() {
  const r = ready();
  if (!r) return () => {};
  const { ctx, out } = r;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const o2 = ctx.createOscillator();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  o.type = "sawtooth";
  o2.type = "square";
  o.frequency.setValueAtTime(70, t);
  o.frequency.exponentialRampToValueAtTime(220, t + 0.9);
  o2.frequency.setValueAtTime(140.5, t);
  o2.frequency.exponentialRampToValueAtTime(441, t + 0.9);
  f.type = "lowpass";
  f.Q.value = 9;
  f.frequency.setValueAtTime(220, t);
  f.frequency.exponentialRampToValueAtTime(2600, t + 0.9);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.07, t + 0.25);
  o.connect(f);
  o2.connect(f);
  f.connect(g).connect(out);
  o.start(t);
  o2.start(t);
  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    const n = ctx.currentTime;
    g.gain.cancelScheduledValues(n);
    g.gain.setTargetAtTime(0.0001, n, 0.04);
    o.stop(n + 0.25);
    o2.stop(n + 0.25);
  };
}

/** Digital tearing: short bursts of noise and square chirps at random pitches. */
export function glitch(duration = 0.55) {
  const r = ready();
  if (!r || !noise) return;
  const { ctx, out } = r;
  const t0 = ctx.currentTime;
  let t = t0;
  while (t < t0 + duration) {
    const len = 0.015 + Math.random() * 0.05;
    if (Math.random() < 0.6) {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      src.playbackRate.value = 0.4 + Math.random() * 2.2;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 400 + Math.random() * 5000;
      bp.Q.value = 2 + Math.random() * 6;
      const g = ctx.createGain();
      env(g, t, 0.09 + Math.random() * 0.08, 0.002, len);
      src.connect(bp).connect(g).connect(out);
      src.start(t, Math.random() * 0.5, len + 0.02);
    } else {
      const o = ctx.createOscillator();
      o.type = "square";
      o.frequency.value = 180 + Math.random() * 1400;
      const g = ctx.createGain();
      env(g, t, 0.035, 0.002, len);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + len + 0.02);
    }
    t += len * (0.6 + Math.random() * 0.9);
  }
}

/** Entering a side: the tear, a sub thump, an air sweep, and a bright ping to land on. */
export function enter() {
  const r = ready();
  if (!r || !noise) return;
  const { ctx, out } = r;
  const t = ctx.currentTime;
  glitch(0.5);

  // sub thump
  const sub = ctx.createOscillator();
  const sg = ctx.createGain();
  sub.type = "sine";
  sub.frequency.setValueAtTime(120, t + 0.05);
  sub.frequency.exponentialRampToValueAtTime(38, t + 0.45);
  env(sg, t + 0.05, 0.5, 0.01, 0.5);
  sub.connect(sg).connect(out);
  sub.start(t + 0.05);
  sub.stop(t + 0.7);

  // air sweep
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(7000, t);
  lp.frequency.exponentialRampToValueAtTime(250, t + 0.75);
  const ng = ctx.createGain();
  env(ng, t, 0.14, 0.03, 0.75);
  src.connect(lp).connect(ng).connect(out);
  src.start(t);
  src.stop(t + 0.9);

  // the landing ping, with a short echo
  const ping = ctx.createOscillator();
  const pg = ctx.createGain();
  const delay = ctx.createDelay(1);
  const fb = ctx.createGain();
  ping.type = "triangle";
  ping.frequency.setValueAtTime(1568, t + 0.62);
  env(pg, t + 0.62, 0.09, 0.004, 0.55);
  delay.delayTime.value = 0.16;
  fb.gain.value = 0.32;
  ping.connect(pg);
  pg.connect(out);
  pg.connect(delay);
  delay.connect(fb).connect(delay);
  delay.connect(out);
  ping.start(t + 0.62);
  ping.stop(t + 1.3);
  // the echo is a feedback loop; let it go once it has faded out
  window.setTimeout(() => {
    delay.disconnect();
    fb.disconnect();
  }, 3200);
}

/** A page settling: a soft swish of filtered noise, for the creative side. */
export function rustle() {
  const r = ready();
  if (!r || !noise) return;
  const { ctx, out } = r;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = 0.7;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 0.8;
  bp.frequency.setValueAtTime(900, t);
  bp.frequency.exponentialRampToValueAtTime(3200, t + 0.18);
  bp.frequency.exponentialRampToValueAtTime(1400, t + 0.4);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.05, t + 0.06);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
  src.connect(bp).connect(g).connect(out);
  src.start(t, Math.random() * 0.4, 0.5);
}

/** A wooden knock, for a chess piece landing. */
export function knock() {
  const r = ready();
  if (!r) return;
  const { ctx, out } = r;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  o.type = "triangle";
  o.frequency.setValueAtTime(420, t);
  o.frequency.exponentialRampToValueAtTime(180, t + 0.05);
  f.type = "lowpass";
  f.frequency.value = 1800;
  env(g, t, 0.09, 0.002, 0.09);
  o.connect(f).connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.12);
}

// ------------------------------------------------------------------ recorded samples
// A few sounds are recordings rather than synth voices (made with ElevenLabs): /audio/<name>.mp3. They are fetched
// and decoded on first use, then cached; a missing file is simply silent.

const samples = new Map<string, Promise<AudioBuffer | null>>();

function load(name: string) {
  if (!ctx) return Promise.resolve(null);
  let p = samples.get(name);
  if (!p) {
    const c = ctx;
    p = fetch(`/audio/${name}.mp3`)
      .then((r) =>
        r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))),
      )
      .then((b) => c.decodeAudioData(b))
      .catch(() => null);
    samples.set(name, p);
  }
  return p;
}

/** Play a recorded sample at a volume (0..1). Returns a stopper, for loops. */
export function playSample(name: string, volume = 0.6, loop = false) {
  const r = ready();
  if (!r) return () => {};
  let src: AudioBufferSourceNode | null = null;
  let stopped = false;
  const gain = r.ctx.createGain();
  gain.gain.value = volume;
  gain.connect(r.out);
  void load(name).then((buf) => {
    if (!buf || stopped) return;
    src = r.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = loop;
    src.connect(gain);
    src.start();
  });
  return () => {
    stopped = true;
    try {
      gain.gain.setTargetAtTime(0, r.ctx.currentTime, 0.2);
      src?.stop(r.ctx.currentTime + 0.8);
    } catch {}
  };
}

/** Warm the cache so the first play is instant. */
export function preloadSamples(names: string[]) {
  names.forEach((n) => void load(n));
}
