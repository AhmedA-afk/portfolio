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
const KEY_CHAT = "zenbot-chat";

// the summoned state lives in localStorage; read it through a tiny store so React never sets state in an effect
const shownListeners = new Set<() => void>();
function readShown() {
  try {
    return window.localStorage.getItem(KEY_SHOWN) !== "off";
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

/** The bot itself: a helmet with a visor, two eyes that change with the mood, an antenna, fins and two small hands. */
function Bot({ face }: { face: Face }) {
  return (
    <svg viewBox="0 0 120 120" className={b.svg} aria-hidden="true">
      <defs>
        <radialGradient id="zb-shell" cx="38%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#e7e2f4" />
          <stop offset="1" stopColor="#a9a1c4" />
        </radialGradient>
        <linearGradient id="zb-visor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#231c35" />
          <stop offset="1" stopColor="#0d0a16" />
        </linearGradient>
        <radialGradient id="zb-thrust" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#c7b6ff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#6a4cff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* thruster glow under it */}
      <ellipse
        className={b.thrust}
        cx="60"
        cy="108"
        rx="20"
        ry="7"
        fill="url(#zb-thrust)"
      />
      {/* antenna */}
      <g className={b.antenna}>
        <line
          x1="60"
          y1="18"
          x2="60"
          y2="6"
          stroke="#a9a1c4"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="60" cy="5" r="4" className={b.bulb} />
      </g>
      {/* fins */}
      <rect x="9" y="44" width="12" height="26" rx="6" fill="#d9d3ea" />
      <rect x="99" y="44" width="12" height="26" rx="6" fill="#d9d3ea" />
      <rect
        x="12"
        y="50"
        width="3"
        height="14"
        rx="1.5"
        className={b.finLight}
      />
      <rect
        x="105"
        y="50"
        width="3"
        height="14"
        rx="1.5"
        className={b.finLight}
      />
      {/* head */}
      <circle cx="60" cy="57" r="41" fill="url(#zb-shell)" />
      <path
        d="M24 44 Q60 26 96 44"
        fill="none"
        stroke="rgba(120,108,160,0.35)"
        strokeWidth="1.2"
      />
      {/* visor */}
      <rect
        x="24"
        y="40"
        width="72"
        height="36"
        rx="18"
        fill="url(#zb-visor)"
      />
      <path
        d="M33 45 Q52 41 70 43"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      {/* cheeks */}
      <ellipse className={b.cheek} cx="31" cy="80" rx="7" ry="3.5" />
      <ellipse className={b.cheek} cx="89" cy="80" rx="7" ry="3.5" />
      {/* eyes: one group per mood, the visible one picked by data-face on the wrapper */}
      <g className={b.eyes} data-face={face}>
        <g className={b.eyeIdle}>
          <rect x="41" y="50" width="11" height="16" rx="5.5" />
          <rect x="68" y="50" width="11" height="16" rx="5.5" />
        </g>
        <g
          className={b.eyeHappy}
          fill="none"
          strokeWidth="4.5"
          strokeLinecap="round"
        >
          <path d="M40 62 Q46.5 52 53 62" />
          <path d="M67 62 Q73.5 52 80 62" />
        </g>
        <g className={b.eyeCurious}>
          <rect x="42" y="53" width="10" height="12" rx="5" />
          <rect x="66" y="47" width="14" height="20" rx="7" />
        </g>
        <g className={b.eyeShock}>
          <circle cx="46.5" cy="57" r="8" />
          <circle cx="73.5" cy="57" r="8" />
          <circle cx="46.5" cy="57" r="3" className={b.pupil} />
          <circle cx="73.5" cy="57" r="3" className={b.pupil} />
        </g>
        <g
          className={b.eyeSleep}
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
        >
          <path d="M40 60 Q46.5 64 53 60" />
          <path d="M67 60 Q73.5 64 80 60" />
        </g>
        <g className={b.eyeLove}>
          <path d="M46.5 66 L39.5 58.5 A4 4 0 0 1 46.5 53.5 A4 4 0 0 1 53.5 58.5 Z" />
          <path d="M73.5 66 L66.5 58.5 A4 4 0 0 1 73.5 53.5 A4 4 0 0 1 80.5 58.5 Z" />
        </g>
        <g className={b.eyeWink}>
          <path
            d="M40 60 Q46.5 53 53 60"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect x="68" y="50" width="11" height="16" rx="5.5" />
        </g>
        <g
          className={b.eyeDizzy}
          fill="none"
          strokeWidth="2.6"
          strokeLinecap="round"
        >
          <path d="M46.5 57 m-1 0 a1.5 1.5 0 1 1 2 1 a3.5 3.5 0 1 1 -4.5 -3.5 a5.5 5.5 0 1 1 7 6.5" />
          <path d="M73.5 57 m-1 0 a1.5 1.5 0 1 1 2 1 a3.5 3.5 0 1 1 -4.5 -3.5 a5.5 5.5 0 1 1 7 6.5" />
        </g>
        <g className={b.eyeSad}>
          <path d="M41 56 L52 53 L52 66 Q46.5 70 41 66 Z" />
          <path d="M68 53 L79 56 L79 66 Q73.5 70 68 66 Z" />
        </g>
        <g className={b.eyeThink}>
          <rect x="39" y="47" width="10" height="14" rx="5" />
          <rect x="65" y="47" width="10" height="14" rx="5" />
        </g>
      </g>
      {/* mouth, for a few moods */}
      <path
        className={b.mouthHappy}
        d="M54 70 Q60 74 66 70"
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle className={b.mouthShock} cx="60" cy="71" r="2.6" />
      {/* hands */}
      <circle
        className={`${b.hand} ${b.handL}`}
        cx="15"
        cy="92"
        r="7.5"
        fill="url(#zb-shell)"
      />
      <circle
        className={`${b.hand} ${b.handR}`}
        cx="105"
        cy="92"
        r="7.5"
        fill="url(#zb-shell)"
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
  const [mode, setMode] = useState<"cloud" | "offline">("cloud");
  const [hello, setHello] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const faceTimer = useRef(0);
  const gestureTimer = useRef(0);
  const lastMove = useRef(0);
  const clicks = useRef<number[]>([]);
  const pos = useRef<{ x: number; y: number } | null>(null);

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
    const a = window.setTimeout(() => setHello(true), 2200);
    const c = window.setTimeout(() => setHello(false), 9000);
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
    const onMove = (e: PointerEvent) => {
      lastMove.current = performance.now();
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / 320;
      const dy = (e.clientY - (r.top + r.height / 2)) / 320;
      el.style.setProperty("--gx", Math.max(-1, Math.min(1, dx)).toFixed(3));
      el.style.setProperty("--gy", Math.max(-1, Math.min(1, dy)).toFixed(3));
      if (sleeping) {
        sleeping = false;
        setFace("shock");
        act("shock");
        window.setTimeout(() => setFace("idle"), 900);
      }
    };
    const nap = window.setInterval(() => {
      if (
        !sleeping &&
        !reduce &&
        performance.now() - lastMove.current > 45000
      ) {
        sleeping = true;
        setFace("sleep");
      }
    }, 3000);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.clearInterval(nap);
      window.removeEventListener("pointermove", onMove);
    };
  }, [shown, act]);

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

  // Z toggles it, Escape closes the chat
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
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
          {hello && !open && (
            <p className={b.hello} role="status">
              Hi! I&apos;m Zenbot. Ask me anything about Ahmed.
            </p>
          )}
        </div>
      )}

      {shown && open && (
        <section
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
                {m.text || (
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
