"use client";

import { useCycle } from "@/components/use-cycle";
import { LocalTime } from "@/components/local-time";
import { TitleBlock } from "./title-block";
import { Decode } from "@/components/decode";
import { useState } from "react";
import { HoldButton } from "@/components/sides/hold-button";
import { tick } from "@/lib/sound";
import c from "./connect.module.css";
import t from "./tech.module.css";

const TO = "ahmedansari.connect@gmail.com";
const ABOUT = ["A role", "A project", "Collaboration", "Just hello"];
const HINTS = [
  "What are you working on?",
  "Hiring for an AI engineer?",
  "Building something with RAG or agents?",
];

const ENDPOINTS: {
  path: string;
  label: string;
  href: string;
  external?: boolean;
}[] = [
  {
    path: "/linkedin",
    label: "in/ahmed-1-ansari",
    href: "https://www.linkedin.com/in/ahmed-1-ansari/",
    external: true,
  },
  {
    path: "/github",
    label: "AhmedA-afk",
    href: "https://github.com/AhmedA-afk",
    external: true,
  },
  {
    path: "/medium",
    label: "@ahmedraza1ansari",
    href: "https://medium.com/@ahmedraza1ansari",
    external: true,
  },
  {
    path: "/x",
    label: "@Ahmed1Ansari",
    href: "https://twitter.com/Ahmed1Ansari",
    external: true,
  },
  {
    path: "/resume",
    label: "Résumé, 2026 (PDF)",
    href: "/resume.pdf",
    external: true,
  },
];

type State = { code: number; text: string } | null;

