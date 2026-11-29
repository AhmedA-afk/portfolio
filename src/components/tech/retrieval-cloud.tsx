"use client";

import { useEffect, useRef } from "react";
import x from "./expertise.module.css";

type P = { x: number; y: number; z: number };

/** Seeded noise, so the cloud has the same shape on every visit. */
function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function gauss(r: () => number) {
  return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
}

const K = 5;
const CYCLE = 3400; // ms per query

/**
 * fig. 1: retrieval, live. A cloud of chunks in an embedding space, turning slowly; every few seconds a query
 * lands and lines run to its five nearest neighbours. Drawn on a 2D canvas with a hand-rolled projection.
 */
export function RetrievalCloud() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // six topics, a few hundred chunks
    const r = rand(42);
    const centres: P[] = Array.from({ length: 6 }, () => ({
      x: (r() * 2 - 1) * 0.72,
      y: (r() * 2 - 1) * 0.5,
      z: (r() * 2 - 1) * 0.72,
    }));
    const pts: P[] = Array.from({ length: 330 }, (_, i) => {
      const c = centres[i % centres.length];
      return {
        x: c.x + gauss(r) * 0.17,
        y: c.y + gauss(r) * 0.14,
        z: c.z + gauss(r) * 0.17,
      };
    });

    let w = 0;
    let h = 0;
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(() => {
      size();
      if (reduce) still();
    });
    ro.observe(cv);

    let yawTarget = 0;
    let yaw = 0;
    const onMove = (e: PointerEvent) => {
      yawTarget = ((e.clientX / window.innerWidth) * 2 - 1) * 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // the current query and its neighbours
    let q: P = { x: 0, y: 0, z: 0 };
    let nn: number[] = [];
    let born = -CYCLE;
    const newQuery = (t: number) => {
      const c = centres[Math.floor(r() * centres.length)];
      q = {
        x: c.x + gauss(r) * 0.3,
        y: c.y + gauss(r) * 0.22,
        z: c.z + gauss(r) * 0.3,
      };
      nn = pts
        .map((p, i) => ({
          i,
          d: (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2,
        }))
        .sort((a, b) => a.d - b.d)
        .slice(0, K)
        .map((o) => o.i);
      born = t;
    };

    const project = (p: P, a: number) => {
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const tilt = 0.42;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const x1 = p.x * ca - p.z * sa;
      const z1 = p.x * sa + p.z * ca;
      const y1 = p.y * ct - z1 * st;
      const z2 = p.y * st + z1 * ct;
      const s = 2.6 / (2.6 + z2);
      const R = Math.min(w, h * 1.5) * 0.5;
      return { sx: w / 2 + x1 * s * R, sy: h / 2 + y1 * s * R, s, z: z2 };
    };

    let raf = 0;
    let last = 0;
    let spin = 0;
    let visible = false;

    const draw = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      if (!reduce) spin += dt * 0.00009;
      yaw += (yawTarget - yaw) * 0.04;
      const a = spin + yaw;
      if (t - born > CYCLE) newQuery(t);
      const age = t - born;

      ctx.clearRect(0, 0, w, h);

      // the chunks
      const lit = new Set(nn);
      for (let i = 0; i < pts.length; i++) {
        const p = project(pts[i], a);
        const depth = Math.max(0, Math.min(1, (1 - p.z) / 2));
        ctx.fillStyle = `rgba(21, 17, 29, ${(0.14 + depth * 0.42).toFixed(3)})`;
        const sz = 1.1 + p.s * 1.3;
        ctx.fillRect(p.sx - sz / 2, p.sy - sz / 2, sz, sz);
      }

      // the query, its lines and its neighbours
      const fadeIn = Math.min(1, age / 420);
      const fadeOut = Math.max(0, Math.min(1, (CYCLE - age) / 380));
      const alpha = fadeIn * fadeOut;
      const qp = project(q, a);
      const grow = Math.max(0, Math.min(1, (age - 380) / 900));
      ctx.lineWidth = 1.4;
      nn.forEach((idx, k) => {
        const p = project(pts[idx], a);
        const g = Math.max(0, Math.min(1, grow * K - k * 0.6));
        ctx.strokeStyle = `rgba(106, 76, 255, ${(0.75 * alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(qp.sx, qp.sy);
        ctx.lineTo(qp.sx + (p.sx - qp.sx) * g, qp.sy + (p.sy - qp.sy) * g);
        ctx.stroke();
        if (g >= 1) {
          ctx.fillStyle = `rgba(106, 76, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(106, 76, 255, ${(0.4 * alpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 7, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      if (lit.size) {
        ctx.fillStyle = `rgba(106, 76, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(qp.sx, qp.sy, 5.5 * (0.6 + 0.4 * fadeIn), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(106, 76, 255, ${(0.35 * alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(qp.sx, qp.sy, 11 + 10 * fadeIn, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(21, 17, 29, ${(0.85 * alpha).toFixed(3)})`;
        ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillText(`QUERY · TOP ${K}`, qp.sx + 14, qp.sy - 12);
      }

      if (visible && !reduce) raf = requestAnimationFrame(draw);
    };

    // one still frame, mid-query, for anyone who asked for less motion
    function still() {
      newQuery(0);
      last = 0;
      draw(1700);
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduce) raf = requestAnimationFrame(draw);
    });
    io.observe(cv);
    if (reduce) still();

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <figure className={x.cloud}>
      <canvas
        ref={canvas}
        role="img"
        aria-label="An animated diagram: points in an embedding space, where each new query is linked to its five nearest neighbours"
      />
      <figcaption>
        <span>fig. 1</span> Retrieval, live: each query lights up its five
        nearest chunks.
      </figcaption>
    </figure>
  );
}
