"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { roman, sides, type SideId } from "./content";
import { HoldButton } from "./hold-button";
import { Preloader } from "./preloader";
import { RetrievalHud } from "./retrieval-hud";
import { Glitch } from "@/components/glitch";
import { SoundToggle } from "@/components/sound-toggle";
import { enter as enterSound, tick, unlock } from "@/lib/sound";
import { useSettledPrefetch } from "@/lib/use-settled-prefetch";
import { warm } from "@/lib/warm";
import s from "./side-select.module.css";

type Level = 1 | 2 | 3;
type Intro = "hold" | "play" | "done";

/** The loader plays on a full page load, not when coming back from a side within the same visit. */
let booted = false;

const STAR =
  "M20 2 L22.4 17.6 L38 20 L22.4 22.4 L20 38 L17.6 22.4 L2 20 L17.6 17.6 Z";

/**
 * The entry screen: two halves, one person.
 * Level 2 (both at 50%) is the resting state. Hovering, focusing or tapping a side opens it to level 3
 * (80%, more detail and a way in) and folds the other to level 1 (20%, name and side only).
 * The glowing half-disc at the bottom is the place to rest the pointer: resting there evens the halves out.
 * One animated value (--seam) drives the split, the divider and its handle, so they never drift apart.
 */
export function SideSelect() {
  const [active, setActive] = useState<SideId | null>(null);
  const [chosen, setChosen] = useState<SideId | null>(null);
  const [intro, setIntro] = useState<Intro>(() => (booted ? "done" : "hold"));
  const [loader, setLoader] = useState(() => !booted);
  // coming back from a side plays the cut in reverse
  const [cut, setCut] = useState<null | "out" | "in">(() =>
    booted ? "in" : null,
  );
  const stage = useRef<HTMLDivElement>(null);
  const intent = useRef<number | undefined>(undefined);
  const router = useRouter();

  useEffect(() => {
    booted = true;
  }, []);

  // A side is fetched the moment the visitor leans toward it (hover, tap, focus, an arrow key), at least a second
  // before a hold can complete, and both are fetched once this page has settled rather than on arrival.
  useEffect(() => {
    const id = chosen ?? active;
    if (!id) return;
    router.prefetch(sides[id].href);
    // and what it shows first, so the side opens on art already in the cache
    warm(sides[id].href);
  }, [chosen, active, router]);
  useSettledPrefetch("/ahmed", "/zenith");

  // Sound can only start after a gesture; the first click or key anywhere unlocks it.
  useEffect(() => {
    const go = () => unlock();
    window.addEventListener("pointerdown", go);
    window.addEventListener("click", go);
    window.addEventListener("touchend", go);
    window.addEventListener("keydown", go);
    return () => {
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("click", go);
      window.removeEventListener("touchend", go);
      window.removeEventListener("keydown", go);
    };
  }, []);

  // a soft tick each time a side opens
  const lastActive = useRef<SideId | null>(null);
  useEffect(() => {
    if (active && active !== lastActive.current)
      tick(active === "ahmed" ? 1 : 0.84);
    lastActive.current = active;
  }, [active]);

  const choose = useCallback((id: SideId) => {
    setChosen(id);
    enterSound();
    setCut("out");
  }, []);

  const covered = useCallback(() => {
    if (chosen) router.push(sides[chosen].href);
  }, [chosen, router]);

  const focusSide = chosen ?? active;
  const level = (id: SideId): Level =>
    !focusSide ? 2 : focusSide === id ? 3 : 1;

  const open = useCallback(
    (id: SideId | null, delay = 0) => {
      if (intro === "hold") return;
      window.clearTimeout(intent.current);
      if (delay) intent.current = window.setTimeout(() => setActive(id), delay);
      else setActive(id);
    },
    [intro],
  );

  // No loader for people who ask for less motion.
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => {
      setLoader(false);
      setIntro("done");
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const reveal = useCallback(() => setIntro("play"), []);
  const finish = useCallback(() => {
    setLoader(false);
    window.setTimeout(() => setIntro("done"), 1200);
  }, []);

  // Pointer parallax, eased, written straight to CSS variables so React never re-renders for it.
  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let raf = 0;
    // written to the few elements that lean with the pointer (marked data-px), not the stage: a variable set on the
    // stage restyles everything under it, every frame
    let leaners: HTMLElement[] = [];
    const tick = () => {
      now.x += (target.x - now.x) * 0.08;
      now.y += (target.y - now.y) * 0.08;
      if (!leaners.length) leaners = Array.from(el.querySelectorAll<HTMLElement>("[data-px]"));
      const x = now.x.toFixed(3);
      const y = now.y.toFixed(3);
      for (const n of leaners) {
        n.style.setProperty("--px", x);
        n.style.setProperty("--py", y);
      }
      raf =
        Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.0005
          ? requestAnimationFrame(tick)
          : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Arrow keys move between the sides; Escape returns to the even split.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (chosen) return;
      if (e.key === "ArrowLeft") open("ahmed");
      if (e.key === "ArrowRight") open("zenith");
      if (e.key === "Escape") open(null);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [chosen, open]);

  return (
    <div
      ref={stage}
      className={s.stage}
      data-focus={focusSide ?? "none"}
      data-cut={cut ?? undefined}
      data-chosen={chosen ? "yes" : "no"}
      data-intro={intro}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse" && !chosen) open(null);
      }}
    >
      <header className={s.top}>
        <span className={s.mark}>Ahmed Raza Ansari</span>
        <span className={s.topRight}>
          <SoundToggle />
          <a
            className={s.topLink}
            href="/resume.pdf"
            target="_blank"
            rel="noreferrer"
          >
            Résumé
          </a>
        </span>
      </header>

      {/* the tag that hangs from the top of the divider and says where you are */}
      <p className={s.tab} aria-live="polite">
        <i className={s.tabBlink} aria-hidden="true" />
        {chosen
          ? `entering ${sides[chosen].side.toLowerCase()}`
          : focusSide
            ? `› ${sides[focusSide].side.toLowerCase()}`
            : (
              <>
                <span className={s.tabWay}>← portfolio &amp; résumé</span>
                <span className={s.tabSep} aria-hidden="true" />
                <span className={s.tabWay}>creative side →</span>
              </>
            )}
      </p>

      {(["ahmed", "zenith"] as SideId[]).map((id) => (
        <Panel
          key={id}
          id={id}
          level={level(id)}
          chosen={chosen === id}
          onHover={(pointerType) => {
            if (chosen || pointerType !== "mouse") return;
            open(id, 70);
          }}
          onActivate={() => !chosen && open(id)}
          onChoose={() => choose(id)}
          onOther={() => !chosen && open(id === "ahmed" ? "zenith" : "ahmed")}
          live={intro !== "hold"}
        />
      ))}

      {/* The divider: a hairline with a crosshair handle, after KPR's before/after split. */}
      <div className={s.seamLine} aria-hidden="true" />
      <div className={s.seam}>
        <span className={s.seamA} aria-hidden="true">A</span>
        {/* the star is the way back to the even split */}
        <button
          type="button"
          className={s.seamBtn}
          aria-label="Show both sides evenly"
          onClick={() => !chosen && open(null)}
          disabled={!!chosen}
        >
          <svg viewBox="0 0 40 40" className={s.seamStar} aria-hidden="true">
            <path d={STAR} />
          </svg>
        </button>
        <span className={s.seamZ} aria-hidden="true">Z</span>
      </div>

      {/* Rest here: the light along the bottom edge. A thin strip there is the resting place; the glow and
          the lit edge are only light, so they blend into the picture and never get in the way. */}
      <button
        type="button"
        className={s.rest}
        aria-label="Show both sides"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse" && !chosen) open(null);
        }}
        onClick={() => open(null)}
        disabled={!!chosen}
      />
      <div className={s.restGlow} aria-hidden="true" />
      <div className={s.restEdge} aria-hidden="true" />

      {loader && <Preloader onReveal={reveal} onDone={finish} />}
      {cut && (
        <Glitch
          key={cut}
          mode={cut}
          onCovered={covered}
          seed={cut === "out" ? 11 : 23}
          palette={cut === "out" && chosen === "zenith" ? "art" : "tech"}
        />
      )}
      <noscript>
        <style>{`[data-loader]{display:none!important}`}</style>
      </noscript>
    </div>
  );
}

