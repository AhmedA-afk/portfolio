"use client";

import { useEffect, useRef, useState } from "react";
import type * as T from "three";
import { kazuha } from "./zenith-data";
import { playSample } from "@/lib/sound";
import z from "./zenith.module.css";

const inkVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

// The drawing, in the order a pencil would make it: the darkest lines first (the frame, the outlines), then the
// shading, roughly top to bottom, with a little noise so it never looks mechanical. Just behind the drawing edge the
// graphite is "fresh" and glows warm for a moment.
const inkFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uInk;
uniform float uP;
uniform float uTime;
uniform float uGust;
uniform vec3 uCol;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}
void main() {
  // the wind: the upper part of the drawing (hair, scarf, mask) sways a little, more in a gust
  vec2 uv = vUv;
  uv.x += (noise(vec2(vUv.y * 5.0, uTime * 0.7)) - 0.5) * 0.007 * (0.3 + uGust) * smoothstep(0.35, 1.0, vUv.y);
  float ink = texture2D(uInk, uv).a;
  float order = 1.0 - ink * 0.72 + (1.0 - vUv.y) * 0.2 + noise(vUv * 22.0) * 0.1 - 0.06;
  float front = uP * 1.36;
  float shown = smoothstep(front, front - 0.05, order);
  float fresh = smoothstep(front - 0.12, front - 0.01, order) * shown;
  vec3 col = mix(uCol, vec3(1.0, 0.8, 0.58), fresh * 0.85);
  float breathe = 0.94 + 0.06 * sin(uTime * 0.8 + vUv.y * 4.0);
  float a = ink * shown * breathe * (0.9 + 0.1 * noise(vUv * 420.0));
  gl_FragColor = vec4(col * (1.0 + fresh * 0.7), a);
}
`;

/** A maple leaf, drawn once into a small texture. */
function leafTexture(THREE: typeof import("three")) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.translate(64, 70);
  const pts: [number, number][] = [];
  // five lobes, each a sharp point with a notch between
  const lobes = [
    [-90, 58],
    [-38, 50],
    [-142, 50],
    [12, 36],
    [-192, 36],
  ];
  const ang = (d: number) => (d * Math.PI) / 180;
  const order = [4, 2, 0, 1, 3];
  for (const k of order) {
    const [a, r] = lobes[k];
    pts.push([
      Math.cos(ang(a - 14)) * r * 0.55,
      Math.sin(ang(a - 14)) * r * 0.55,
    ]);
    pts.push([Math.cos(ang(a)) * r, Math.sin(ang(a)) * r]);
    pts.push([
      Math.cos(ang(a + 14)) * r * 0.55,
      Math.sin(ang(a + 14)) * r * 0.55,
    ]);
  }
  const grad = g.createLinearGradient(0, -60, 0, 40);
  grad.addColorStop(0, "#ff7a3d");
  grad.addColorStop(1, "#c4202b");
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, 8);
  pts.forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(90, 10, 14, 0.55)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, 30);
  g.lineTo(0, -48);
  g.moveTo(0, -6);
  g.lineTo(-26, -26);
  g.moveTo(0, -6);
  g.lineTo(26, -26);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

type Leaf = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  flip: number;
  vf: number;
  s: number;
};

/**
 * Kazuha, the centrepiece of the sketches. The section is tall and the picture stays put while you scroll through
 * it, so scrolling is drawing: the pencil sketch arrives line by line in moonlight. Once it's drawn, maple leaves
 * drift past on a breeze; moving the pointer stirs them, and a click sends a gust.
 */
export function Kazuha() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pct, setPct] = useState(0);
  // the drawing without its motion: the photographed fallback, or reduced motion. No leaves either way.
  const [still, setStill] = useState(false);

  useEffect(() => {
    // three.js loads after the page is up (see the night sky)
    let dead = false;
    let stop: (() => void) | undefined;
    import("three")
      .then((THREE) => {
        if (!dead) stop = mount(THREE);
      })
      .catch(() => {
        // three.js didn't arrive: show the photographed drawing, as when WebGL is missing
        section.current?.setAttribute("data-fallback", "");
        if (!dead) setStill(true);
      });
    return () => {
      dead = true;
      stop?.();
    };

    function mount(THREE: typeof import("three")): (() => void) | undefined {
      const cv = canvas.current;
      const sec = section.current;
      if (!cv || !sec) return;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reduce) setStill(true);
      let renderer: T.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: cv,
          antialias: true,
          alpha: true,
          premultipliedAlpha: false,
        });
      } catch {
        sec.setAttribute("data-fallback", "");
        setStill(true);
        return;
      }
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
      camera.position.set(0, 0, 10);

      const aspect = kazuha.w / kazuha.h;
      const planeH = 2 * Math.tan((28 * Math.PI) / 360) * 10 * 0.9;
      const planeW = planeH * aspect;

      const tex = new THREE.TextureLoader().load(
        `/zenith/sketches/kazuha-ink.webp`,
        () => sec.setAttribute("data-ready", ""),
      );
      tex.colorSpace = THREE.NoColorSpace;
      tex.anisotropy = 4;
      const inkU = {
        uInk: { value: tex },
        uP: { value: reduce ? 1 : 0 },
        uTime: { value: 0 },
        uGust: { value: 0 },
        uCol: { value: new THREE.Color("#ece6ff") },
      };
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(planeW, planeH),
        new THREE.ShaderMaterial({
          vertexShader: inkVert,
          fragmentShader: inkFrag,
          uniforms: inkU,
          transparent: true,
          depthWrite: false,
        }),
      );
      scene.add(plane);

      // the leaves
      const COUNT = reduce ? 0 : 44;
      const leafMat = new THREE.MeshBasicMaterial({
        map: leafTexture(THREE),
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const leaves = new THREE.InstancedMesh(
        new THREE.PlaneGeometry(1, 1),
        leafMat,
        Math.max(1, COUNT),
      );
      leaves.count = COUNT;
      leaves.frustumCulled = false;
      scene.add(leaves);
      const W = planeW * 1.5;
      const H = planeH * 0.62;
      const spawn = (l: Partial<Leaf>, anywhere: boolean): Leaf => ({
        x: anywhere ? (Math.random() - 0.5) * W * 2 : W + Math.random() * 1.5,
        y: anywhere
          ? (Math.random() - 0.5) * H * 2
          : H * (0.2 + Math.random() * 0.9),
        z: (Math.random() - 0.5) * 3,
        vx: -0.5 - Math.random() * 0.6,
        vy: -0.15 - Math.random() * 0.25,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 2,
        flip: Math.random() * 6.28,
        vf: 1.5 + Math.random() * 2.5,
        s: 0.16 + Math.random() * 0.18,
        ...l,
      });
      const ls: Leaf[] = Array.from({ length: COUNT }, () => spawn({}, true));
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const e = new THREE.Euler();
      const v = new THREE.Vector3();
      const sc = new THREE.Vector3();

      // the pointer, in world units on the picture's plane
      const ptr = { x: 99, y: 99, vx: 0, vy: 0, has: false };
      const toWorld = (cx: number, cy: number) => {
        const r = cv.getBoundingClientRect();
        const nx = ((cx - r.left) / r.width) * 2 - 1;
        const ny = -(((cy - r.top) / r.height) * 2 - 1);
        const hh = Math.tan((28 * Math.PI) / 360) * 10;
        return { x: nx * hh * camera.aspect, y: ny * hh };
      };
      const onMove = (ev: PointerEvent) => {
        const p = toWorld(ev.clientX, ev.clientY);
        if (ptr.has) {
          ptr.vx = ptr.vx * 0.6 + (p.x - ptr.x) * 0.4 * 60;
          ptr.vy = ptr.vy * 0.6 + (p.y - ptr.y) * 0.4 * 60;
        }
        ptr.x = p.x;
        ptr.y = p.y;
        ptr.has = true;
      };
      let gust = 0;
      // a click or a tap sends a gust (a swipe through the section isn't one), once there are leaves to blow
      const onDown = (ev: MouseEvent) => {
        if (!sec.contains(ev.target as Node) || inkU.uP.value < 0.72) return;
        gust = 1;
        playSample("leaves", 0.5);
      };
      sec.addEventListener("pointermove", onMove);
      window.addEventListener("click", onDown);

      const size = () => {
        const w = cv.clientWidth;
        const h = cv.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      size();
      const ro = new ResizeObserver(size);
      ro.observe(cv);

      let raf = 0;
      let last = 0;
      let shown = -1;
      let visible = false;
      const tilt = { x: 0, y: 0 };
      const frame = (now: number) => {
        const t = now / 1000;
        const dt = last ? Math.min(0.05, t - last) : 0.016;
        last = t;
        // scrolling through the section is drawing
        const r = sec.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = reduce
          ? 1
          : Math.min(
              1,
              Math.max(
                0,
                (-r.top + vh * 0.15) / Math.max(1, r.height - vh * 1.1),
              ),
            );
        inkU.uP.value += (p - inkU.uP.value) * 0.12;
        inkU.uTime.value = t;
        const pc = Math.round(inkU.uP.value * 100);
        if (pc !== shown) {
          shown = pc;
          setPct(pc);
        }
        // the paper leans a little toward the pointer
        if (ptr.has) {
          tilt.x += (ptr.y * 0.03 - tilt.x) * 0.05;
          tilt.y += (ptr.x * 0.03 - tilt.y) * 0.05;
        }
        plane.rotation.set(-tilt.x, tilt.y, 0);

        // the leaves come with the finished drawing
        const leafA = Math.min(1, Math.max(0, (inkU.uP.value - 0.72) / 0.2));
        leafMat.opacity = leafA;
        gust *= 0.96;
        gust = Math.max(
          gust,
          Math.min(0.5, Math.hypot(ptr.vx, ptr.vy) * 0.015),
        );
        inkU.uGust.value = reduce ? 0 : gust;
        for (let i = 0; i < COUNT; i++) {
          const l = ls[i];
          const dx = l.x - ptr.x;
          const dy = l.y - ptr.y;
          const near = Math.exp(-(dx * dx + dy * dy) / 1.2);
          l.vx +=
            ptr.vx * near * 0.02 - 0.0 + (-0.7 - l.vx) * 0.02 + gust * -0.06;
          l.vy +=
            ptr.vy * near * 0.02 +
            (-0.3 - l.vy) * 0.02 +
            Math.sin(t * 0.9 + i) * 0.004;
          l.x += l.vx * dt;
          l.y += l.vy * dt;
          l.rot += l.vr * dt * (1 + gust * 3);
          l.flip += l.vf * dt;
          if (l.x < -W - 1 || l.y < -H - 1) ls[i] = spawn({}, false);
          e.set(Math.sin(l.flip) * 0.9, Math.cos(l.flip * 0.7) * 0.6, l.rot);
          q.setFromEuler(e);
          sc.set(l.s, l.s, l.s);
          m.compose(v.set(l.x, l.y, l.z), q, sc);
          leaves.setMatrixAt(i, m);
        }
        ptr.vx *= 0.9;
        ptr.vy *= 0.9;
        leaves.instanceMatrix.needsUpdate = true;
        renderer.render(scene, camera);
        raf = visible ? requestAnimationFrame(frame) : 0;
      };
      const io = new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      });
      io.observe(sec);

      return () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        sec.removeEventListener("pointermove", onMove);
        window.removeEventListener("click", onDown);
        tex.dispose();
        leafMat.map?.dispose();
        leafMat.dispose();
        leaves.dispose();
        plane.geometry.dispose();
        (plane.material as T.Material).dispose();
        renderer.dispose();
      };
    }
  }, []);

  const done = pct >= 98;
  return (
    <section
      ref={section}
      id="sketches"
      className={z.kazuha}
      aria-labelledby="kazuha-title"
      data-hour="21:00"
    >
      <div className={z.kazuhaPin}>
        {/* without WebGL the stage shows the photographed drawing instead (CSS, under data-fallback) */}
        <div
          className={z.kazuhaStage}
          role="img"
          aria-label="Ahmed's pencil drawing of Kaedehara Kazuha from Genshin Impact, raising a fox mask, in a kimono printed with maple leaves, a sword at his side."
        >
          <canvas
            ref={canvas}
            className={z.kazuhaCanvas}
            data-own=""
            aria-hidden="true"
          />
        </div>
        <div className={z.kazuhaText}>
          <p className={z.hour}>
            <span>21:00</span> Sketches
          </p>
          <h2 id="kazuha-title" className={z.chapterTitle}>
            The pencil{" "}
            <br />
            comes out
          </h2>
          <p className={z.lede}>
            Pencil, paper and a lot of anime. This one is his favourite:{" "}
            <em>{kazuha.title}</em>, from Genshin Impact.
          </p>
          <p className={z.kazuhaNote}>{kazuha.note}</p>
          <p className={z.drawn} aria-hidden="true">
            <span
              className={z.drawnBar}
              style={{ "--p": still ? 1 : pct / 100 } as React.CSSProperties}
            />
            <span>
              {still
                ? "Drawn, in graphite."
                : done
                  ? "Drawn. Move to stir the leaves, click for a gust."
                  : `${pct < 30 ? "The frame and the first lines" : pct < 62 ? "Outlines: the mask, the hair, the hands" : "Shading: the kimono and its maple leaves"} · ${pct}%`}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
