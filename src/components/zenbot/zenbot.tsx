"use client";

import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  offlineAnswer,
  splitGesture,
  SUGGESTIONS,
  type Gesture,
} from "./brain";
import { playSample, unlock } from "@/lib/sound";
import { findSecret, foundSecrets, SECRETS } from "@/lib/secrets";
import b from "./zenbot.module.css";

type Face =
  | "idle"
  | "happy"
  | "curious"
  | "think"
  | "shock"
  | "sleep"
  | "love"
  | "wink"
  | "dizzy"
  | "sad";
type Msg = { role: "user" | "bot"; text: string };

const KEY_SHOWN = "zenbot";

// emails, web addresses, his project domains and the site's own paths become links in Zenbot's replies
const LINKABLE =
  /([\w.+-]+@[\w-]+\.[\w.]+|https?:\/\/[^\s)]+|\b(?:reticulos|lmversity)\.com\b|\B\/(?:resume\.pdf|ahmed|zenith)\b)/g;

function Linked({ text }: { text: string }) {
  const parts = text.split(LINKABLE);
  return (
    <>
      {parts.map((p, i) => {
        if (i % 2 === 0) return p;
        const clean = p.replace(/[.,;:!?]+$/, "");
        const rest = p.slice(clean.length);
        // a web address first: medium.com/@name is a page, not an email
        const href =
          clean.startsWith("http") || clean.startsWith("/")
            ? clean
            : clean.includes("@")
              ? `mailto:${clean}`
              : `https://${clean}`;
        const external = href.startsWith("http") || href.endsWith(".pdf");
        return (
          <span key={i}>
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              {clean}
            </a>
            {rest}
          </span>
        );
      })}
    </>
  );
}

/** What Zenbot says the first time a chapter comes into view (once per visit). */
const QUIPS: Record<string, [string, Gesture]> = {
  journey: ["Scroll and the years go by sideways. Don't ask me how.", "wave"],
  work: ["The work people actually used. KBCC first: it knew the product better than I do.", "nod"],
  flagship: ["That's the flagship! My cousin Retty lives in there.", "dance"],
  expertise: ["Pick a layer. They come apart. On purpose.", "think"],
  writing: ["He writes too. I mostly beep.", "nod"],
  connect: ["Hold to send. I won't read it. Much.", "wink"],
  drawings: ["He drew all of these. I can't even hold a pencil.", "love"],
  poems: ["Turn the pages slowly. Maybe keep tissues near.", "love"],
  books: ["Kafka on the Shore. Heavy reading for a light robot.", "think"],
  music: ["Flip through the crate. I'll dance, I promise.", "dance"],
  games: ["There's a chess game at the bottom. I'm calm. Perfectly calm.", "shock"],
};
const KEY_CHAT = "zenbot-chat";

// the summoned state lives in localStorage; read it through a tiny store so React never sets state in an effect
const shownListeners = new Set<() => void>();
function readShown() {
  try {
    const v = window.localStorage.getItem(KEY_SHOWN);
    // on a phone it would sit on the text, so until it's summoned it waits in its dock
    if (v === null) return !window.matchMedia("(max-width: 640px)").matches;
    return v !== "off";
  } catch {
    return true;
  }
}
function writeShown(on: boolean) {
  try {
    window.localStorage.setItem(KEY_SHOWN, on ? "on" : "off");
  } catch {}
  shownListeners.forEach((f) => f());
}
const subscribeShown = (f: () => void) => {
  shownListeners.add(f);
  return () => {
    shownListeners.delete(f);
  };
};

/**
 * The bot, drawn after the drone in Ahmed's character sheets: a round white shell, a big dark face screen with
 * glowing violet eyes, two angled blade-wings, little side joints and a thruster underneath.
 */