function Panel({
  id,
  level,
  chosen,
  onHover,
  onActivate,
  onChoose,
  onOther,
  live,
}: {
  id: SideId;
  level: Level;
  chosen: boolean;
  onHover: (pointerType: string) => void;
  onActivate: () => void;
  onChoose: () => void;
  onOther: () => void;
  live: boolean;
}) {
  const d = sides[id];
  const headingId = `side-${id}`;
  const root = useRef<HTMLElement>(null);
  const overview = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const isTech = id === "ahmed";

  // The slot under the name is as tall as whichever block is showing; measure both so it can animate.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !overview.current || !more.current || !head.current) return;
    const measure = () => {
      el.style.setProperty("--ov-h", `${overview.current!.offsetHeight}px`);
      el.style.setProperty("--more-h", `${more.current!.offsetHeight}px`);
      // on phones the open technical view fits the portrait between the heading and the details
      el.style.setProperty("--head-h", `${head.current!.offsetHeight}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(overview.current);
    ro.observe(more.current);
    ro.observe(head.current);
    return () => ro.disconnect();
  }, []);

  const cta = (
    <HoldButton
      label={d.cta}
      micro="Press and hold to open"
      tone={isTech ? "tech" : "art"}
      disabled={chosen}
      onComplete={onChoose}
    />
  );

  return (
    <section
      ref={root}
      className={`${s.panel} ${s[id]}`}
      data-level={level}
      aria-labelledby={headingId}
      onPointerEnter={(e) => onHover(e.pointerType)}
      onClick={(e) => {
        // touch and pen: the first tap opens the side, the button inside then continues
        if (
          (e.nativeEvent as PointerEvent).pointerType !== "mouse" &&
          level !== 3
        )
          onActivate();
      }}
    >
      {/* The whole half is one control for keyboard and screen readers: focusing it opens the side. */}
      <button
        type="button"
        className={s.hit}
        aria-expanded={level === 3}
        aria-controls={`${headingId}-more`}
        aria-label={`${d.name}, the ${d.side.toLowerCase()} side: look closer`}
        onFocus={onActivate}
        onClick={onActivate}
      />

      {isTech ? (
        // Technical: the portrait in a notched chip cut-out, pinned to the seam so it rides the divider.
        <div className={s.art}>
          <div className={s.chip} data-px="">
            <Image
              src={d.image.src}
              alt={d.image.alt}
              width={d.image.width}
              height={d.image.height}
              sizes="(max-width: 1100px) 40vw, 32vw"
              priority
            />
          </div>
        </div>
      ) : (
        // Creative: the illustration full-bleed; the camera pans across it as the half opens.
        <div className={s.art}>
          <div className={s.artInner} data-px="">
            <Image
              src={d.image.src}
              alt={d.image.alt}
              width={d.image.width}
              height={d.image.height}
              sizes="(max-width: 1100px) 100vw, 80vw"
              priority
            />
          </div>
        </div>
      )}

      {/* small edge marker, after KPR's sparkle on the screen edge */}
      <svg className={s.edgeStar} viewBox="0 0 40 40" aria-hidden="true">
        <path d={STAR} />
      </svg>

      {/* Level 1: the folded strip */}
      <div className={`${s.layer} ${s.l1}`} inert={level !== 1}>
        <span className={s.vName} data-name={d.name} data-px="" aria-hidden="true">
          {d.name}
        </span>
        <span className={s.vSide}>{isTech ? `> ${d.side}_` : d.side}</span>
      </div>

      {/* Levels 2 and 3: one column, top to bottom, so nothing can overlap at any screen height. */}
      <div className={`${s.layer} ${s.l23}`} inert={level === 1}>
        <div className={s.col}>
          <div className={s.head} ref={head}>
            <p className={s.index}>
              {isTech ? `${d.index} · 23.02°N 72.57°E` : d.index}
            </p>
            <span className={s.sideWord}>
              {isTech && (
                <span className={s.chevron} aria-hidden="true">
                  &gt;{" "}
                </span>
              )}
              {d.side}
              {isTech && <span className={s.caret} aria-hidden="true" />}
            </span>
            {isTech && (
              <h2 id={headingId} className={s.name}>
                {d.name}
              </h2>
            )}
            <p className={s.tagline}>{d.tagline}</p>
            {/* at rest, who this side is for: so a visitor knows at a glance which way to go */}
            <p className={s.audience}>
              {d.audience}{" "}
              <span className={s.audienceCta}>
                <span className={s.audienceGo}>{d.go}</span>
                <svg className={s.audienceArrow} viewBox="0 0 24 12" aria-hidden="true">
                  <path d="M0 6 H21 M16 1 L22 6 L16 11" />
                </svg>
              </span>
            </p>
          </div>

          <div className={s.spacer} />

          {!isTech && (
            <h2 id={headingId} className={`${s.name} ${s.zName}`}>
              {d.name}
            </h2>
          )}

          <div className={s.slot}>
            <div className={s.overview} ref={overview}>
              {isTech ? (
                <>
                  <p className={s.srOnly}>{d.overview}</p>
                  <RetrievalHud
                    queries={d.hud!}
                    running={live && level === 2}
                  />
                </>
              ) : (
                <div className={s.paper}>
                  <p className={s.overviewText}>{d.overview}</p>
                  <p className={s.notes}>{d.notes!.join(" · ")}</p>
                </div>
              )}
            </div>

            <div
              className={s.more}
              id={`${headingId}-more`}
              inert={level !== 3}
              ref={more}
            >
              {isTech ? (
                <>
                  <p className={s.why}>
                    <span className={s.comment} aria-hidden="true">
                      {"// "}
                    </span>
                    {d.why}
                  </p>
                  <ul className={s.details}>
                    {d.details.map((x, i) => (
                      <li
                        key={x.title}
                        style={{ "--i": i } as React.CSSProperties}
                      >
                        <h3>
                          <span className={s.hash} aria-hidden="true">
                            #{" "}
                          </span>
                          {x.title}
                        </h3>{" "}
                        <p>{x.body}</p>
                      </li>
                    ))}
                  </ul>
                  {cta}
                </>
              ) : (
                <>
                  {/* if a recruiter lands here, the way to the portfolio is right there */}
                  <button type="button" className={s.crossHint} onClick={onOther}>
                    <svg className={s.crossArrow} viewBox="0 0 24 12" aria-hidden="true">
                      <path d="M24 6 H3 M8 1 L2 6 L8 11" />
                    </svg>
                    <span>
                      Here to hire? <b>My work portfolio is on the technical side</b>
                    </span>
                  </button>
                  <div className={`${s.paper} ${s.paperLarge}`}>
                    <p className={s.why}>{d.why}</p>
                    <p className={s.contentsLabel}>Contents</p>
                    <ol className={s.contents}>
                      {d.details.map((x, i) => (
                        <li
                          key={x.title}
                          style={{ "--i": i } as React.CSSProperties}
                        >
                          {/* the spaces don't render (grid and flex items); they keep the words apart for crawlers */}
                          <span className={s.num}>{roman[i]}.</span>{" "}
                          <span className={s.entry}>
                            <span className={s.entryTitle}>{x.title}</span>{" "}
                            <span className={s.leader} aria-hidden="true" />
                            <span className={s.entryMeta}>{x.meta}</span>
                          </span>{" "}
                          {x.body && <span className={s.entryBody}>{x.body}</span>}
                        </li>
                      ))}
                    </ol>
                  </div>
                  {cta}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
