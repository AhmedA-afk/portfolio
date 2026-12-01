"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { glitch, isEnabled, setEnabled, tick, unlock } from "@/lib/sound";
import { findSecret } from "@/lib/secrets";
import c from "./command-palette.module.css";

const EMAIL = "ahmedansari.connect@gmail.com";

type Group = "Go to sheet" | "Do" | "Elsewhere";

type Cmd = {
  id: string;
  group: Group;
  mark: string;
  label: string;
  hint?: string;
  /** extra words it answers to */
  words?: string;
  /** shown only once someone types its first letters */
  secret?: string;
  /** what happens; a returned string is shown as a toast */
  run: () => string | void;
  /** keep the palette open after running */
  stay?: boolean;
};

const GROUPS: Group[] = ["Go to sheet", "Do", "Elsewhere"];

/**
 * The command palette: ⌘K (or Ctrl K, or /) anywhere on the technical side. Jump to a sheet, copy the email, open the
 * résumé, toggle sound, call Zenbot, cross to Zenith, or open a profile. A few commands only appear to people who type
 * them.
 */
export function CommandPalette({
  open,
  setOpen,
  onLeave,
}: {
  open: boolean;
  setOpen: (on: boolean) => void;
  onLeave: (href: string) => void;
}) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [toast, setToast] = useState<{ n: number; text: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const back = useRef<HTMLElement | null>(null);
  const ran = useRef(false);

  const close = () => {
    setOpen(false);
    setQ("");
    setSel(0);
  };

  const say = (text: string) => setToast((t) => ({ n: (t?.n ?? 0) + 1, text }));

  const cmds = useMemo<Cmd[]>(() => {
    const sheet = (
      id: string,
      n: number,
      label: string,
      words: string,
    ): Cmd => ({
      id,
      group: "Go to sheet",
      mark: String(n).padStart(2, "0"),
      label,
      hint: `Sheet ${String(n).padStart(2, "0")}`,
      words,
      // the header's own anchor, so Lenis carries the scroll
      run: () =>
        document
          .querySelector<HTMLAnchorElement>(`header a[href="#${id}"]`)
          ?.click(),
    });
    const ext = (
      id: string,
      label: string,
      hint: string,
      href: string,
      words = "",
    ): Cmd => ({
      id,
      group: "Elsewhere",
      mark: "↗",
      label,
      hint,
      words,
      run: () => {
        window.open(href, "_blank", "noopener,noreferrer");
      },
    });
    const compose = (about?: string) => {
      document
        .querySelector<HTMLAnchorElement>('header a[href="#connect"]')
        ?.click();
      window.dispatchEvent(new CustomEvent("compose", { detail: { about } }));
    };
    return [
      sheet(
        "journey",
        1,
        "Journey",
        "timeline experience education motadata diploma btech",
      ),
      sheet(
        "work",
        2,
        "Work: what I shipped",
        "work projects enablement red team boq whatsapp text-to-sql local llm itsm relay atrium uniblock lmversity datasheets",
      ),
      sheet(
        "flagship",
        3,
        "Flagship: ReticulOS",
        "reticulos retty agent product",
      ),
      sheet(
        "expertise",
        4,
        "Expertise: the agent stack",
        "skills mcp evals models memory harness",
      ),
      sheet("writing", 5, "Writing", "essays blog medium articles"),
      sheet("connect", 6, "Connect", "contact hire email write"),
      {
        id: "copy",
        group: "Do",
        mark: "@",
        label: "Copy my email",
        hint: EMAIL,
        words: "mail contact address",
        run: () => {
          void navigator.clipboard?.writeText(EMAIL);
          return `Copied ${EMAIL}`;
        },
      },
      {
        id: "write",
        group: "Do",
        mark: "✎",
        label: "Write to Ahmed",
        hint: "Opens the composer",
        words: "message contact hire compose",
        run: () => compose(),
      },
      {
        id: "resume",
        group: "Do",
        mark: "PDF",
        label: "Open the résumé",
        hint: "resume.pdf",
        words: "resume cv pdf",
        run: () => {
          window.open("/resume.pdf", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "sound",
        group: "Do",
        mark: "♪",
        label: "Toggle sound",
        hint: "On or off",
        words: "audio mute volume",
        run: () => {
          unlock();
          const on = !isEnabled();
          setEnabled(on);
          return on ? "Sound on" : "Sound off";
        },
      },
      {
        id: "zenbot",
        group: "Do",
        mark: "◉",
        label: "Ask Zenbot",
        hint: "My small robot",
        words: "bot chat ai assistant help",
        run: () => {
          window.dispatchEvent(
            new CustomEvent("zenbot", { detail: { open: true } }),
          );
        },
      },
      {
        id: "zenith",
        group: "Do",
        mark: "✦",
        label: "Cross to Zenith",
        hint: "The creative side",
        words: "creative art sketches poems books chess music other side",
        run: () => onLeave("/zenith"),
      },
      {
        id: "home",
        group: "Do",
        mark: "⌂",
        label: "Back to the two sides",
        hint: "/",
        words: "home chooser start",
        run: () => onLeave("/"),
      },
      ext(
        "github",
        "GitHub",
        "AhmedA-afk",
        "https://github.com/AhmedA-afk",
        "code repos source",
      ),
      ext(
        "linkedin",
        "LinkedIn",
        "in/ahmed-1-ansari",
        "https://www.linkedin.com/in/ahmed-1-ansari/",
        "profile work",
      ),
      ext("x", "X", "@Ahmed1Ansari", "https://x.com/Ahmed1Ansari", "twitter"),
      ext(
        "medium",
        "Medium",
        "@ahmedraza1ansari",
        "https://medium.com/@ahmedraza1ansari",
        "blog essays",
      ),
      ext(
        "reticulos",
        "ReticulOS",
        "reticulos.com",
        "https://reticulos.com",
        "download app",
      ),
      ext(
        "lmversity",
        "LMVersity",
        "lmversity.com",
        "https://lmversity.com",
        "course curriculum learn",
      ),
      // for the curious
      {
        id: "sudo",
        group: "Do",
        mark: "#",
        label: "sudo hire ahmed",
        hint: "Permission granted",
        secret: "sudo hire ahmed",
        run: () => {
          compose("A role");
          findSecret("sudo");
          return "Permission granted. The composer is yours.";
        },
      },
      {
        id: "rm",
        group: "Do",
        mark: "!",
        label: "rm -rf /",
        hint: "Don't",
        secret: "rm -rf /",
        run: () => {
          glitch(0.4);
          document.documentElement.animate(
            [
              { transform: "translateX(0)" },
              { transform: "translateX(-6px)" },
              { transform: "translateX(5px)" },
              { transform: "translateX(-3px)" },
              { transform: "translateX(0)" },
            ],
            { duration: 320 },
          );
          return "Nice try. This sheet is write-protected.";
        },
      },
      {
        id: "coffee",
        group: "Do",
        mark: "☕",
        label: "coffee",
        hint: "Brew",
        secret: "coffee",
        run: () => "418 I'm a teapot. I drink chai anyway.",
      },
      {
        id: "hello",
        group: "Do",
        mark: "~",
        label: "hello",
        hint: "Say hi",
        secret: "hello",
        run: () => {
          window.dispatchEvent(
            new CustomEvent("zenbot", { detail: { open: false, wave: true } }),
          );
          return "Hello to you too.";
        },
      },
    ];
  }, [onLeave]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return cmds.filter((m) => !m.secret);
    const words = s.split(/\s+/);
    return cmds.filter((m) => {
      if (m.secret) return s.length >= 3 && m.secret.startsWith(s);
      const hay =
        `${m.label} ${m.hint ?? ""} ${m.words ?? ""} ${m.group}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [cmds, q]);

  // ⌘K, Ctrl K, or / outside a field
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing =
        !!el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.isContentEditable);
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (open) {
          setQ("");
          setSel(0);
        }
        setOpen(!open);
      } else if (e.key === "/" && !typing && !open) {
        e.preventDefault();
        setOpen(true);
      } else if (open && document.activeElement !== input.current) {
        if (e.key === "Escape") {
          e.preventDefault();
          setQ("");
          setSel(0);
          setOpen(false);
        } else input.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, setOpen]);

  // focus in, and back where it was on the way out: only if no command took the visitor somewhere else, only to
  // something still on screen, and without scrolling (the journey scrolls to whatever gets focus inside it)
  useEffect(() => {
    if (open) {
      back.current = document.activeElement as HTMLElement | null;
      tick(1.2);
      requestAnimationFrame(() => input.current?.focus());
      return;
    }
    const el = back.current;
    back.current = null;
    if (ran.current) {
      ran.current = false;
      return;
    }
    if (!el || !el.isConnected || el === document.body) return;
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight)
      el.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // keep the selected row in view
  useEffect(() => {
    list.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const run = (m: Cmd | undefined) => {
    if (!m) return;
    tick(0.9);
    ran.current = true;
    if (!m.stay) close();
    const out = m.run();
    if (out) say(out);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => (shown.length ? (s + 1) % shown.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => (shown.length ? (s - 1 + shown.length) % shown.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(shown[sel]);
    } else if (e.key === "Tab") {
      // a modal: the arrows move through the list, and focus stays in the input
      e.preventDefault();
      setSel((s) =>
        shown.length
          ? (s + (e.shiftKey ? -1 : 1) + shown.length) % shown.length
          : 0,
      );
    } else if (e.key === "Escape") {
      e.preventDefault();
      // only the palette closes, not a detail sheet open underneath it
      e.stopPropagation();
      close();
    }
  };

  const active = shown[sel];

  return (
    <>
      {open && (
        <div
          className={c.backdrop}
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <div
            className={c.panel}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onMouseDown={(e) => {
              // keep focus (and so the keys) in the input; the list itself may still be scrolled by its bar
              if (e.target !== input.current && e.target !== list.current)
                e.preventDefault();
            }}
          >
            <div className={c.inputRow}>
              <span className={c.tag} aria-hidden="true">
                Cmd
              </span>
              <input
                ref={input}
                className={c.input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSel(0);
                }}
                onKeyDown={onKey}
                placeholder="Type a command, or a sheet…"
                role="combobox"
                aria-expanded="true"
                aria-controls="cmdk-list"
                aria-activedescendant={active ? `cmdk-${active.id}` : undefined}
                aria-autocomplete="list"
                spellCheck={false}
                autoComplete="off"
              />
              <kbd className={c.esc}>Esc</kbd>
            </div>
            <ul
              ref={list}
              id="cmdk-list"
              className={c.list}
              role="listbox"
              aria-label="Commands"
              data-lenis-prevent
            >
              {shown.length === 0 && (
                <li className={c.empty} role="presentation">
                  Nothing answers to &ldquo;{q}&rdquo;. Try <b>email</b>,{" "}
                  <b>flagship</b> or <b>zenith</b>.
                </li>
              )}
              {GROUPS.map((g) => {
                const items = shown.filter((m) => m.group === g);
                if (!items.length) return null;
                return (
                  <li key={g} role="presentation">
                    <p className={c.group}>{g}</p>
                    <ul role="presentation">
                      {items.map((m) => {
                        const i = shown.indexOf(m);
                        return (
                          <li
                            key={m.id}
                            id={`cmdk-${m.id}`}
                            role="option"
                            aria-selected={i === sel}
                            className={c.item}
                            style={{ "--i": i } as React.CSSProperties}
                            onPointerMove={() => i !== sel && setSel(i)}
                            onClick={() => run(m)}
                          >
                            <span className={c.mark} aria-hidden="true">
                              {m.mark}
                            </span>
                            <span className={c.label}>{m.label}</span>
                            {m.hint && <span className={c.hint}>{m.hint}</span>}
                            <span className={c.enter} aria-hidden="true">
                              ↵
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}
            </ul>
            <div className={c.foot} aria-hidden="true">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> move <kbd>↵</kbd> run <kbd>Esc</kbd> close
              </span>
              <span>
                {shown.length} / {cmds.filter((m) => !m.secret).length}
              </span>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <p key={toast.n} className={c.toast} role="status">
          {toast.text}
        </p>
      )}
    </>
  );
}