function Bot({ face }: { face: Face }) {
  return (
    <svg viewBox="0 0 120 120" className={b.svg} aria-hidden="true">
      <defs>
        <radialGradient id="zb-shell" cx="36%" cy="28%" r="85%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#e9e5f5" />
          <stop offset="1" stopColor="#9d95bd" />
        </radialGradient>
        <linearGradient id="zb-blade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6e1f3" />
          <stop offset="1" stopColor="#857cab" />
        </linearGradient>
        <radialGradient id="zb-screen" cx="40%" cy="32%" r="80%">
          <stop offset="0" stopColor="#2a2040" />
          <stop offset="1" stopColor="#0a0712" />
        </radialGradient>
        <radialGradient id="zb-thrust" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#c7b6ff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#6a4cff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* thruster glow */}
      <ellipse
        className={b.thrust}
        cx="60"
        cy="112"
        rx="13"
        ry="6"
        fill="url(#zb-thrust)"
      />
      {/* the blade-wings, behind the shell */}
      <g className={`${b.wing} ${b.wingL}`}>
        <path
          d="M39 37 L9 1 L23 5 L36 23 Z"
          fill="url(#zb-blade)"
          stroke="#a98cff"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path d="M34 31 L14 5" stroke="rgba(106,76,255,0.55)" strokeWidth="1" />
      </g>
      <g className={`${b.wing} ${b.wingR}`}>
        <path
          d="M81 37 L111 1 L97 5 L84 23 Z"
          fill="url(#zb-blade)"
          stroke="#a98cff"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M86 31 L106 5"
          stroke="rgba(106,76,255,0.55)"
          strokeWidth="1"
        />
      </g>
      <circle
        cx="38"
        cy="35"
        r="5"
        fill="#cfc8e2"
        stroke="#8d84ad"
        strokeWidth="0.8"
      />
      <circle
        cx="82"
        cy="35"
        r="5"
        fill="#cfc8e2"
        stroke="#8d84ad"
        strokeWidth="0.8"
      />
      {/* the shell */}
      <circle cx="60" cy="62" r="39" fill="url(#zb-shell)" />
      <path
        d="M24 52 Q60 30 96 52"
        fill="none"
        stroke="rgba(120,108,160,0.3)"
        strokeWidth="1.1"
      />
      {/* side joints */}
      <rect x="16" y="54" width="9" height="18" rx="4.5" fill="#c4bcd9" />
      <rect x="95" y="54" width="9" height="18" rx="4.5" fill="#c4bcd9" />
      <rect
        x="18.5"
        y="58"
        width="3"
        height="10"
        rx="1.5"
        className={b.joint}
      />
      <rect
        x="98.5"
        y="58"
        width="3"
        height="10"
        rx="1.5"
        className={b.joint}
      />
      {/* the face screen */}
      <circle cx="60" cy="64" r="27" fill="url(#zb-screen)" />
      <circle
        cx="60"
        cy="64"
        r="27"
        fill="none"
        className={b.rim}
        strokeWidth="1.6"
      />
      <path
        d="M44 50 Q54 43 66 44"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      {/* cheeks */}
      <ellipse className={b.cheek} cx="42" cy="75" rx="5" ry="2.6" />
      <ellipse className={b.cheek} cx="78" cy="75" rx="5" ry="2.6" />
      {/* eyes: one group per mood, the visible one picked by data-face */}
      <g className={b.eyes} data-face={face}>
        <g className={b.eyeIdle}>
          <rect x="46" y="56" width="8" height="12" rx="4" />
          <rect x="66" y="56" width="8" height="12" rx="4" />
        </g>
        <g
          className={b.eyeHappy}
          fill="none"
          strokeWidth="3.6"
          strokeLinecap="round"
        >
          <path d="M44.5 66 Q50 57 55.5 66" />
          <path d="M64.5 66 Q70 57 75.5 66" />
        </g>
        <g className={b.eyeCurious}>
          <rect x="46.5" y="58" width="7" height="9" rx="3.5" />
          <rect x="65" y="53.5" width="10" height="15" rx="5" />
        </g>
        <g className={b.eyeShock}>
          <circle cx="50" cy="62" r="6.2" />
          <circle cx="70" cy="62" r="6.2" />
          <circle cx="50" cy="62" r="2.4" className={b.pupil} />
          <circle cx="70" cy="62" r="2.4" className={b.pupil} />
        </g>
        <g
          className={b.eyeSleep}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
        >
          <path d="M45 63 Q50 66.5 55 63" />
          <path d="M65 63 Q70 66.5 75 63" />
        </g>
        <g className={b.eyeLove}>
          <path d="M50 69 L44.5 63 A3.2 3.2 0 0 1 50 59 A3.2 3.2 0 0 1 55.5 63 Z" />
          <path d="M70 69 L64.5 63 A3.2 3.2 0 0 1 70 59 A3.2 3.2 0 0 1 75.5 63 Z" />
        </g>
        <g className={b.eyeWink}>
          <path
            d="M44.5 64 Q50 57.5 55.5 64"
            fill="none"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <rect x="66" y="56" width="8" height="12" rx="4" />
        </g>
        <g
          className={b.eyeDizzy}
          fill="none"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <path d="M50 62 m-1 0 a1.2 1.2 0 1 1 1.6 0.8 a2.8 2.8 0 1 1 -3.6 -2.8 a4.4 4.4 0 1 1 5.6 5.2" />
          <path d="M70 62 m-1 0 a1.2 1.2 0 1 1 1.6 0.8 a2.8 2.8 0 1 1 -3.6 -2.8 a4.4 4.4 0 1 1 5.6 5.2" />
        </g>
        <g className={b.eyeSad}>
          <path d="M45.5 60 L54.5 57.5 L54.5 68 Q50 71 45.5 68 Z" />
          <path d="M65.5 57.5 L74.5 60 L74.5 68 Q70 71 65.5 68 Z" />
        </g>
        <g className={b.eyeThink}>
          <rect x="44" y="53" width="7.5" height="11" rx="3.75" />
          <rect x="63" y="53" width="7.5" height="11" rx="3.75" />
        </g>
      </g>
      {/* mouth, for a few moods */}
      <path
        className={b.mouthHappy}
        d="M55.5 74 Q60 77.5 64.5 74"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle className={b.mouthShock} cx="60" cy="75" r="2.2" />
      {/* the thruster */}
      <path
        d="M53 99 L67 99 L62.5 107 L57.5 107 Z"
        fill="#c9c2dd"
        stroke="#8d84ad"
        strokeWidth="0.8"
      />
    </svg>
  );
}

