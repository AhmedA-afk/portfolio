/**
 * A painted scene that draws itself: graphite lines land on the paper in the order a hand would make them, the paint
 * floods in after them like a watercolour wash, and then the picture comes alive (wind in the leaves, clouds drifting,
 * water shimmering, windows and headlights). One full-screen triangle and one fragment shader, raw WebGL2: no three.js
 * for a single plane.
 *
 * Textures per scene (made offline by the drawmap/lifemap tools):
 *   paint  the finished painting
 *   ink    how much graphite sits on each pixel of the sketch (0 = paper)
 *   order  when each pixel of the sketch is drawn (0 first .. 1 last / paper)
 *   life   R foliage · G sky · B water · A lights: what may move, and how
 */

export type SceneSources = {
  paint: string;
  ink: string;
  order: string;
  life: string;
  /** the painting's pixel size, for cover-fitting */
  size: [number, number];
};

export type SceneOptions = {
  /** where the hand starts and the wash spreads from (0..1 in the image) */
  focus: [number, number];
  /** the point of the painting kept in view when the screen crops it (a phone can't show it all); the middle by default */
  frame?: [number, number];
  /** a lamp that flickers (0..1 in the image), if the scene has one */
  lamp?: [number, number];
  /** a road for headlights, near end last, as image fractions */
  road?: [number, number][];
  /** paper colour, linear-ish 0..1 */
  paper: [number, number, number];
  /** colours of the lights that run along the road: coming (head) and going (tail); warm headlights by default */
  lights?: { head: [number, number, number]; tail: [number, number, number] };
  /** a band of the picture (top, bottom as fractions) where fireflies drift, if any */
  fireflies?: [number, number];
  /**
   * Something that travels across the picture, cut out of it: a sprite, its home box (x, y, w, h as fractions of the
   * painting) and the stretch it's visible along (x from, x to): the train on the viaduct.
   */
  traveller?: { src: string; box: [number, number, number, number]; clip: [number, number] };
};

export type SceneState = {
  draw: number; // 0..1: how much of the sketch is on the paper
  wash: number; // 0..2: how far the paint has spread
  alive: number; // 0..1: how much the scene moves
  night: number; // 0..1: dusk to night
  travel?: number; // how far the traveller has gone from home, as a fraction of the painting's width
  flare?: number; // 0..1: the lamp turned up by hand
};

const VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const ROAD_N = 10;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform sampler2D uPaint, uInk, uOrder, uLife;
uniform vec2 uRes, uImg, uFocus, uLamp, uFrame;
uniform vec3 uPaper;
uniform float uTime, uDraw, uWash, uAlive, uNight, uHasLamp, uFlare;
uniform vec2 uRoad[${ROAD_N}];
uniform int uRoadN;
uniform vec2 uFlies;
uniform vec3 uHead, uTail;
uniform sampler2D uTrain;
uniform vec4 uTrainBox;
uniform vec2 uTrainClip;
uniform float uTrainX, uHasTrain;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

// cover-fit the painting into the canvas
vec2 cover(vec2 uv) {
  float ra = uRes.x / uRes.y, ia = uImg.x / uImg.y;
  vec2 s = ra > ia ? vec2(1.0, ia / ra) : vec2(ra / ia, 1.0);
  return (uv - 0.5) * s + clamp(uFrame, s * 0.5, 1.0 - s * 0.5);
}

// a point along the road, s in 0..1 (far to near)
vec2 roadAt(float s) {
  float f = clamp(s, 0.0, 0.9999) * float(uRoadN - 1);
  int i = int(floor(f));
  vec2 a = uRoad[0], b = uRoad[1];
  for (int k = 0; k < ${ROAD_N - 1}; k++) { if (k == i) { a = uRoad[k]; b = uRoad[k + 1]; } }
  return mix(a, b, fract(f));
}

vec3 car(vec2 uv, float s, vec3 tint, float aspect) {
  if (uRoadN < 2) return vec3(0.0);
  vec2 p = roadAt(s), q = roadAt(min(s + 0.02, 1.0));
  vec2 dir = normalize((q - p) * vec2(aspect, 1.0) + 1e-5);
  vec2 side = vec2(-dir.y, dir.x) / vec2(aspect, 1.0);
  float near = mix(0.35, 1.0, s);                 // closer is bigger
  float gap = 0.0042 * near, r = 0.0016 * near;
  vec3 c = vec3(0.0);
  for (int k = -1; k <= 1; k += 2) {
    vec2 d = (uv - (p + side * gap * float(k))) * vec2(aspect, 1.0);
    float l = length(d);
    c += tint * (exp(-l * l / (r * r)) * 1.4 + exp(-l * l / (r * r * 16.0)) * 0.25);
  }
  return c;
}

