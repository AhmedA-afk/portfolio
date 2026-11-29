"use client";

import { useEffect, useRef } from "react";
import type * as T from "three";
import { playSample, unlock } from "@/lib/sound";

/** Seeded noise, so the sky is the same on every visit. */
function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The sky's colours through the night: [time 0..1, top, middle, horizon]
const KEYS: [number, string, string, string][] = [
  [0.0, "#1c1338", "#4a2b60", "#c76f88"], // 19:00, dusk
  [0.16, "#110b25", "#251840", "#5a3570"], // 21:00
  [0.42, "#06040e", "#0d0a1d", "#1b1434"], // midnight
  [0.72, "#060814", "#0b1024", "#16213f"], // 03:00, blue hour
  [0.88, "#0d1730", "#27395e", "#7b6588"], // 05:00
  [1.0, "#33476f", "#a9839c", "#f2bf97"], // 06:30, dawn
];

const MAX_SEGS = 32;

/**
 * What isn't open sky: text, links, buttons, pictures, and anything laid over the page (dialogs and their backdrops,
 * the header and its menus, lists, forms, Zenbot's drawing). Clicks and the moon's hint ignore these.
 */
const SOLID =
  "a, button, input, textarea, select, img, svg, canvas[data-own], [data-solid], [role=dialog], [aria-modal], header, nav, ol, ul, form, label, p, h1, h2, h3, li, figure, iframe";

/** How much of the screen, from the bottom, the land quad covers. */
const LAND_SPAN = 0.26;

// The land under the sky: three ridgelines, far to near, that the night carries you across as you scroll, a torii gate
// with a lantern on the middle ridge, a treeline on the near one, mist in the valleys, and a rim of light at dusk and dawn.
const landVert = /* glsl */ `
varying vec2 vUv;
uniform float uSpan;
void main() {
  vUv = uv;
  gl_Position = vec4(position.x, -1.0 + uv.y * uSpan * 2.0, 0.0, 1.0);
}
`;

const landFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uT;        // night progress 0..1
uniform float uNight;
uniform vec2 uPar;       // pointer lean, -1..1
uniform vec3 uLow;
uniform float uSpan;
uniform float uScale;
uniform float uLandA;

float h1(float x) { return fract(sin(x * 127.1) * 43758.5453); }
float n1(float x) { float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.0), f * f * (3.0 - 2.0 * f)); }
float ridge(float x) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * n1(x); x *= 2.07; a *= 0.48; } return v; }
float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }

const float TX = 0.46; // where the gate stands, in world units along the middle ridge

float torii(vec2 p) {
  float d = box(p - vec2(-0.024, 0.026), vec2(0.0029, 0.036));
  d = min(d, box(p - vec2(0.024, 0.026), vec2(0.0029, 0.036)));
  d = min(d, box(p - vec2(0.0, 0.047), vec2(0.033, 0.0022)));
  d = min(d, box(p - vec2(0.0, 0.0565), vec2(0.036, 0.0018)));
  d = min(d, box(p - vec2(0.0, 0.052), vec2(0.0024, 0.0045)));
  vec2 k = p - vec2(0.0, 0.0615 + 0.006 * pow(abs(p.x) / 0.043, 2.2));
  d = min(d, box(k, vec2(0.043, 0.0031)));
  return d;
}

