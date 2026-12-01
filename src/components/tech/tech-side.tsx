"use client";

import { CountUp } from "@/components/count-up";
import { LocalTime } from "@/components/local-time";
import { Decode } from "@/components/decode";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, memo, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Glitch } from "@/components/glitch";
import { SheetFrame } from "./sheet-frame";
import { DetailSheet } from "./detail-sheet";
import { Flagship } from "./flagship";
import { Work } from "./work";
import { Logo } from "@/components/logo";
import { NameSlice } from "./name-slice";
import { isLite } from "@/components/perf-tier";
import { SoundToggle } from "@/components/sound-toggle";
import { enter as enterSound, glitch, tick, unlock } from "@/lib/sound";
import { useSettledPrefetch } from "@/lib/use-settled-prefetch";
import { Connect } from "./connect";
import { Expertise } from "./expertise";
import { journeyIntro, stops } from "./journey-data";
import { Writing } from "./writing";
import { CommandPalette } from "./command-palette";
import t from "./tech.module.css";

const WorkM = memo(Work);
const FlagshipM = memo(Flagship);
const ExpertiseM = memo(Expertise);
const WritingM = memo(Writing);
const ConnectM = memo(Connect);

const noop = () => () => {};

const NAV = [
  { id: "journey", label: "Journey" },
  { id: "work", label: "Work" },
  { id: "flagship", label: "Flagship" },
  { id: "expertise", label: "Expertise" },
  { id: "writing", label: "Writing" },
  { id: "connect", label: "Connect" },
];

const STAR =
  "M20 2 L22.4 17.6 L38 20 L22.4 22.4 L20 38 L17.6 22.4 L2 20 L17.6 17.6 Z";
const TAG_CLASS = {
  Learn: t.tagLearn,
  Build: t.tagBuild,
  Ship: t.tagShip,
  Next: t.tagNext,
};

type Rail = {
  w: number;
  h: number;
  learn: string;
  build: string;
  future: string;
};

/** Node centres, relative to the moving track. Both are translated together, so transforms cancel out. */
function nodePoints(inner: HTMLElement) {
  const box = inner.getBoundingClientRect();
  return Array.from(inner.querySelectorAll<HTMLElement>("[data-node]")).map(
    (n) => {
      const r = n.getBoundingClientRect();
      return {
        id: n.dataset.node!,
        x: r.left + r.width / 2 - box.left,
        y: r.top + r.height / 2 - box.top,
      };
    },
  );
}

/** The rail: one straight line through every stop, so the stops (not the line) carry the story. */
function drawRail(inner: HTMLElement, band: HTMLElement): Rail | null {
  const pts = nodePoints(inner);
  if (pts.length < 2) return null;
  const y = pts[0].y;
  const last = pts[pts.length - 2].x;
  const w = inner.scrollWidth;
  return {
    w,
    h: band.offsetHeight,
    learn: `M0 ${y} H${last}`,
    build: "",
    future: `M${last} ${y} H${w}`,
  };
}

/**
 * A stop's dates as calendar blocks: "Aug 2024 — May 2025" becomes Aug / 2024 → May / 2025. A month without a year
 * takes the year after it ("May — Jul 2024"), and "now" is its own block.
 */
function dateParts(when: string) {
  const raw = when.split(" — ").map((p) => p.trim());
  const parts = raw.map((p) => {
    if (/^now$/i.test(p)) return { m: "", y: "Now", now: true };
    const w = p.split(" ");
    const last = w[w.length - 1];
    return /^\d{4}$/.test(last) ? { m: w.slice(0, -1).join(" "), y: last, now: false } : { m: p, y: "", now: false };
  });
  parts.forEach((p, k) => {
    if (!p.y) p.y = parts.slice(k + 1).find((q) => /^\d{4}$/.test(q.y))?.y ?? "";
  });
  return parts;
}