void main() {
  vec2 uv = cover(vUv);
  uv.y = 1.0 - uv.y;
  float aspect = uImg.x / uImg.y;
  float t = uTime;
  vec4 L = texture(uLife, uv);

  // ---- life: what moves, and how much
  float gust = 0.55 + 0.45 * sin(t * 0.6) * sin(t * 0.17 + 1.3);
  vec2 wind = vec2(sin(t * 2.2 + uv.y * 42.0 + uv.x * 11.0), cos(t * 1.8 + uv.x * 33.0)) * vec2(0.0017, 0.0011) * L.r * gust;
  vec2 cloud = (vec2(fbm(uv * 2.6 + vec2(t * 0.012, 0.0)), fbm(uv * 2.6 + vec2(4.1, t * 0.009))) - 0.5) * 0.007 * L.g;
  vec2 ripple = vec2(0.0, sin(uv.y * 950.0 + t * 2.3 + fbm(uv * 30.0 + t * 0.2) * 5.0) * 0.0008) * L.b;
  vec2 puv = uv + (wind + cloud + ripple) * uAlive;
  vec3 paint = texture(uPaint, puv).rgb;

  // the traveller (the train), drawn back into the painting wherever it has got to
  float trainA = 0.0;
  if (uHasTrain > 0.5) {
    vec2 tl = (uv - (uTrainBox.xy + vec2(uTrainX, 0.0))) / uTrainBox.zw;
    if (tl.x >= 0.0 && tl.x <= 1.0 && tl.y >= 0.0 && tl.y <= 1.0) {
      vec4 tr = texture(uTrain, tl);
      float seen = smoothstep(uTrainClip.x, uTrainClip.x + 0.004, uv.x) * (1.0 - smoothstep(uTrainClip.y - 0.004, uTrainClip.y, uv.x));
      trainA = tr.a * seen;
      paint = mix(paint, tr.rgb, trainA);
    }
  }

  // lights: each window keeps its own slow rhythm (the train's windows count as lights wherever it is)
  float lit = max(L.a, trainA * smoothstep(0.5, 0.78, dot(paint, vec3(0.299, 0.587, 0.114))));
  float cell = hash(floor(uv * vec2(190.0, 130.0)));
  float tw = 0.5 + 0.5 * sin(t * (0.6 + cell * 1.6) + cell * 40.0);
  paint *= 1.0 + L.a * (tw * 0.45 - 0.12) * uAlive;

  // dusk to night: the land cools and darkens, the sky deepens, the lights stay lit
  vec3 nightGrade = paint * vec3(0.42, 0.44, 0.66);
  nightGrade = mix(nightGrade, paint * vec3(1.15, 1.0, 0.85), lit);
  paint = mix(paint, nightGrade, uNight * 0.85);

  // the lamp flickers
  if (uHasLamp > 0.5) {
    float ld = length((uv - uLamp) * vec2(aspect, 1.0));
    float fl = 0.8 + 0.2 * noise(vec2(t * 7.0, 3.0)) + 0.06 * sin(t * 23.0);
    paint += vec3(1.0, 0.7, 0.36) * (exp(-ld * ld * 700.0) * 0.4 + exp(-ld * ld * 60.0) * 0.08 * (0.5 + uNight)) * fl * uAlive * (1.0 + uFlare * 2.5);
    paint += vec3(1.0, 0.78, 0.45) * exp(-ld * ld * 9.0) * 0.22 * uFlare;
  }

  // headlights coming down the hill, tail lights going up it
  float c1 = fract(t / 11.0), c2 = fract(t / 14.0 + 0.45);
  vec3 cars = car(uv, smoothstep(0.0, 1.0, c1), uHead, aspect) * smoothstep(0.0, 0.08, c1) * (1.0 - smoothstep(0.92, 1.0, c1));
  cars += car(uv, 1.0 - c2, uTail, aspect) * 0.8 * smoothstep(0.0, 0.08, c2) * (1.0 - smoothstep(0.85, 1.0, c2));
  paint += cars * uAlive * (0.75 + 0.5 * uNight);

  // fireflies, drifting low over the fields, each blinking on its own time
  if (uFlies.y > 0.0) {
    for (int k = 0; k < 18; k++) {
      float fk = float(k);
      vec2 home = vec2(hash(vec2(fk, 1.3)), mix(uFlies.x, uFlies.y, hash(vec2(fk, 7.1))));
      vec2 drift = vec2(sin(t * 0.21 + fk * 1.7) * 0.03 + sin(t * 0.53 + fk) * 0.01, sin(t * 0.37 + fk * 2.3) * 0.012);
      vec2 d = (uv - (home + drift)) * vec2(aspect, 1.0);
      float blink = smoothstep(0.55, 1.0, sin(t * (0.7 + hash(vec2(fk, 3.0)) * 0.9) + fk * 4.0));
      paint += vec3(0.85, 1.0, 0.45) * (exp(-dot(d, d) / 0.0000035) * 1.2 + exp(-dot(d, d) / 0.00004) * 0.12) * blink * uAlive;
    }
  }

  // ---- the sketch on the paper
  float ink = texture(uInk, uv).r;
  float ord = texture(uOrder, uv).r;
  float grain = noise(vUv * uRes * 0.7) * 0.05 + noise(vUv * uRes * 0.13) * 0.04;
  // graphite builds up grain by grain rather than as a hard front: each pixel of the drawing gets its own moment
  // within its stroke's turn, so dense hatching fills in the way shading does
  float speck = hash(floor(uv * uImg)) - 0.5;
  float drawn = 1.0 - smoothstep(uDraw - 0.06, uDraw, ord + speck * 0.11);
  vec3 paper = uPaper * (0.955 + grain);
  // graphite, not ink: grey with a little sheen, never solid black
  vec3 sketch = paper * (1.0 - pow(ink, 1.15) * 0.8 * drawn);

  // ---- the wash, spreading from the subject with a ragged watercolour edge
  // (offset so nothing is wet before the wash starts, however the noise falls)
  float front = 0.24 + length((uv - uFocus) * vec2(1.35, 1.0)) / 1.15 + (fbm(uv * 4.5) - 0.5) * 0.38 + (fbm(uv * 26.0) - 0.5) * 0.07;
  float wet = smoothstep(uWash, uWash - 0.05, front);
  float rim = smoothstep(0.0, 0.035, uWash - front) * (1.0 - smoothstep(0.035, 0.11, uWash - front));
  // the graphite stays faintly under the paint (except where the traveller started: it has left that spot)
  float home = 0.0;
  if (uHasTrain > 0.5) {
    vec2 hl = (uv - uTrainBox.xy) / uTrainBox.zw;
    home = step(-0.02, hl.x) * step(hl.x, 1.02) * step(-0.1, hl.y) * step(hl.y, 1.1);
  }
  vec3 painted = paint * (1.0 - ink * 0.14 * (1.0 - home));
  painted *= 1.0 - rim * 0.16;                       // pigment pools at the wet edge
  vec3 col = mix(sketch, painted, wet);
  outColor = vec4(col, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
    throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
}

// Decoded into an ImageBitmap before it's handed to WebGL: that decode runs off the main thread, where uploading an
// <img> makes the browser decode it again on the spot (a 500 ms stall for the opening's textures on a mid-range phone).
// Unpremultiplied and colour-managed, exactly as WebGL treats an <img> by default, so nothing changes on screen.
function loadImage(src: string): Promise<TexImageSource> {
  const im = new Image();
  im.decoding = "async";
  im.src = src;
  const loaded = im.decode().then(
    () => im,
    () =>
      new Promise<HTMLImageElement>((res, rej) => {
        if (im.complete && im.naturalWidth) return res(im);
        im.onload = () => res(im);
        im.onerror = rej;
      }),
  );
  if (typeof createImageBitmap !== "function") return loaded;
  return loaded.then((img) =>
    createImageBitmap(img, { premultiplyAlpha: "none", colorSpaceConversion: "default" }).catch(() => img),
  );
}

export type Scene = {
  set: (s: Partial<SceneState>) => void;
  state: SceneState;
  /** render one frame now (paused scenes still redraw when their state changes) */
  frame: () => void;
  start: () => void;
  stop: () => void;
  destroy: () => void;
};

/** Build a scene on a canvas; resolves once every texture is on the GPU. Null when WebGL2 isn't available. */
export async function createScene(
  canvas: HTMLCanvasElement,
  src: SceneSources,
  opt: SceneOptions,
): Promise<Scene | null> {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindVertexArray(gl.createVertexArray());

  const files = [src.paint, src.ink, src.order, src.life];
  const names = ["uPaint", "uInk", "uOrder", "uLife"];
  if (opt.traveller) {
    files.push(opt.traveller.src);
    names.push("uTrain");
  }
  const imgs = await Promise.all(files.map(loadImage));
  imgs.forEach((im, i) => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(prog, names[i]), i);
  });

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = {
    res: u("uRes"),
    time: u("uTime"),
    draw: u("uDraw"),
    wash: u("uWash"),
    alive: u("uAlive"),
    night: u("uNight"),
    trainX: u("uTrainX"),
    flare: u("uFlare"),
  };
  gl.uniform2f(u("uImg"), src.size[0], src.size[1]);
  gl.uniform2f(u("uFocus"), opt.focus[0], opt.focus[1]);
  gl.uniform2f(u("uFrame"), ...(opt.frame ?? ([0.5, 0.5] as [number, number])));
  gl.uniform3f(u("uPaper"), ...opt.paper);
  gl.uniform1f(u("uHasLamp"), opt.lamp ? 1 : 0);
  gl.uniform2f(u("uFlies"), opt.fireflies?.[0] ?? 0, opt.fireflies?.[1] ?? 0);
  gl.uniform3f(u("uHead"), ...(opt.lights?.head ?? [1, 0.93, 0.78]));
  gl.uniform3f(u("uTail"), ...(opt.lights?.tail ?? [1, 0.18, 0.12]));
  gl.uniform1f(u("uHasTrain"), opt.traveller ? 1 : 0);
  if (opt.traveller) {
    gl.uniform4f(u("uTrainBox"), ...opt.traveller.box);
    gl.uniform2f(u("uTrainClip"), ...opt.traveller.clip);
  }
  if (opt.lamp) gl.uniform2f(u("uLamp"), opt.lamp[0], opt.lamp[1]);
  const road = (opt.road ?? []).slice(0, ROAD_N);
  gl.uniform1i(u("uRoadN"), road.length);
  if (road.length) {
    const flat = new Float32Array(ROAD_N * 2);
    road.forEach(([x, y], i) => flat.set([x, y], i * 2));
    gl.uniform2fv(u("uRoad[0]"), flat);
  }

  const state: SceneState = { draw: 0, wash: 0, alive: 0, night: 0 };
  let raf = 0;
  let running = false;
  const t0 = performance.now();

  const resize = () => {
    // a painting needs no more than 1.5x; the lighter version draws it at 1x
    const dpr = Math.min(window.devicePixelRatio || 1, document.documentElement.hasAttribute("data-lite") ? 1 : 1.5);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(U.res, w, h);
  };

  let shown = false;
  let aliveAt = -1;
  const tv = opt.traveller;
  const frame = () => {
    resize();
    // the traveller runs on the scene's clock once the scene has come alive: from its place in the painting it goes
    // on along its stretch, out of sight at the far end, and comes round again from behind the near end
    if (tv && state.travel === undefined) {
      const now = (performance.now() - t0) / 1000;
      if (state.alive > 0 && aliveAt < 0) aliveAt = now;
      const startOff = tv.clip[0] - tv.box[2] - tv.box[0]; // just out of sight at the near end
      const run = tv.clip[1] - tv.clip[0] + tv.box[2] + 0.05; // the stretch, plus a pause out of sight
      const period = 36;
      const travel = aliveAt < 0 ? 0 : startOff + ((((now - aliveAt) / period + -startOff / run) % 1) * run);
      gl.uniform1f(U.trainX, travel);
    }
    gl.uniform1f(U.time, (performance.now() - t0) / 1000);
    gl.uniform1f(U.draw, state.draw);
    gl.uniform1f(U.wash, state.wash);
    gl.uniform1f(U.alive, state.alive);
    gl.uniform1f(U.night, state.night);
    gl.uniform1f(U.flare, state.flare ?? 0);
    if (!tv || state.travel !== undefined) gl.uniform1f(U.trainX, state.travel ?? 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // a WebGL canvas is black until its first frame: it stays hidden (CSS) until there is one
    if (!shown) {
      shown = true;
      canvas.setAttribute("data-ready", "");
    }
  };
  const loop = () => {
    frame();
    raf = requestAnimationFrame(loop);
  };

  return {
    state,
    set: (s) => {
      Object.assign(state, s);
      if (!running) frame();
    },
    frame,
    start: () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(loop);
    },
    stop: () => {
      running = false;
      cancelAnimationFrame(raf);
    },
    destroy: () => {
      running = false;
      cancelAnimationFrame(raf);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
