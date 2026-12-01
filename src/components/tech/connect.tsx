"use client";

import { useCycle } from "@/components/use-cycle";
import { LocalTime } from "@/components/local-time";
import { TitleBlock } from "./title-block";
import { OutlineWord } from "./outline-word";
import { CityFooter } from "./city-footer";
import { Decode } from "@/components/decode";
import { useState, useEffect } from "react";
import { HoldButton } from "@/components/sides/hold-button";
import { tick } from "@/lib/sound";
import { FAQ } from "./faq";
import { Logo } from "@/components/logo";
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
  /** the service's own mark, by slug in /public/logos; none for the résumé, which gets a sheet of paper */
  logo?: string;
  external?: boolean;
}[] = [
  {
    path: "/linkedin",
    logo: "linkedin",
    label: "in/ahmed-1-ansari",
    href: "https://www.linkedin.com/in/ahmed-1-ansari/",
    external: true,
  },
  {
    path: "/github",
    logo: "github",
    label: "AhmedA-afk",
    href: "https://github.com/AhmedA-afk",
    external: true,
  },
  {
    path: "/medium",
    logo: "medium",
    label: "@ahmedraza1ansari",
    href: "https://medium.com/@ahmedraza1ansari",
    external: true,
  },
  {
    path: "/x",
    logo: "x",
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
/** The message box, whose example prompt changes every few seconds: on its own, so only it re-renders when it does. */
function HintedTextarea({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const hint = useCycle(HINTS);
  return (
    <textarea data-lenis-prevent value={value} onChange={(e) => onChange(e.target.value)} placeholder={hint} rows={4} />
  );
}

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

  // the command palette can open the composer, with a topic chosen
  useEffect(() => {
    const compose = (e: Event) => {
      const about = (e as CustomEvent<{ about?: string }>).detail?.about;
      if (about && ABOUT.includes(about)) setAbout(about);
      window.setTimeout(
        () =>
          document
            .querySelector<HTMLTextAreaElement>("#connect textarea")
            ?.focus({ preventScroll: true }),
        900,
      );
    };
    window.addEventListener("compose", compose);
    return () => window.removeEventListener("compose", compose);
  }, []);
  const [copied, setCopied] = useState(false);
  // what was handed to the mail app, kept in case there isn't one
  const [draft, setDraft] = useState<string | null>(null);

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
    setDraft(`To: ${TO}\nSubject: ${subject}\n\n${body}`);
    setRes({
      code: 202,
      text: "Accepted. Your mail app should open with this written; press send there.",
    });
    setRound((r) => r + 1);
  };

  // no mail app on this machine: the whole message goes to the clipboard instead
  const copyDraft = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft);
      setRes({
        code: 200,
        text: `Copied: paste it into any mail to ${TO}.`,
      });
    } catch {
      setRes({ code: 500, text: `Couldn't copy. Write to ${TO} directly.` });
    }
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
        <OutlineWord text="Connect" />
        <TitleBlock sheet={6} title="Connect" />
        <p className={t.label} data-reveal>
          <span>06</span> <Decode text="Connect" />
        </p>
        <h2 id="connect-title" className={c.title}>
          <span className={c.mask} data-reveal="line">
            <span>Hiring, building,</span>
          </span>{" "}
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
              <HintedTextarea value={message} onChange={setMessage} />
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
                  {(res.code === 202 || res.code === 200) && draft && (
                    <>
                      {" "}
                      {/* stays put after copying, so keyboard focus does too */}
                      <button
                        type="button"
                        className={c.resCopy}
                        onClick={copyDraft}
                      >
                        {res.code === 200
                          ? "Copy again"
                          : "No mail app? Copy it"}
                      </button>
                    </>
                  )}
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
                <Logo slug="gmail" className={c.mark} />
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
                  {e.logo ? (
                    <Logo slug={e.logo} className={c.mark} />
                  ) : (
                    <svg
                      className={c.markDoc}
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M6 2.75h8.5L19 7.25V21.25H6Z" />
                      <path d="M14.5 2.75v4.5H19M9 11.5h7M9 14.5h7M9 17.5h4.5" />
                    </svg>
                  )}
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

      {/* ------------------------------------------------ general notes: what people ask, answered */}
      <div className={c.notes}>
        <p className={c.sideHead}>General notes</p>
        <ol className={c.noteList}>
          {FAQ.map(([q, a], i) => (
            <li key={q}>
              <details>
                <summary>
                  <span className={c.noteNo}>{i + 1}.</span>
                  {q}
                </summary>
                <p>{a}</p>
              </details>
            </li>
          ))}
        </ol>
      </div>

      {/* ------------------------------------------------ the end: the city, drawn up close */}
      <CityFooter onLeave={onLeave} />
    </section>
  );
}
