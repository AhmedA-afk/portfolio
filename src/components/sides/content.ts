// The two sides of the entry screen. Facts come from Portfolio/profile/ (resume 2026, socials, GitHub).
// Ahmed's tagline is the user's own line from his illustration; Zenith's lists what he actually does.

export type SideId = "ahmed" | "zenith";

export type Side = {
  id: SideId;
  name: string;
  side: string; // the side label, shown large
  index: string;
  tagline: string;
  overview: string;
  /** Ahmed's overview: a retrieval readout about him (query, ranked answers, similarity) */
  hud?: { q: string; hits: [text: string, score: number][] }[];
  /** Zenith's overview ends on a line of what he is up to */
  notes?: string[];
  /** level 3: why pick this side */
  why: string;
  details: { title: string; body: string; meta?: string }[];
  roles: string;
  cta: string;
  href: string;
  image: { src: string; width: number; height: number; alt: string };
};

export const sides: Record<SideId, Side> = {
  ahmed: {
    id: "ahmed",
    name: "Ahmed",
    side: "technical",
    index: "Side A",
    tagline: "Turn ideas into intelligence.",
    overview: "AI engineer. I build retrieval and agent systems that hold up in production.",
    hud: [
      {
        q: "who is ahmed",
        hits: [
          ["AI engineer, Ahmedabad", 0.96],
          ["Two years of production AI", 0.91],
          ["Founder of ReticulOS", 0.88],
        ],
      },
      {
        q: "what does he build",
        hits: [
          ["Retrieval and agent systems", 0.95],
          ["ReticulOS, a knowledge app", 0.92],
          ["MCP tool layers", 0.86],
        ],
      },
      {
        q: "show the numbers",
        hits: [
          ["41 modules, ~500 tests", 0.93],
          ["Text-to-SQL, 50% → 80%", 0.9],
          ["25 of 40 red-team failures", 0.85],
        ],
      },
    ],
    why: "Pick this side if you are hiring, building, or curious how I ship AI.",
    details: [
      {
        title: "ReticulOS",
        body: "A desktop knowledge app I design, build and ship alone. On Mac, Windows and Linux; latest release 0.13.7.",
      },
      {
        title: "Production AI",
        body: "Two years at Motadata: RAG over 41 ITSM modules, red-teaming, Text-to-SQL from 50% to 80%.",
      },
      {
        title: "Projects & open source",
        body: "Relay, Uniblock, LMVersity, and a fix merged upstream in Agno.",
      },
    ],
    roles: "AI engineer · Ahmedabad, India · Open to roles",
    cta: "Meet Ahmed",
    href: "/ahmed",
    image: {
      src: "/media/sides/ahmed.png",
      width: 660,
      height: 950,
      alt: "Illustration of Ahmed in a violet-lit studio, chin on hand, a small robot drone and a holographic brain behind him",
    },
  },
  zenith: {
    id: "zenith",
    name: "Zenith",
    side: "Creative",
    index: "Side B",
    tagline: "Read. Write. Sketch. Play.",
    overview: "The other half: pencil drawings, poems, and the books, music and games I keep going back to.",
    notes: ["17 drawings", "a poem a day for a month", "61 books"],
    why: "Pick this side to meet the person behind the code: what I draw, write, read and play.",
    details: [
      { title: "Drawings", meta: "Kazuha first", body: "Pencil fan art, ranked by me. Kazuha is drawn again, line by line, as you scroll." },
      { title: "Poems", meta: "@apoetry_aday", body: "A poem a day for a month. Seven of them, in a notebook you turn the pages of." },
      { title: "Books, music & games", meta: "zenith1g", body: "61 books, twenty playlists, the games I play, and one real chess game, replayed." },
    ],
    roles: "Strategist · Dreamer · Problem solver",
    cta: "Meet Zenith",
    href: "/zenith",
    image: {
      src: "/media/sides/zenith.png",
      width: 1064,
      height: 720,
      alt: "Illustration of Zenith: a close-up portrait in a violet jacket beside a full-length pose in black techwear",
    },
  },
};

export const roman = ["i", "ii", "iii", "iv", "v"];