void main() {
  float aspect = uRes.x / uRes.y;
  float y = vUv.y * uSpan;
  float X = (vUv.x - 0.5) * aspect;
  float px = 1.0 / uRes.y;

  float xf = X + uPar.x * 0.012 + uT * 0.35;
  float xm = X + uPar.x * 0.026 + uT * 0.8;
  float xn = X + uPar.x * 0.05 + uT * 1.7;
  float hf = (0.10 + 0.10 * ridge(xf * 1.5 + 3.0)) * uScale;
  float hm = (0.055 + 0.08 * ridge(xm * 2.4 + 11.0)) * uScale;
  float hn = (0.018 + 0.05 * ridge(xn * 3.6 + 23.0)) * uScale;
  hn += (pow(n1(xn * 90.0), 4.0) * 0.012 + pow(n1(xn * 37.0 + 5.0), 3.0) * 0.008) * uScale;

  float dawn = smoothstep(0.84, 1.0, uT);
  float dusk = 1.0 - smoothstep(0.0, 0.14, uT);
  // shadows lean violet, so dawn turns the ridges dusty rose and plum rather than brown
  vec3 ink = vec3(0.04, 0.025, 0.08);
  vec3 farC = mix(uLow, vec3(0.3, 0.2, 0.42), 0.55);
  vec3 midC = mix(uLow, vec3(0.12, 0.07, 0.2), 0.78);
  vec3 nearC = mix(uLow, ink, 0.94);
  vec3 warm = vec3(1.0, 0.74, 0.5);

  vec3 col = uLow * 1.08;
  // haze over the far ridge, gone before the quad's top edge
  float a = 0.24 * exp(-max(0.0, y - hf) / 0.045) * smoothstep(uSpan, uSpan * 0.72, y);

  float cf = smoothstep(hf + px, hf - px, y);
  vec3 fc = farC * (0.82 + 0.18 * smoothstep(hf - 0.1, hf, y));
  fc = mix(fc, warm * 0.9, smoothstep(3.0 * px, 0.0, hf - y) * cf * max(dawn, dusk * 0.6));
  col = mix(col, fc, cf);
  a = max(a, cf);

  // the middle ridge, with the gate standing on it
  float gy = (0.055 + 0.08 * ridge(TX * 2.4 + 11.0)) * uScale;
  vec2 gp = vec2(xm - TX, y - gy + 0.004 * uScale) / uScale;
  float g = torii(gp);
  float cm = max(smoothstep(hm + px, hm - px, y), smoothstep(px, -px, g * uScale));
  vec3 mc = midC * (0.8 + 0.2 * smoothstep(hm - 0.08, hm, y));
  mc = mix(mc, warm * 0.7, smoothstep(2.0 * px, 0.0, hm - y) * max(dawn, dusk * 0.5) * 0.7);
  col = mix(col, mc, cm);
  a = max(a, cm);

  // mist settling in front of the middle ridge
  float mist = exp(-max(0.0, y - hn) / 0.022) * smoothstep(hn, hn + 0.004, y) * 0.22;
  col = mix(col, uLow * 0.9 + 0.04, mist * cm);

  float cn = smoothstep(hn + px, hn - px, y);
  col = mix(col, nearC * (0.85 + 0.15 * smoothstep(hn - 0.05, hn, y)), cn);
  a = max(a, cn);

  // the lantern under the gate, flickering
  vec2 lp = (gp - vec2(0.0, 0.036)) * uScale;
  float fl = 0.82 + 0.1 * sin(uTime * 7.3 + sin(uTime * 2.1) * 2.0) + 0.08 * sin(uTime * 13.7);
  float lamp = exp(-length(lp) / (0.0028 * uScale)) * 0.9 + exp(-length(lp) / (0.02 * uScale)) * 0.22;
  lamp *= fl * (0.35 + 0.65 * uNight) * (1.0 - cn);
  col += vec3(1.0, 0.72, 0.38) * lamp;
  a = max(a, min(1.0, lamp));

  gl_FragColor = vec4(col, a * uLandA);
}
`;

const skyVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const skyFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uNight;     // 0 at dusk/dawn, 1 deep night
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uLow;
uniform vec2 uMoon;       // in pixels
uniform float uMoonA;
uniform vec4 uShoot;      // start xy, end xy (pixels)
uniform float uShootT;    // 0..1, <0 none
uniform vec4 uSegs[${MAX_SEGS}];
uniform int uSegN;
uniform float uSegGlow;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  vec2 px = vUv * uRes;
  float y = vUv.y;
  // three-stop gradient, horizon at the bottom
  vec3 col = mix(uLow, uMid, smoothstep(0.0, 0.45, y));
  col = mix(col, uTop, smoothstep(0.4, 1.0, y));

  // the milky way: a soft diagonal band of dust, only at night (and only where the band is, to spare phones)
  vec2 q = vec2(vUv.x * uRes.x / uRes.y, vUv.y);
  float band = exp(-pow((q.y - 0.35 - q.x * 0.32) * 3.2, 2.0));
  if (uNight > 0.01 && band > 0.004) {
    float dust = fbm(q * 3.0 + vec2(uTime * 0.004, 0.0));
    col += vec3(0.42, 0.36, 0.62) * band * dust * 0.22 * uNight;
    col += vec3(0.6, 0.5, 0.9) * band * pow(fbm(q * 9.0), 3.0) * 0.18 * uNight;
  }

  // low mist near the horizon
  if (y < 0.22)
    col += vec3(0.5, 0.42, 0.6) * (1.0 - smoothstep(0.0, 0.22, y)) * fbm(q * 4.0 + uTime * 0.01) * 0.08;

  // the moon: a small crescent high in the sky, textured, with a soft halo. Kept small and high so it never sits
  // behind text as a bright disc.
  float r = max(uRes.x, uRes.y) * 0.0135;
  float d = length(px - uMoon);
  float disc = 1.0 - smoothstep(r - 1.2, r + 1.2, d);
  float shade = 1.0 - smoothstep(r * 0.92 - 1.2, r * 0.92 + 1.2, length(px - uMoon - vec2(r * 0.62, r * 0.18)));
  float lit = disc * (1.0 - shade);
  float tex = lit > 0.0 ? 0.78 + 0.22 * fbm((px - uMoon) / r * 1.8 + 3.0) : 1.0;
  col = mix(col, vec3(0.98, 0.95, 0.88) * tex, lit * uMoonA);
  col += vec3(0.75, 0.72, 0.95) * exp(-d / (r * 3.4)) * 0.22 * uMoonA;

  // a shooting star
  if (uShootT >= 0.0) {
    vec2 a = uShoot.xy, b = uShoot.zw;
    vec2 head = mix(a, b, uShootT);
    vec2 tail = mix(a, b, max(0.0, uShootT - 0.22));
    float sd = segDist(px, tail, head);
    float along = clamp(dot(px - tail, head - tail) / max(1.0, dot(head - tail, head - tail)), 0.0, 1.0);
    float fade = sin(3.14159 * uShootT);
    col += vec3(0.95, 0.92, 1.0) * exp(-sd * 0.9) * along * fade * 1.2;
  }

  // constellations drawn by the visitor
  for (int i = 0; i < ${MAX_SEGS}; i++) {
    if (i >= uSegN) break;
    vec4 s = uSegs[i];
    float sd = segDist(px, s.xy, s.zw);
    col += vec3(0.72, 0.62, 1.0) * (exp(-sd * 1.4) * 0.9 + exp(-sd * 0.12) * 0.12) * uSegGlow;
  }

  // a touch of grain so the gradient never bands
  col += (hash(px + uTime) - 0.5) * 0.012;
  gl_FragColor = vec4(col, 1.0);
}
`;