/**
 * Zenbot: Ahmed's sidekick, the little drone from his illustration. It floats in the corner, watches the pointer,
 * blinks, dozes when nobody's around and purrs (well, glows) when petted. Click it to talk; it answers from what it
 * knows about Ahmed, through Gemini when the cloud brain is reachable and from a small offline brain when it isn't.
 * The dock button hides it and calls it back; the choice is remembered. Press Z for a shortcut.
 */
export function Zenbot() {
  const path = usePathname();
  const side = path?.startsWith("/zenith") ? "art" : "tech";
  const shown = useSyncExternalStore(subscribeShown, readShown, () => false);
  const [open, setOpen] = useState(false);
  const [face, setFace] = useState<Face>("idle");
  const [gesture, setGesture] = useState<Gesture | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  // on phones the on-screen keyboard can cover the chat: the panel rises by however much of the screen it takes
  const chatBox = useRef<HTMLElement>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    const el = chatBox.current;
    if (!open || !vv || !el) return;
    const fit = () => {
      const covered = Math.max(
        0,
        window.innerHeight - vv.height - vv.offsetTop,
      );
      el.style.setProperty("--kb", `${Math.round(covered)}px`);
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
    };
  }, [open]);
  // while a reply streams in, the stream owns the last message: announcements wait their turn
  const busyRef = useRef(false);
  const sayQueue = useRef<string[]>([]);
  const [mode, setMode] = useState<"cloud" | "offline">("cloud");
  const [hello, setHello] = useState(false);
  const [helloText, setHelloText] = useState(
    "Hi! I'm Zenbot. Ask me anything about Ahmed.",
  );
  const wrap = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const faceTimer = useRef(0);
  const gestureTimer = useRef(0);
  const lastMove = useRef(0);
  const clicks = useRef<number[]>([]);
  const pos = useRef<{ x: number; y: number } | null>(null);
  // a window that shrinks after a drag mustn't strand the bot off screen
  useEffect(() => {
    const clamp = () => {
      const el = wrap.current;
      const p = pos.current;
      if (!el || !p || !el.hasAttribute("data-moved")) return;
      const x = Math.max(
        8,
        Math.min(window.innerWidth - el.offsetWidth - 8, p.x),
      );
      const y = Math.max(
        8,
        Math.min(window.innerHeight - el.offsetHeight - 8, p.y),
      );
      if (x === p.x && y === p.y) return;
      pos.current = { x, y };
      el.style.setProperty("--x", `${x}px`);
      el.style.setProperty("--y", `${y}px`);
    };
    window.addEventListener("resize", clamp);
    return () => window.removeEventListener("resize", clamp);
  }, []);

  // the conversation survives moving between the two sides
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const saved = JSON.parse(
          window.sessionStorage.getItem(KEY_CHAT) ?? "[]",
        );
        if (Array.isArray(saved)) setMsgs(saved.slice(-30));
      } catch {}
    }, 0);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    try {
      window.sessionStorage.setItem(KEY_CHAT, JSON.stringify(msgs.slice(-30)));
    } catch {}
    list.current?.scrollTo({
      top: list.current.scrollHeight,
      behavior: "smooth",
    });
  }, [msgs]);

  // a hello bubble the first time it appears in a visit
  useEffect(() => {
    if (!shown) return;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem("zenbot-hello") === "1";
      window.sessionStorage.setItem("zenbot-hello", "1");
    } catch {}
    if (seen) return;
    // someone who has been here before is welcomed back (with their secrets so far, if they've started)
    let back = false;
    try {
      back = window.localStorage.getItem("zenbot-met") === "1";
      window.localStorage.setItem("zenbot-met", "1");
    } catch {}
    const found = foundSecrets().length;
    const line = !back
      ? "Hi! I'm Zenbot. Ask me anything about Ahmed."
      : found > 0
        ? `Welcome back! ${found} of ${SECRETS.length} secrets found so far.`
        : "Welcome back! Ask me anything, I've been waiting.";
    // on a phone the bubble sits over the text, so it says hello briefly
    const small = window.matchMedia("(max-width: 640px)").matches;
    const a = window.setTimeout(() => {
      setHelloText(line);
      setHello(true);
    }, 2200);
    const c = window.setTimeout(() => setHello(false), small ? 6200 : 9000);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(c);
    };
  }, [shown]);

  const mood = useCallback((f: Face, ms = 2400) => {
    window.clearTimeout(faceTimer.current);
    setFace(f);
    if (ms > 0)
      faceTimer.current = window.setTimeout(() => setFace("idle"), ms);
  }, []);
  const act = useCallback((g: Gesture) => {
    window.clearTimeout(gestureTimer.current);
    setGesture(null);
    requestAnimationFrame(() => setGesture(g));
    gestureTimer.current = window.setTimeout(() => setGesture(null), 1400);
  }, []);

  // eyes follow the pointer; it dozes after a quiet spell and wakes with a start
  useEffect(() => {
    if (!shown) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    lastMove.current = performance.now();
    let sleeping = false;
    // the eyes follow the pointer once a frame; where Zenbot sits is measured only every half second, not per event
    let gaze = 0;
    let px = 0;
    let py = 0;
    let box: DOMRect | null = null;
    let boxAt = 0;
    const look = () => {
      gaze = 0;
      const el = wrap.current;
      if (!el) return;
      const now = performance.now();
      if (!box || now - boxAt > 500) {
        box = el.getBoundingClientRect();
        boxAt = now;
      }
      const dx = (px - (box.left + box.width / 2)) / 320;
      const dy = (py - (box.top + box.height / 2)) / 320;
      el.style.setProperty("--gx", Math.max(-1, Math.min(1, dx)).toFixed(2));
      el.style.setProperty("--gy", Math.max(-1, Math.min(1, dy)).toFixed(2));
    };
    const onMove = (e: PointerEvent) => {
      lastMove.current = performance.now();
      px = e.clientX;
      py = e.clientY;
      if (!gaze) gaze = requestAnimationFrame(look);
      if (sleeping) {
        sleeping = false;
        setFace("shock");
        act("shock");
        window.setTimeout(() => setFace("idle"), 900);
      }
    };
    // between being pointed at and napping, it fidgets now and then: a look around, a curious tilt, a nod, a wink
    let nextFidget = performance.now() + 14000 + Math.random() * 10000;
    const fidget = () => {
      const el = wrap.current;
      const pick = Math.floor(Math.random() * 4);
      if (pick === 0 && el) {
        el.style.setProperty("--gx", (Math.random() * 1.6 - 0.8).toFixed(3));
        el.style.setProperty("--gy", (Math.random() * 1.2 - 0.6).toFixed(3));
        window.setTimeout(() => {
          el.style.setProperty("--gx", "0");
          el.style.setProperty("--gy", "0");
        }, 1100);
      } else if (pick === 1) mood("curious", 1300);
      else if (pick === 2) act("nod");
      else mood("wink", 900);
    };
    const nap = window.setInterval(() => {
      const now = performance.now();
      const still = now - lastMove.current;
      if (!sleeping && !reduce && still > 45000) {
        sleeping = true;
        setFace("sleep");
      } else if (
        !sleeping &&
        !reduce &&
        !openNow.current &&
        still > 6000 &&
        now > nextFidget
      ) {
        fidget();
        nextFidget = now + 15000 + Math.random() * 12000;
      }
    }, 3000);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.clearInterval(nap);
      cancelAnimationFrame(gaze);
      window.removeEventListener("pointermove", onMove);
    };
  }, [shown, act, mood]);

  const summon = useCallback(
    (on: boolean) => {
      unlock();
      writeShown(on);
      if (on) {
        playSample("zen-summon", 0.5);
        window.setTimeout(() => {
          act("spin");
          mood("happy");
        }, 120);
      } else {
        setOpen(false);
        playSample("zen-hide", 0.45);
      }
    },
    [act, mood],
  );

  // other parts of the site can call it: { open } opens the chat, { wave } just waves
  useEffect(() => {
    const call = (e: Event) => {
      const d =
        (e as CustomEvent<{ open?: boolean; wave?: boolean }>).detail ?? {};
      unlock();
      writeShown(true);
      window.setTimeout(() => {
        act(d.wave ? "wave" : "spin");
        mood("happy");
        if (d.open) setOpen(true);
      }, 160);
    };
    window.addEventListener("zenbot", call);
    return () => window.removeEventListener("zenbot", call);
  }, [act, mood]);

  // the Konami code: up up down down left right left right B A
  const konami = useRef<string[]>([]);
  useEffect(() => {
    const SEQ = [
      "ArrowUp",
      "ArrowUp",
      "ArrowDown",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "ArrowLeft",
      "ArrowRight",
      "b",
      "a",
    ];
    const key = (e: KeyboardEvent) => {
      konami.current = [
        ...konami.current,
        e.key.length === 1 ? e.key.toLowerCase() : e.key,
      ].slice(-SEQ.length);
      if (konami.current.join() !== SEQ.join()) return;
      konami.current = [];
      findSecret("konami");
      unlock();
      writeShown(true);
      window.setTimeout(() => {
        act("dance");
        mood("love", 2600);
        playSample("zen-happy", 0.5);
        setMsgs((m) => [
          ...m,
          {
            role: "bot",
            text: "↑↑↓↓←→←→BA! +30 lives. I'm telling Ahmed you found this. *happy dance*",
          },
        ]);
        setOpen(true);
      }, 150);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [act, mood]);

  // a word about each chapter, the first time it comes into view
  const [quip, setQuip] = useState<string | null>(null);
  const openNow = useRef(false);
  useEffect(() => {
    openNow.current = open;
  }, [open]);

  // While the visitor scrolls down to read, the floating controls (this bot, its dock, the phone's section menu)
  // step out of the way; they come back when the scrolling stops or turns back up.
  useEffect(() => {
    const html = document.documentElement;
    let last = window.scrollY;
    let idle = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const down = y > last + 2;
      const up = y < last - 2;
      last = y;
      if (down && y > 200 && !openNow.current) html.setAttribute("data-chrome", "away");
      if (up) html.removeAttribute("data-chrome");
      window.clearTimeout(idle);
      idle = window.setTimeout(() => html.removeAttribute("data-chrome"), 1100);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
      html.removeAttribute("data-chrome");
    };
  }, []);

  // other parts of the site can make it say something: { text, gesture } (a bubble on wide screens, the gesture always)
  const sayTimer = useRef(0);
  useEffect(() => {
    const say = (e: Event) => {
      const d = (
        e as CustomEvent<{ text: string; gesture?: Gesture; force?: boolean }>
      ).detail;
      if (!d || !readShown()) return;
      // with the chat open, something worth saying (a secret found) goes into the chat instead
      if (openNow.current) {
        if (d.force) {
          if (busyRef.current) sayQueue.current.push(d.text);
          else setMsgs((m) => [...m, { role: "bot", text: d.text }]);
        }
        return;
      }
      act(d.gesture ?? "nod");
      if (!d.force && window.matchMedia("(max-width: 640px)").matches) return;
      window.clearTimeout(sayTimer.current);
      setQuip(d.text);
      sayTimer.current = window.setTimeout(() => setQuip(null), 3800);
    };
    window.addEventListener("zenbot:say", say);
    return () => {
      window.removeEventListener("zenbot:say", say);
      window.clearTimeout(sayTimer.current);
    };
  }, [act]);
  useEffect(() => {
    if (!shown) return;
    let seen: string[] = [];
    try {
      seen = JSON.parse(window.sessionStorage.getItem("zenbot-quips") ?? "[]");
    } catch {}
    let hideT = 0;
    let lastAt = 0;
    let saying = "";
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.id;
          // a line about a section goes when the section does
          if (!e.isIntersecting && id === saying) {
            saying = "";
            window.clearTimeout(hideT);
            setQuip(null);
            continue;
          }
          if (!e.isIntersecting || seen.includes(id) || openNow.current)
            continue;
          if (performance.now() - lastAt < 6000) continue; // not chatty
          lastAt = performance.now();
          seen = [...seen, id];
          try {
            window.sessionStorage.setItem("zenbot-quips", JSON.stringify(seen));
          } catch {}
          const [text, g] = QUIPS[id];
          act(g);
          // phones get the gesture without the bubble: there it would sit on the text
          if (window.matchMedia("(max-width: 640px)").matches) continue;
          window.clearTimeout(hideT);
          saying = id;
          setQuip(text);
          hideT = window.setTimeout(() => setQuip(null), 4600);
        }
      },
      { threshold: 0.35 },
    );
    const t = window.setTimeout(() => {
      Object.keys(QUIPS).forEach((id) => {
        const el = document.getElementById(id);
        if (el) io.observe(el);
      });
    }, 1500);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(hideT);
      io.disconnect();
      // a line about one page doesn't follow the visitor to the next
      setQuip(null);
    };
  }, [shown, path, act]);

  // Z toggles it, Escape closes the chat
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // a key event can target the window or document (from a script, or with nothing focused), which has no closest()
      const t = e.target instanceof Element ? e.target : null;
      if (t?.closest("input, textarea, [contenteditable='true']")) {
        if (e.key === "Escape") setOpen(false);
        return;
      }
      if (e.key === "z" && !e.metaKey && !e.ctrlKey && !e.altKey)
        summon(!readShown());
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [summon]);

  // hovering it for a moment is petting
  const petTimer = useRef(0);
  const onPetStart = () => {
    window.clearTimeout(petTimer.current);
    petTimer.current = window.setTimeout(() => {
      mood("love", 1800);
      playSample("zen-happy", 0.35);
      findSecret("pet");
    }, 1200);
  };
  const onPetEnd = () => window.clearTimeout(petTimer.current);

  // drag it anywhere; a press without a drag is a click
  const drag = useRef<{
    sx: number;
    sy: number;
    ox: number;
    oy: number;
    moved: boolean;
  } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    const el = wrap.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    drag.current = {
      sx: e.clientX,
      sy: e.clientY,
      ox: r.left,
      oy: r.top,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = wrap.current;
    if (!d || !el) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    d.moved = true;
    const x = Math.max(
      8,
      Math.min(window.innerWidth - el.offsetWidth - 8, d.ox + dx),
    );
    const y = Math.max(
      8,
      Math.min(window.innerHeight - el.offsetHeight - 8, d.oy + dy),
    );
    pos.current = { x, y };
    el.style.setProperty("--x", `${x}px`);
    el.style.setProperty("--y", `${y}px`);
    el.setAttribute("data-moved", "");
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved) return;
    // a click: double clicks make it dizzy
    const now = Date.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 400), now];
    if (clicks.current.length >= 2) {
      clicks.current = [];
      mood("dizzy", 1800);
      act("spin");
      playSample("zen-curious", 0.4);
      findSecret("dizzy");
      return;
    }
    unlock();
    setHello(false);
    setOpen((o) => {
      if (!o) {
        mood("curious", 1200);
        playSample("zen-pop", 0.35);
        window.setTimeout(() => input.current?.focus(), 250);
      }
      return !o;
    });
  };

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    unlock();
    const next: Msg[] = [...msgs, { role: "user", text: q }];
    setMsgs(next);
    setDraft("");
    setBusy(true);
    busyRef.current = true;
    setFace("think");
    playSample("zen-think", 0.25);
    const answerOffline = () => {
      const a = offlineAnswer(q);
      setMode("offline");
      setMsgs((m) => [...m, { role: "bot", text: a.text }]);
      if (a.g) act(a.g);
      mood(a.g === "love" ? "love" : "happy");
    };
    try {
      const res = await fetch("/api/zenbot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-12) }),
      });
      if (!res.ok || !res.body) {
        answerOffline();
        return;
      }
      setMode("cloud");
      setMsgs((m) => [...m, { role: "bot", text: "" }]);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let full = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += dec.decode(value, { stream: true });
        const shownText = splitGesture(full).text;
        setMsgs((m) => [...m.slice(0, -1), { role: "bot", text: shownText }]);
      }
      const { text: clean, g } = splitGesture(full);
      if (!clean) {
        setMsgs((m) => m.slice(0, -1));
        answerOffline();
        return;
      }
      setMsgs((m) => [...m.slice(0, -1), { role: "bot", text: clean }]);
      playSample("zen-pop", 0.3);
      if (g) act(g);
      mood(
        g === "love"
          ? "love"
          : g === "wink"
            ? "wink"
            : g === "shock"
              ? "shock"
              : "happy",
      );
    } catch {
      answerOffline();
    } finally {
      setBusy(false);
      busyRef.current = false;
      // anything announced mid-reply comes after the reply
      const queued = sayQueue.current.splice(0);
      if (queued.length)
        setMsgs((m) => [
          ...m,
          ...queued.map((text) => ({ role: "bot" as const, text })),
        ]);
    }
  };

  if (path === "/") return null;

  return (
    <div className={b.zone} data-side={side}>
      {shown && (
        <div
          ref={wrap}
          className={b.bot}
          data-gesture={gesture ?? undefined}
          data-open={open ? "" : undefined}
          onPointerDown={onDown}
          onPointerMove={onDrag}
          onPointerUp={onUp}
          onPointerEnter={onPetStart}
          onPointerLeave={onPetEnd}
          role="button"
          tabIndex={0}
          aria-label={
            open ? "Zenbot: close the chat" : "Zenbot: open a chat about Ahmed"
          }
          aria-expanded={open}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpen((o) => !o);
            }
          }}
        >
          <div className={b.float}>
            <Bot face={face} />
            {face === "sleep" && (
              <span className={b.zzz} aria-hidden="true">
                z<i>z</i>
                <b>z</b>
              </span>
            )}
            {face === "think" && (
              <span className={b.dots} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            )}
          </div>
          {!open && (hello || quip) && (
            <p className={b.hello} role="status" key={quip ?? "hello"}>
              {quip ?? helloText}
            </p>
          )}
        </div>
      )}

      {shown && open && (
        <section
          ref={chatBox}
          className={b.chat}
          role="dialog"
          aria-label="Chat with Zenbot"
          data-lenis-prevent
        >
          <header className={b.chatHead}>
            <p className={b.chatName}>
              Zenbot <span>Ahmed&apos;s sidekick</span>
            </p>
            <p className={b.chatMode} data-mode={mode}>
              <i /> {mode === "cloud" ? "cloud brain" : "offline brain"}
            </p>
            <button
              type="button"
              className={b.chatClose}
              onClick={() => setOpen(false)}
              aria-label="Close the chat"
            >
              ×
            </button>
          </header>
          <ol ref={list} className={b.msgs} aria-live="polite">
            {msgs.length === 0 && (
              <li className={b.botMsg}>
                Hi! I&apos;m Zenbot. I know Ahmed&apos;s work, his side projects
                and his sketches. I&apos;m perfectly zen. Ask away.
              </li>
            )}
            {msgs.map((m, i) => (
              <li key={i} className={m.role === "user" ? b.userMsg : b.botMsg}>
                {m.text ? (
                  m.role === "user" ? (
                    m.text
                  ) : (
                    <Linked text={m.text} />
                  )
                ) : (
                  <span className={b.typing} aria-label="Zenbot is typing" />
                )}
              </li>
            ))}
          </ol>
          {msgs.length < 2 && (
            <div className={b.suggest}>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void send(s)}
                  disabled={busy}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <form
            className={b.form}
            onSubmit={(e) => {
              e.preventDefault();
              void send(draft);
            }}
          >
            <input
              ref={input}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (face === "idle") mood("curious", 900);
              }}
              placeholder={busy ? "Zenbot is thinking…" : "Ask about Ahmed…"}
              aria-label="Your message to Zenbot"
              maxLength={600}
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              aria-label="Send"
            >
              ↑
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={b.dock}
        data-shown={shown ? "" : undefined}
        onClick={() => summon(!shown)}
        aria-label={shown ? "Hide Zenbot" : "Summon Zenbot"}
        title={shown ? "Hide Zenbot (Z)" : "Summon Zenbot (Z)"}
      >
        <span className={b.dockFace} aria-hidden="true">
          <i />
          <i />
        </span>
        <span className={b.dockLabel}>{shown ? "Hide" : "Zenbot"}</span>
      </button>
    </div>
  );
}