/** Connect, as a request composer: fill the body, hold to send, and your mail app opens with it written. */
export function Connect({
  onLeave,
}: {
  onLeave: (href: string) => (e: React.MouseEvent) => void;
}) {
  const [name, setName] = useState("");
  const [from, setFrom] = useState("");
  const [about, setAbout] = useState(ABOUT[0]);
  const [message, setMessage] = useState("");
  const [res, setRes] = useState<State>(null);
  const [round, setRound] = useState(0);
  const [copied, setCopied] = useState(false);
  const hint = useCycle(HINTS);

  const send = () => {
    if (!message.trim()) {
      setRes({
        code: 400,
        text: "The message is empty. Write a line or two first.",
      });
      setRound((r) => r + 1);
      return;
    }
    const subject = `${about} · from ${name.trim() || "ahmedansari.me"}`;
    const sign = [name.trim(), from.trim() && `<${from.trim()}>`]
      .filter(Boolean)
      .join(" ");
    const body = `${message.trim()}\n\n${sign ? `— ${sign}\n` : ""}Sent from ahmedansari.me`;
    window.location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setRes({
      code: 202,
      text: "Accepted. Your mail app should open with this written; press send there.",
    });
    setRound((r) => r + 1);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(TO);
      setCopied(true);
      tick(1.5);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${TO}`;
    }
  };

  return (
    <section id="connect" className={c.section} aria-labelledby="connect-title">
      <div className={c.head}>
        <TitleBlock sheet={4} title="Connect" />
        <p className={t.label} data-reveal>
          <span>04</span> <Decode text="Connect" />
        </p>
        <h2 id="connect-title" className={c.title}>
          <span className={c.mask} data-reveal="line">
            <span>Hiring, building,</span>
          </span>
          <span className={c.mask} data-reveal="line">
            <span>or just curious?</span>
          </span>
        </h2>
      </div>

      <div className={c.grid}>
        {/* ------------------------------------------------ the composer */}
        <form
          className={c.composer}
          data-reveal
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          aria-label="Write to Ahmed"
        >
          <div className={c.reqLine}>
            <span className={c.method}>POST</span>
            <Decode className={c.url} text="ahmedansari.me/hello" ms={700} />
            <span className={c.ready} data-code={res?.code ?? "none"}>
              <i aria-hidden="true" />{" "}
              {res?.code === 202
                ? "sent"
                : res?.code === 400
                  ? "error"
                  : "ready"}
            </span>
          </div>

          <div className={c.code}>
            <span className={c.ln} aria-hidden="true">
              1
            </span>
            <span className={c.brace} aria-hidden="true">
              {"{"}
            </span>

            <span className={c.ln} aria-hidden="true">
              2
            </span>
            <label className={c.field}>
              <span className={c.key}>&quot;name&quot;:</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
              />
            </label>

            <span className={c.ln} aria-hidden="true">
              3
            </span>
            <label className={c.field}>
              <span className={c.key}>&quot;from&quot;:</span>
              <input
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                placeholder="you@work.com"
                type="email"
                autoComplete="email"
              />
            </label>

            <span className={c.ln} aria-hidden="true">
              4
            </span>
            <div className={c.field} role="radiogroup" aria-label="About">
              <span className={c.key}>&quot;about&quot;:</span>
              <span className={c.chips}>
                {ABOUT.map((a) => (
                  <button
                    key={a}
                    type="button"
                    role="radio"
                    aria-checked={about === a}
                    className={c.chip}
                    onClick={() => {
                      setAbout(a);
                      tick(1.1);
                    }}
                  >
                    {a}
                  </button>
                ))}
              </span>
            </div>

            <span className={c.ln} aria-hidden="true">
              5
            </span>
            <label className={`${c.field} ${c.fieldMsg}`}>
              <span className={c.key}>&quot;message&quot;:</span>
              <textarea
                data-lenis-prevent
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={hint}
                rows={4}
              />
            </label>

            <span className={c.ln} aria-hidden="true">
              6
            </span>
            <span className={c.brace} aria-hidden="true">
              {"}"}
            </span>
          </div>

          <div className={c.send}>
            <HoldButton
              key={round}
              label="Send"
              micro="Hold to send"
              tone="tech"
              onComplete={send}
            />
            <p className={c.res} role="status" data-code={res?.code ?? "none"}>
              {res ? (
                <>
                  <b>{res.code}</b> {res.text}
                </>
              ) : (
                <>Or just write to {TO}.</>
              )}
            </p>
          </div>
        </form>

        {/* ------------------------------------------------ the other ways in */}
        <div className={c.side} data-reveal>
          <p className={c.sideHead}>Other endpoints</p>
          <ul className={c.endpoints}>
            <li>
              <button type="button" className={c.ep} onClick={copy}>
                <span className={c.get}>GET</span>
                <span className={c.path}>/email</span>
                <span className={c.val}>{TO}</span>
                <span className={c.act}>{copied ? "Copied" : "Copy"}</span>
              </button>
            </li>
            {ENDPOINTS.map((e) => (
              <li key={e.path}>
                <a
                  className={c.ep}
                  href={e.href}
                  {...(e.external
                    ? { target: "_blank", rel: "noreferrer" }
                    : {})}
                >
                  <span className={c.get}>GET</span>
                  <span className={c.path}>{e.path}</span>
                  <span className={c.val}>{e.label}</span>
                  <span className={c.act} aria-hidden="true">
                    {e.external ? "↗" : "→"}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className={c.note}>
            Based in Ahmedabad, India (UTC+5:30), where it is <LocalTime />{" "}
            right now. Available now, remote or ready to relocate.
          </p>
        </div>
      </div>

      {/* ------------------------------------------------ the end */}
      <footer className={c.footer}>
        <svg className={c.word} viewBox="0 0 1000 176" aria-hidden="true">
          <defs>
            <linearGradient id="wordScan" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#6a4cff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#6a4cff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#6a4cff" stopOpacity="0" />
              <animate
                attributeName="x1"
                values="-1;1"
                dur="5s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="x2"
                values="0;2"
                dur="5s"
                repeatCount="indefinite"
              />
            </linearGradient>
          </defs>
          <text x="0" y="172" textLength="1000" lengthAdjust="spacingAndGlyphs">
            AHMED
          </text>
          <text
            className={c.wordScan}
            x="0"
            y="172"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
          >
            AHMED
          </text>
        </svg>
        <div className={c.footRow}>
          <span>© 2026 Ahmed Raza Ansari</span>
          <span>Built in Ahmedabad</span>
          <a href="#journey">Back to top ↑</a>
          <a href="/zenith" onClick={onLeave("/zenith")} className={c.toZenith}>
            The other side: Zenith ✦
          </a>
        </div>
      </footer>
    </section>
  );
}