const starVert = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute float aBright;
attribute vec3 aTint;
uniform float uTime;
uniform float uNight;
uniform float uDpr;
varying float vA;
varying vec3 vTint;
void main() {
  float tw = 0.6 + 0.4 * sin(uTime * (0.6 + aPhase * 1.7) + aPhase * 40.0);
  vA = aBright * tw * uNight;
  vTint = aTint;
  gl_PointSize = aSize * uDpr * (0.85 + 0.3 * tw);
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const starFrag = /* glsl */ `
precision highp float;
varying float vA;
varying vec3 vTint;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float core = smoothstep(0.5, 0.0, d);
  float a = pow(core, 2.4) * vA;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vTint, a);
}
`;

export type SkyApi = {
  /** a moment of the night, 0 at dusk to 1 at dawn */
  setTime: (t: number) => void;
  /** how much of the land shows, 0..1 (the dawn footer brings its own horizon) */
  setLand: (a: number) => void;
};

type Star = { x: number; y: number; depth: number };

/**
 * The night behind Zenith. A full-screen shader paints the sky for the hour (dusk to dawn as you scroll), with a
 * milky way, a moon crossing it and the odd shooting star; about 1,600 stars twinkle on top and drift with the
 * hour. Click a star, then another, to draw your own constellation; click empty sky to finish it.
 */
export function NightSky({
  api,
  onStar,
  onWish,
  onRestore,
  onLapse,
  className,
}: {
  api: React.MutableRefObject<SkyApi | null>;
  onStar?: (count: number) => void;
  onWish?: () => void;
  /** a constellation from an earlier visit came back */
  onRestore?: (lines: number) => void;
  /** while the moon is held the night runs on its own: the time on show, or null once it's back with the scroll */
  onLapse?: (time: number | null) => void;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const starCb = useRef(onStar);
  const wishCb = useRef(onWish);
  const restoreCb = useRef(onRestore);
  const lapseCb = useRef(onLapse);
  useEffect(() => {
    starCb.current = onStar;
    wishCb.current = onWish;
    restoreCb.current = onRestore;
    lapseCb.current = onLapse;
  });

  useEffect(() => {
    // three.js arrives after the page is up, so it never weighs on the first paint or on pages that prefetch this one.
    // Until then the api remembers what it was asked, and the CSS gradient behind the canvas stands in.
    const pending = { t: 0, land: 1 };
    api.current = {
      setTime: (v: number) => {
        pending.t = v;
      },
      setLand: (v: number) => {
        pending.land = v;
      },
    };
    let dead = false;
    let stop: (() => void) | undefined;
    import("three")
      .then((THREE) => {
        if (!dead) stop = mount(THREE);
      })
      .catch(() => {
        // the chunk didn't arrive (a flaky network, or a deploy since the page loaded): the CSS gradient stays
      });
    return () => {
      dead = true;
      stop?.();
      api.current = null;
    };

    function mount(THREE: typeof import("three")): (() => void) | undefined {
      const canvas = ref.current;
      if (!canvas) return;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      let renderer: T.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: false,
          alpha: false,
          powerPreference: "low-power",
        });
      } catch {
        return; // no WebGL: the CSS gradient behind the canvas stands in
      }
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      renderer.setPixelRatio(dpr);

      const scene = new THREE.Scene();
      const camera = new THREE.Camera();

      // ---------------------------------------------------------------- sky
      const segs = Array.from({ length: MAX_SEGS }, () => new THREE.Vector4());
      const skyU = {
        uRes: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uNight: { value: 0 },
        uTop: { value: new THREE.Color() },
        uMid: { value: new THREE.Color() },
        uLow: { value: new THREE.Color() },
        uMoon: { value: new THREE.Vector2() },
        uMoonA: { value: 1 },
        uShoot: { value: new THREE.Vector4() },
        uShootT: { value: -1 },
        uSegs: { value: segs },
        uSegN: { value: 0 },
        uSegGlow: { value: 1 },
      };
      const sky = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial({
          vertexShader: skyVert,
          fragmentShader: skyFrag,
          uniforms: skyU,
          depthWrite: false,
        }),
      );
      scene.add(sky);

      // ---------------------------------------------------------------- stars
      const r = rand(1907);
      const N = 1600;
      const stars: Star[] = [];
      const pos = new Float32Array(N * 3);
      const size = new Float32Array(N);
      const phase = new Float32Array(N);
      const bright = new Float32Array(N);
      const tint = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        // wider than the screen, so the slow turn never shows an empty edge
        const x = (r() * 2 - 1) * 1.6;
        const y = r() * 2.25 - 1.05;
        const depth = r();
        stars.push({ x, y, depth });
        const big = r() > 0.985;
        size[i] = big ? 4.5 + r() * 3 : 1.2 + Math.pow(r(), 3) * 3.2;
        phase[i] = r();
        bright[i] = big ? 1 : 0.35 + r() * 0.65;
        const warm = r();
        const c =
          warm > 0.9
            ? [1, 0.86, 0.7]
            : warm > 0.75
              ? [0.78, 0.72, 1]
              : [0.95, 0.95, 1];
        tint.set(c, i * 3);
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      sg.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
      sg.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
      sg.setAttribute("aBright", new THREE.BufferAttribute(bright, 1));
      sg.setAttribute("aTint", new THREE.BufferAttribute(tint, 3));
      const starU = {
        uTime: { value: 0 },
        uNight: { value: 0 },
        uDpr: { value: dpr },
      };
      const points = new THREE.Points(
        sg,
        new THREE.ShaderMaterial({
          vertexShader: starVert,
          fragmentShader: starFrag,
          uniforms: starU,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      points.frustumCulled = false;
      scene.add(points);

      // ---------------------------------------------------------------- land, drawn over the stars
      const landU = {
        uRes: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uT: { value: 0 },
        uNight: { value: 0 },
        uPar: { value: new THREE.Vector2() },
        uLow: { value: new THREE.Color() },
        uSpan: { value: LAND_SPAN },
        uScale: { value: 1 },
        uLandA: { value: 1 },
      };
      const land = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial({
          vertexShader: landVert,
          fragmentShader: landFrag,
          uniforms: landU,
          transparent: true,
          depthWrite: false,
          depthTest: false,
        }),
      );
      land.frustumCulled = false;
      land.renderOrder = 10;
      scene.add(land);

      // ---------------------------------------------------------------- state
      let w = 1;
      let h = 1;
      // the last time anyone did anything here: when nothing has happened for a while, the sky draws at half rate
      let lastInput = performance.now();
      let t = 0; // time of night, from the scroll
      let tv = 0; // the time on show: follows t, or runs ahead while the moon is held
      let spin = 0;
      const lapse = { on: false, v: 0, back: false };
      const par = { x: 0, y: 0, tx: 0, ty: 0 };
      const tmp = {
        top: new THREE.Color(),
        mid: new THREE.Color(),
        low: new THREE.Color(),
      };

      const resize = () => {
        w = window.innerWidth;
        h = window.innerHeight;
        renderer.setSize(w, h, false);
        landU.uRes.value.set(w * dpr, h * dpr);
        landU.uScale.value = Math.min(1, Math.max(0.55, (w / h) * 0.9));
        skyU.uRes.value.set(w * dpr, h * dpr);
      };
      resize();

      // where each star sits on screen right now, in clip space. The sky turns east to west with the hour (the
      // scroll) and a slow drift, wrapping around, on a gentle arc as if pivoting about the pole above the screen.
      const place = (s: Star, out: { x: number; y: number }) => {
        const shift = (tv * 1.1 + spin) * (0.75 + s.depth * 0.25);
        let x = s.x - shift;
        x = ((((x + 1.6) % 3.2) + 3.2) % 3.2) - 1.6;
        out.x = x + par.x * (0.01 + s.depth * 0.03);
        out.y = s.y - x * x * 0.05 + par.y * (0.01 + s.depth * 0.03);
      };
      const tmpP = { x: 0, y: 0 };
      const writeStars = () => {
        for (let i = 0; i < N; i++) {
          place(stars[i], tmpP);
          pos[i * 3] = tmpP.x;
          pos[i * 3 + 1] = tmpP.y;
        }
        sg.attributes.position.needsUpdate = true;
      };

      const colourAt = (time: number) => {
        let i = 0;
        while (i < KEYS.length - 2 && time > KEYS[i + 1][0]) i++;
        const [t0, a0, b0, c0] = KEYS[i];
        const [t1, a1, b1, c1] = KEYS[i + 1];
        const k = Math.min(1, Math.max(0, (time - t0) / (t1 - t0)));
        skyU.uTop.value.copy(tmp.top.set(a0).lerp(new THREE.Color(a1), k));
        skyU.uMid.value.copy(tmp.mid.set(b0).lerp(new THREE.Color(b1), k));
        skyU.uLow.value.copy(tmp.low.set(c0).lerp(new THREE.Color(c1), k));
        // how deep into the night: stars and the milky way follow this
        const night = Math.min(
          1,
          Math.max(0, Math.min(time / 0.14, (1 - time) / 0.16)),
        );
        skyU.uNight.value = night;
        starU.uNight.value = 0.15 + 0.85 * night;
        // the moon crosses from low east to low west
        const mx = 0.9 - time * 0.8;
        const my = 0.8 + Math.sin(time * Math.PI) * 0.12;
        skyU.uMoon.value.set(mx * w * dpr, my * h * dpr);
        skyU.uMoonA.value = Math.min(1, (1 - time) / 0.12);
      };

      api.current = {
        setTime: (time: number) => {
          t = Math.min(1, Math.max(0, time));
          lastInput = performance.now();
          if (reduce) draw(0);
        },
        setLand: (alpha: number) => {
          landU.uLandA.value = Math.min(1, Math.max(0, alpha));
          if (reduce) draw(0);
        },
      };
      t = Math.min(1, Math.max(0, pending.t));
      tv = t;
      landU.uLandA.value = pending.land;

      let shootAt = 4;
      let shootStart = -1;

      // ---------------------------------------------------------------- constellations
      type Seg = [number, number]; // star indices
      const lines: Seg[] = [];
      // the visitor's constellation stays up there between visits (the stars are seeded, so indices hold)
      const SKY_KEY = "zenith-sky";
      const save = () => {
        try {
          window.localStorage.setItem(
            SKY_KEY,
            JSON.stringify(lines.slice(-MAX_SEGS)),
          );
        } catch {}
      };
      try {
        const saved: unknown = JSON.parse(
          window.localStorage.getItem(SKY_KEY) ?? "[]",
        );
        if (Array.isArray(saved)) {
          for (const p of saved.slice(-MAX_SEGS)) {
            if (!Array.isArray(p) || p.length !== 2) continue;
            const [i, j] = p as number[];
            if (![i, j].every((n) => Number.isInteger(n) && n >= 0 && n < N))
              continue;
            lines.push([i, j]);
            for (const k of [i, j]) {
              bright[k] = 1;
              size[k] = Math.max(size[k], 4);
            }
          }
          if (lines.length) {
            sg.attributes.aBright.needsUpdate = true;
            sg.attributes.aSize.needsUpdate = true;
            window.setTimeout(() => restoreCb.current?.(lines.length), 1600);
          }
        }
      } catch {}
      let last = -1;
      let made = 0;
      const segPx = (i: number, out: { x: number; y: number }) => {
        place(stars[i], out);
        out.x = (out.x * 0.5 + 0.5) * w * dpr;
        out.y = (out.y * 0.5 + 0.5) * h * dpr;
      };
      const writeSegs = () => {
        const a = { x: 0, y: 0 };
        const b = { x: 0, y: 0 };
        const n = Math.min(MAX_SEGS, lines.length);
        for (let k = 0; k < n; k++) {
          const [i, j] = lines[lines.length - n + k];
          segPx(i, a);
          segPx(j, b);
          if (Math.abs(a.x - b.x) > w * dpr * 0.6)
            segs[k].set(-9e3, -9e3, -9e3, -9e3);
          else segs[k].set(a.x, a.y, b.x, b.y);
        }
        skyU.uSegN.value = n;
      };
      const nearest = (cx: number, cy: number) => {
        // pointer in clip space
        const px = (cx / w) * 2 - 1;
        const py = -((cy / h) * 2 - 1);
        let best = -1;
        let bd = 26 * 26;
        for (let i = 0; i < N; i++) {
          if (bright[i] < 0.55) continue;
          place(stars[i], tmpP);
          const dx = ((tmpP.x - px) * w) / 2;
          const dy = ((tmpP.y - py) * h) / 2;
          const d2 = dx * dx + dy * dy;
          if (d2 < bd) {
            bd = d2;
            best = i;
          }
        }
        return best;
      };
      // the moon, in CSS pixels, and whether a point is on it (generously: it's small)
      const moonHit = (x: number, y: number) => {
        if (skyU.uMoonA.value < 0.3) return false;
        const mx = skyU.uMoon.value.x / dpr;
        const my = h - skyU.uMoon.value.y / dpr;
        const r = Math.max(w, h) * 0.0135;
        return Math.hypot(x - mx, y - my) < Math.max(34, r * 2.4);
      };
      let nearMoon = false;
      const endLapse = () => {
        if (!lapse.on) return;
        lapse.on = false;
        lapse.back = true;
        window.removeEventListener("pointerup", endLapse);
        window.removeEventListener("pointercancel", endLapse);
        window.removeEventListener("blur", endLapse);
        window.removeEventListener("contextmenu", endLapse);
        document.removeEventListener("visibilitychange", endLapse);
      };
      const onDown = (e: PointerEvent) => {
        lastInput = performance.now();
        // a shooting star caught in flight is a wish
        if (shootStart >= 0) {
          const k =
            (performance.now() / 1000 - shootStart) / (lapse.on ? 0.5 : 0.9);
          if (k > 0 && k < 1) {
            const v = skyU.uShoot.value;
            const hx = (v.x + (v.z - v.x) * k) / dpr;
            const hy = h - (v.y + (v.w - v.y) * k) / dpr;
            if (Math.hypot(e.clientX - hx, e.clientY - hy) < 90) {
              wishCb.current?.();
              return;
            }
          }
        }
        const el = e.target as HTMLElement | null;
        // only open sky counts: not text, links, buttons or pictures
        if (!el || el.closest(SOLID)) return;
        // hold the moon and the night runs on: stars wheel, meteors fall, the land glides by
        if (
          !reduce &&
          e.button === 0 &&
          !e.ctrlKey &&
          moonHit(e.clientX, e.clientY)
        ) {
          lapse.on = true;
          lapse.back = false;
          lapse.v = tv;
          shootAt = 0;
          // the moon leaves the pointer behind: drop the hint, and let the night rush in
          nearMoon = false;
          window.dispatchEvent(
            new CustomEvent("zenith:moon", { detail: { near: false } }),
          );
          unlock();
          playSample("whoosh", 0.35);
          window.addEventListener("pointerup", endLapse);
          window.addEventListener("pointercancel", endLapse);
          window.addEventListener("blur", endLapse);
          window.addEventListener("contextmenu", endLapse);
          document.addEventListener("visibilitychange", endLapse);
          return;
        }
        const i = nearest(e.clientX, e.clientY);
        if (i < 0) {
          last = -1;
          return;
        }
        if (last >= 0 && last !== i) {
          lines.push([last, i]);
          save();
          made++;
          starCb.current?.(made);
        }
        last = i;
        bright[i] = 1;
        size[i] = Math.max(size[i], 4);
        sg.attributes.aBright.needsUpdate = true;
        sg.attributes.aSize.needsUpdate = true;
      };
      window.addEventListener("pointerdown", onDown);

      // lanterns let go at dawn (in Letters) stay up there as warm stars, visit after visit
      const LANTERN_KEY = "zenith-lanterns";
      const lanterns: number[] = [];
      const light = (i: number) => {
        tint.set([1, 0.84, 0.52], i * 3);
        size[i] = 10.5;
        bright[i] = 1;
      };
      const touched = () => {
        sg.attributes.aTint.needsUpdate = true;
        sg.attributes.aSize.needsUpdate = true;
        sg.attributes.aBright.needsUpdate = true;
      };
      try {
        const saved: unknown = JSON.parse(
          window.localStorage.getItem(LANTERN_KEY) ?? "[]",
        );
        if (Array.isArray(saved))
          for (const i of saved.slice(-12))
            if (
              Number.isInteger(i) &&
              i >= 0 &&
              i < N &&
              !lanterns.includes(i)
            ) {
              lanterns.push(i);
              light(i);
            }
        if (lanterns.length) touched();
      } catch {}
      const onLantern = () => {
        // a star high in the sky that isn't a lantern yet
        let i = -1;
        for (let tries = 0; tries < 60 && i < 0; tries++) {
          const k = Math.floor(Math.random() * N);
          // high in the sky but below the top edge (1.0), with room for the arc and the pointer's tilt
          if (stars[k].y > 0.35 && stars[k].y < 0.88 && !lanterns.includes(k))
            i = k;
        }
        if (i < 0) return;
        lanterns.push(i);
        light(i);
        touched();
        try {
          window.localStorage.setItem(
            LANTERN_KEY,
            JSON.stringify(lanterns.slice(-12)),
          );
        } catch {}
      };
      window.addEventListener("zenith:lantern", onLantern);

      const onMove = (e: PointerEvent) => {
        lastInput = performance.now();
        par.tx = (e.clientX / w) * 2 - 1;
        par.ty = -((e.clientY / h) * 2 - 1);
        if (reduce || e.pointerType !== "mouse") return;
        const over = e.target as HTMLElement | null;
        const near =
          !!over && !over.closest(SOLID) && moonHit(e.clientX, e.clientY);
        if (near !== nearMoon) {
          nearMoon = near;
          window.dispatchEvent(
            new CustomEvent("zenith:moon", { detail: { near } }),
          );
        }
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      // ---------------------------------------------------------------- shooting stars
      const launch = (now: number) => {
        const sx = (0.15 + Math.random() * 0.7) * w * dpr;
        const sy = (0.6 + Math.random() * 0.35) * h * dpr;
        const ang = -0.35 - Math.random() * 0.5;
        const len = (0.25 + Math.random() * 0.2) * w * dpr;
        const dir = Math.random() > 0.5 ? 1 : -1;
        skyU.uShoot.value.set(
          sx,
          sy,
          sx + Math.cos(ang) * len * dir,
          sy + Math.sin(ang) * len,
        );
        shootStart = now;
      };

      // ---------------------------------------------------------------- loop
      let raf = 0;
      let lastT = 0;
      let visible = true;
      const draw = (now: number) => {
        const sec = now / 1000;
        const dt = lastT ? Math.min(0.05, sec - lastT) : 0.016;
        lastT = sec;
        if (!reduce) {
          spin += dt * (lapse.on ? 0.05 : 0.0025);
          par.x += (par.tx - par.x) * 0.04;
          par.y += (par.ty - par.y) * 0.04;
        }
        if (reduce) tv = t;
        else if (lapse.on) {
          lapse.v = Math.min(1, lapse.v + dt * 0.11);
          tv = lapse.v;
          lapseCb.current?.(tv);
        } else {
          // ease back to the scroll's time (and smooth ordinary scrolling the same way)
          tv += (t - tv) * Math.min(1, dt * (lapse.back ? 3 : 6));
          if (Math.abs(t - tv) < 0.0004) {
            tv = t;
            if (lapse.back) {
              lapse.back = false;
              lapseCb.current?.(null);
            }
          } else if (lapse.back) lapseCb.current?.(tv);
        }
        colourAt(tv);
        landU.uT.value = tv;
        landU.uNight.value = skyU.uNight.value;
        landU.uLow.value.copy(skyU.uLow.value);
        landU.uPar.value.set(par.x, par.y);
        landU.uTime.value = reduce ? 0 : sec;
        skyU.uTime.value = reduce ? 0 : sec;
        starU.uTime.value = reduce ? 0 : sec;
        writeStars();
        writeSegs();
        // a shooting star now and then, only at night
        if (!reduce && skyU.uNight.value > 0.6) {
          if (shootStart < 0 && sec > shootAt) launch(sec);
          if (shootStart >= 0) {
            const k = (sec - shootStart) / (lapse.on ? 0.5 : 0.9);
            skyU.uShootT.value = k;
            if (k >= 1) {
              shootStart = -1;
              skyU.uShootT.value = -1;
              // while the moon is held, a meteor shower
              shootAt =
                sec +
                (lapse.on ? 0.1 + Math.random() * 0.3 : 7 + Math.random() * 9);
            }
          }
        } else skyU.uShootT.value = -1;
        renderer.render(scene, camera);
      };
      let lastFrame = 0;
      const loop = (now: number) => {
        raf = visible ? requestAnimationFrame(loop) : 0;
        // idle (no pointer, no scroll, nothing flying, nothing easing): about thirty frames a second is plenty for
        // twinkling stars, and half the work for the GPU and the battery
        const idle =
          now - lastInput > 4000 &&
          !lapse.on &&
          shootStart < 0 &&
          Math.abs(t - tv) < 0.0005;
        if (idle && now - lastFrame < 31) return;
        lastFrame = now;
        draw(now);
      };
      const onVis = () => {
        visible = document.visibilityState === "visible";
        if (visible && !raf && !reduce) raf = requestAnimationFrame(loop);
      };
      document.addEventListener("visibilitychange", onVis);
      const onResize = () => {
        resize();
        if (reduce) draw(0);
      };
      window.addEventListener("resize", onResize);
      canvas.style.opacity = "0";
      if (reduce) draw(0);
      else raf = requestAnimationFrame(loop);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          canvas.style.transition = "opacity 0.9s ease";
          canvas.style.opacity = "1";
        }),
      );

      return () => {
        cancelAnimationFrame(raf);
        document.removeEventListener("visibilitychange", onVis);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("zenith:lantern", onLantern);
        window.removeEventListener("pointerup", endLapse);
        window.removeEventListener("pointercancel", endLapse);
        window.removeEventListener("blur", endLapse);
        window.removeEventListener("contextmenu", endLapse);
        document.removeEventListener("visibilitychange", endLapse);
        sg.dispose();
        (points.material as T.Material).dispose();
        sky.geometry.dispose();
        (sky.material as T.Material).dispose();
        land.geometry.dispose();
        (land.material as T.Material).dispose();
        renderer.dispose();
      };
    }
  }, [api]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