/** The technical side: one long scroll, section by section. Lenis smooths it; GSAP pins the journey. */
export function TechSide() {
  const root = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const lampRef = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [rail, setRail] = useState<Rail | null>(null);
  const [cut, setCut] = useState<"in" | "out">("in");
  const [section, setSection] = useState("journey");
  const [detail, setDetail] = useState<number | null>(null);
  const dest = useRef("/");
  const router = useRouter();

  // the page is paper-coloured all the way to the overscroll
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.backgroundColor;
    html.style.backgroundColor = "#efecf7";
    document.body.style.backgroundColor = "#efecf7";
    router.prefetch("/");
    return () => {
      html.style.backgroundColor = prev;
      document.body.style.backgroundColor = "";
    };
  }, [router]);

  // Zenith is fetched once this page has settled, or as soon as its switch is hovered or focused
  useSettledPrefetch("/zenith");

  // sound unlocks on the first gesture; the header gets a solid edge once the page moves
  useEffect(() => {
    const go = () => unlock();
    // the header gets a solid edge once the page moves, and a hairline that fills with the scroll.
    // Written to the header alone, once a frame, and only when they change: a custom property set on the page's root
    // restyles every element under it, and reading the page height on each scroll event forces a layout.
    const top = topRef.current;
    let max = 1;
    const measure = () => {
      max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    measure();
    let scrolled = "";
    let progress = "";
    let sraf = 0;
    const paint = () => {
      sraf = 0;
      const y = window.scrollY;
      const s = String(y > 8);
      if (s !== scrolled) top?.setAttribute("data-scrolled", (scrolled = s));
      const p = Math.min(1, y / max).toFixed(3);
      if (p !== progress) top?.style.setProperty("--progress", (progress = p));
    };
    const onScroll = () => {
      if (!sraf) sraf = requestAnimationFrame(paint);
    };
    // the hero leans with the pointer (only while it's on screen), and the lamp over the drafting table follows it:
    // both by transform alone, so neither restyles nor repaints the page
    const hero = heroRef.current;
    const lamp = lampRef.current;
    let heroIn = true;
    const hio = new IntersectionObserver(([e]) => (heroIn = e.isIntersecting));
    if (hero) hio.observe(hero);
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (heroIn && hero) {
          hero.style.setProperty("--px", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
          hero.style.setProperty("--py", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
        }
        if (lamp && e.pointerType === "mouse") {
          lamp.style.setProperty("--mx", `${e.clientX}px`);
          lamp.style.setProperty("--my", `${e.clientY}px`);
          lamp.setAttribute("data-on", "");
        }
      });
    };
    window.addEventListener("pointerdown", go);
    window.addEventListener("click", go);
    window.addEventListener("touchend", go);
    window.addEventListener("keydown", go);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("click", go);
      window.removeEventListener("touchend", go);
      window.removeEventListener("keydown", go);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(sraf);
      ro.disconnect();
      hio.disconnect();
    };
  }, []);

  // things rise into place the first time they scroll into view; the nav follows the section in view
  useEffect(() => {
    document.documentElement.setAttribute("data-js", "");
    const els = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-shown", "true");
          reveal.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    els.forEach((el) => reveal.observe(el));

    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting)
            setSection((e.target as HTMLElement).dataset.spy ?? e.target.id);
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    NAV.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) spy.observe(el);
    });
    // the pinned timeline is part of the journey too (it has no id of its own)
    document
      .querySelectorAll<HTMLElement>("[data-spy]")
      .forEach((el) => spy.observe(el));
    return () => {
      reveal.disconnect();
      spy.disconnect();
    };
  }, []);

  // a soft tick each time a new stop reaches the playhead
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    tick(1.2);
  }, [active]);

  // the rail is drawn from where the nodes actually are
  useEffect(() => {
    const el = inner.current;
    const b = band.current;
    if (!el || !b) return;
    const update = () => setRail(drawRail(el, b));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    document.fonts?.ready.then(update);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let lenis: Lenis | null = null;
    const raf = (time: number) => lenis?.raf(time * 1000);
    // smooth scrolling, except on the lighter version, which scrolls natively (off the main thread)
    if (!reduce && !isLite()) {
      lenis = new Lenis({ lerp: 0.1, anchors: true, autoRaf: false });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }
    const goNative = () => {
      gsap.ticker.remove(raf);
      lenis?.destroy();
      lenis = null;
    };
    window.addEventListener("perf:lite", goNative);

    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
      () => {
        const el = inner.current!;
        let xs: number[] = [];
        let last = -1;
        let liveRail: SVGElement | null = null;
        // how far the track travels: from the first stop to the last, each passing the playhead
        const distance = () => {
          xs = nodePoints(el).map((p) => p.x);
          return xs[xs.length - 1] - xs[0];
        };

        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
          // follow the track where it actually is (scrub lags the scrollbar on purpose)
          onUpdate: () => {
            if (!xs.length) return;
            const head = xs[0] - (gsap.getProperty(el, "x") as number);
            // on the drawn rail itself, not the whole track, so only it restyles
            if (!liveRail?.isConnected) liveRail = el.querySelector<SVGElement>("[data-drawn]");
            liveRail?.style.setProperty("--drawn", `${head.toFixed(1)}px`);
            let i = 0;
            for (let k = 0; k < xs.length; k++) if (xs[k] <= head + 2) i = k;
            if (i !== last) {
              last = i;
              setActive(i);
            }
          },
        });

        // keyboard focus inside the track scrolls the page until that stop reaches the playhead
        const onFocus = (e: FocusEvent) => {
          const st = tween.scrollTrigger;
          // only keyboard focus: a click's focus would move the card out from under the pointer before the click lands
          if (!(e.target as HTMLElement).matches(":focus-visible")) return;
          const li = (e.target as HTMLElement).closest("li");
          if (!st || !li || !xs.length) return;
          const i = Array.from(li.parentElement?.children ?? []).indexOf(li);
          if (i < 0) return;
          const p = (xs[i] - xs[0]) / (xs[xs.length - 1] - xs[0] || 1);
          const target = st.start + (st.end - st.start) * p;
          // after the browser's own focus scroll, which can also nudge the clipped track sideways
          requestAnimationFrame(() => {
            if (pin.current) pin.current.scrollLeft = 0;
            if (el.parentElement) el.parentElement.scrollLeft = 0;
            if (lenis) lenis.scrollTo(target, { immediate: true });
            else window.scrollTo(0, target);
          });
        };
        el.addEventListener("focusin", onFocus);

        return () => {
          el.removeEventListener("focusin", onFocus);
          el.style.removeProperty("--drawn");
          setActive(0);
        };
      },
    );

    // the sections below set up their own triggers first; put everything back in page order
    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    // a shared link to a sheet (/ahmed#flagship): the browser jumped before the pinned journey made room for its
    // scroll, which pushed everything below it down, so jump again now (and once more when the fonts settle, but
    // only in the first moments, never under someone who has started scrolling)
    const t0 = performance.now();
    const jump = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      if (lenis) {
        // Lenis caches the page's scroll limit; the pin has made the page longer since
        lenis.resize();
        lenis.scrollTo(target, { immediate: true, force: true });
      } else target.scrollIntoView();
    };
    // every time the layout settles in those first moments (fonts, images, the pin measuring itself), jump again
    const onRefresh = () => {
      if (window.location.hash && performance.now() - t0 < 3000) jump();
    };
    ScrollTrigger.addEventListener("refresh", onRefresh);
    if (window.location.hash) requestAnimationFrame(jump);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      window.removeEventListener("perf:lite", goNative);
      mm.revert();
      gsap.ticker.remove(raf);
      lenis?.destroy();
    };
  }, []);

  // leaving goes through the same glitch cut as arriving
  const go = (href: string) => {
    if (cut === "out") return;
    dest.current = href;
    unlock();
    enterSound();
    setCut("out");
  };
  const leave = (href: string) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
      return;
    e.preventDefault();
    go(href);
  };
  // the sections below the journey don't depend on its state: memoised, with a callback that never changes, they
  // aren't re-rendered each time the journey's playhead or the nav moves on
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  });
  const [leaveStable] = useState(() => (href: string) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    goRef.current(href);
  });
  const [palette, setPalette] = useState(false);
  const mac = useSyncExternalStore(
    noop,
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => true,
  );
  const covered = () => router.push(dest.current);

  const now = stops[active];

  return (
    <div ref={root} className={t.root}>
      <Glitch
        key={cut}
        mode={cut}
        onCovered={covered}
        seed={cut === "out" ? 31 : 23}
      />

      <a className={t.skip} href="#journey">
        Skip to content
      </a>
      {/* the violet grid under the pointer, like a lamp moving over the drafting table */}
      <div ref={lampRef} className={t.lamp} aria-hidden="true" />
      <header ref={topRef} className={t.top}>
        <Link
          href="/"
          className={t.mark}
          onClick={leave("/")}
          aria-label="Ahmed, technical side. Back to the two sides"
        >
          <span className={t.markName}>
            <span className={t.srOnly}>Ahmed</span>
            <NameSlice className={t.markSlice} mode="hover" />
          </span>
          <span className={t.markSide}>
            &gt; technical
            <i className={t.caret} aria-hidden="true" />
          </span>
          {/* the name is the way home: said so, with the two halves it goes back to */}
          <span className={t.markHome}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <rect x="1.5" y="1.5" width="17" height="17" rx="1.5" />
              <path d="M10 1.5 V18.5" />
              <path d="M1.5 1.5 H10 V18.5 H1.5 Z" className={t.markHomeHalf} />
            </svg>
            <span className={t.markHomeText}>Both sides</span>
          </span>
        </Link>
        <nav className={t.nav} aria-label="Sections">
          <ol>
            {NAV.map((n, i) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  className={t.navLink}
                  aria-current={section === n.id ? "true" : undefined}
                  onPointerEnter={() => tick(1.05)}
                >
                  <span className={t.navNum}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {n.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className={t.topRight}>
          <button
            type="button"
            className={t.cmdChip}
            onClick={() => setPalette(true)}
            aria-label="Open the command palette"
            title={`Command palette (${mac ? "⌘" : "Ctrl "}K)`}
          >
            <kbd>{mac ? "⌘" : "Ctrl"}</kbd>
            <kbd>K</kbd>
          </button>
          <SoundToggle />
          <a
            className={t.topLink}
            href="/resume.pdf"
            target="_blank"
            rel="noreferrer"
          >
            Résumé
          </a>
          <Link
            href="/zenith"
            className={t.switch}
            prefetch={false}
            onClick={leave("/zenith")}
            onPointerEnter={() => {
              tick(0.8);
              router.prefetch("/zenith");
            }}
            onFocus={() => router.prefetch("/zenith")}
          >
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <path d={STAR} />
            </svg>
            Zenith
          </Link>
        </div>
      </header>

      <CommandPalette open={palette} setOpen={setPalette} onLeave={go} />

      <SheetFrame
        sheet={Math.max(1, NAV.findIndex((n) => n.id === section) + 1)}
        title={NAV.find((n) => n.id === section)?.label ?? "Journey"}
      />

      {/* phones: the section nav as a sheet selector at the bottom */}
      <label className={t.jump}>
        <span className="sr-only">Jump to a section</span>
        <select
          value={section}
          onChange={(e) =>
            document
              .querySelector<HTMLAnchorElement>(
                `nav a[href="#${e.target.value}"]`,
              )
              ?.click()
          }
        >
          {NAV.map((n, i) => (
            <option key={n.id} value={n.id}>
              {String(i + 1).padStart(2, "0")} {n.label}
            </option>
          ))}
        </select>
      </label>

      <main>
        {/* ------------------------------------------------ Journey: who */}
        <section
          ref={heroRef}
          id="journey"
          className={t.hero}
          aria-labelledby="journey-title"
        >
          {/* the "AI" of the headline, drawn huge in outline behind it */}
          <span className={t.ghost} data-plot="" aria-hidden="true">
            AI
            <svg className={t.ghostPlot}>
              <text x="0" y="0.69em">
                <tspan style={{ "--i": 0 } as React.CSSProperties}>A</tspan>
                <tspan style={{ "--i": 1 } as React.CSSProperties}>I</tspan>
              </text>
            </svg>
          </span>
          <p className={t.label}>
            <span>01</span> <Decode text={journeyIntro.label} />
          </p>
          <p className={t.coords}>
            <Decode text="23.02°N 72.57°E · Ahmedabad" ms={900} /> ·{" "}
            <LocalTime />
          </p>

          <h1 id="journey-title" className={t.lines}>
            {journeyIntro.lines.map((l, i) => (
              <span
                key={l}
                className={t.lineMask}
                onPointerEnter={(e) =>
                  e.pointerType === "mouse" && glitch(0.12)
                }
              >
                {/* collapses at the line start; keeps the words apart for anything reading the HTML without CSS */}
                {i > 0 ? " " : null}
                <span
                  className={t.line}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  {l}
                </span>
              </span>
            ))}
          </h1>

          <div className={t.heroChip}>
            <div className={t.chip}>
              <Image
                src="/media/sides/ahmed.png"
                alt="Illustration of Ahmed in a violet-lit studio, chin on hand, with a small robot drone and a holographic brain behind him"
                width={660}
                height={950}
                sizes="(max-width: 900px) 70vw, 30vw"
                priority
              />
            </div>
          </div>

          <div className={t.heroFoot}>
            <div className={t.heroIntro}>
              <p className={t.about}>{journeyIntro.about}</p>
              <p className={t.status}>
                {journeyIntro.status}
              </p>
            </div>
          </div>

          <p className={t.cue} aria-hidden="true">
            Scroll
            <span />
          </p>
        </section>

        {/* ------------------------------------------------ Journey: the timeline */}
        <section
          className={t.journey}
          aria-labelledby="timeline-title"
          data-spy="journey"
        >
          <div ref={pin} className={t.pin}>
            <div className={t.journeyHead}>
              <div className={t.headLeft}>
                <h2 id="timeline-title" className={t.headLabel}>
                  Journey <span>2019 — now</span>
                </h2>
                <Odometer value={String(now.year)} />
              </div>
              <div className={t.headRight} aria-hidden="true">
                <p className={t.count}>
                  <b>{String(active + 1).padStart(2, "0")}</b> /{" "}
                  {String(stops.length).padStart(2, "0")}
                </p>
                <p className={t.whereNow}>{now.where}</p>
                <ul className={t.legend}>
                  <li>
                    <i className={t.keyLearn} /> learn
                  </li>
                  <li>
                    <i className={t.keyBuild} /> build
                  </li>
                  <li>
                    <i className={t.keyShip} /> ship
                  </li>
                </ul>
              </div>
            </div>

            <div className={t.viewport}>
              <div ref={inner} className={t.inner}>
                <div ref={band} className={t.band} aria-hidden="true">
                  {rail && (
                    <>
                      <svg
                        className={t.rail}
                        width={rail.w}
                        height={rail.h}
                        viewBox={`0 0 ${rail.w} ${rail.h}`}
                      >
                        <path className={t.railGhost} d={rail.learn} />
                      </svg>
                      <svg
                        data-drawn=""
                        className={`${t.rail} ${t.live}`}
                        width={rail.w}
                        height={rail.h}
                        viewBox={`0 0 ${rail.w} ${rail.h}`}
                      >
                        <path className={t.learnPath} d={rail.learn} />
                        <path className={t.futurePath} d={rail.future} />
                      </svg>
                    </>
                  )}
                </div>

                <ol className={t.track}>
                  {stops.map((st, i) => (
                    <li
                      key={st.id}
                      className={`${t.stop} ${st.lane === "learn" ? t.onLearn : t.onBuild}`}
                      data-tag={st.tag}
                      data-state={
                        i === active ? "active" : i < active ? "past" : "ahead"
                      }
                    >
                      <span
                        className={t.node}
                        data-node={st.id}
                        aria-hidden="true"
                      />
                      <article className={t.card}>
                        {/* the spaces don't render (flex items, block boundaries); they keep fields apart for crawlers */}
                        <header className={t.cardHead}>
                          <span className={t.when} aria-hidden="true">
                            {dateParts(st.when).map((p, k) => (
                              <Fragment key={k}>
                                {k > 0 && (
                                  <svg className={t.whenArrow} viewBox="0 0 24 10">
                                    <path d="M0 5 H22 M17 1 L22 5 L17 9" />
                                  </svg>
                                )}
                                <span className={t.date} data-now={p.now ? "" : undefined}>
                                  <small>{p.m || "\u00a0"}</small>
                                  <b>{p.y}</b>
                                </span>
                              </Fragment>
                            ))}
                          </span>
                          <span className={t.srOnly}>{st.when}</span>{" "}
                          <span className={t.cardMeta}>
                            <span className={`${t.tag} ${TAG_CLASS[st.tag]}`}>
                              {st.tag}
                            </span>{" "}
                            <span className={t.where}>{st.where}</span>
                          </span>
                        </header>{" "}
                        <h3 className={t.cardTitle}>{st.title}</h3>{" "}
                        <p className={t.org}>{st.org}</p>{" "}
                        {st.logos.length > 0 && (
                          <span className={t.cardLogos}>
                            {st.logos.map((slug) => (
                              <Logo key={slug} slug={slug} />
                            ))}
                          </span>
                        )}
                        <p className={t.cardLine}>{st.line}</p>
                        {st.facts.length > 0 && (
                          <dl className={t.facts}>
                            {st.facts.map(([v, l]) => (
                              <div key={l}>
                                <dt>{l}</dt>
                                <dd>
                                  <CountUp value={v} run={i <= active} />
                                </dd>
                              </div>
                            ))}
                          </dl>
                        )}
                        <button
                          type="button"
                          className={t.detailBtn}
                          onClick={() => setDetail(i)}
                        >
                          <span className={t.detailBubble} aria-hidden="true">
                            +
                          </span>
                          Read more
                          <span className={t.srOnly}> about {st.title}</span>
                        </button>
                        {st.tag === "Next" && (
                          <p className={t.nextLinks}>
                            <a href="#connect">Write to me ↓</a>
                            <a
                              href="/resume.pdf"
                              target="_blank"
                              rel="noreferrer"
                            >
                              Résumé ↗
                            </a>
                          </p>
                        )}
                      </article>
                    </li>
                  ))}
                </ol>
              </div>

              <div className={t.playhead} aria-hidden="true">
                <span>{now.when}</span>
              </div>
            </div>
          </div>
        </section>

        {detail !== null && (
          <DetailSheet
            stop={stops[detail]}
            onClose={() => setDetail(null)}
          />
        )}

        <WorkM />
        <FlagshipM />
        <ExpertiseM />
        <WritingM />
        <ConnectM onLeave={leaveStable} />
      </main>
    </div>
  );
}

/** Digits that roll to the next value, like a mechanical counter. */
function Odometer({ value }: { value: string }) {
  return (
    <span className={t.odo} aria-hidden="true">
      {value.split("").map((d, i) => (
        <span
          key={i}
          className={t.odoCol}
          style={{ "--c": i } as React.CSSProperties}
        >
          <span
            className={t.odoStrip}
            style={{ transform: `translateY(${-Number(d) * 10}%)` }}
          >
            {"0123456789".split("").map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
