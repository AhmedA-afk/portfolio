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
  /** who this side is for, shown at rest so a visitor knows which way to go */
  audience: string;
  /** the words after the audience question, pointing into this side */
  go: string;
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
    audience: "Hiring or interviewing?",
    go: "My portfolio is here",
    why: "For recruiters and engineers: the AI I build and ship.",
    details: [
      { title: "ReticulOS", body: "the AI workspace I build alone" },
      { title: "Production AI", body: "two years of RAG, agents, red-teaming" },
      { title: "Projects", body: "Relay, Uniblock, LMVersity, open source" },
    ],
    roles: "AI engineer · Ahmedabad, India · Open to roles",
    cta: "Open my portfolio",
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
    audience: "Here for the person behind the code?",
    go: "Start here",
    why: "What I draw, write, read and play.",
    details: [
      { title: "Drawings", meta: "17 in pencil", body: "" },
      { title: "Poems", meta: "a month of them", body: "" },
      { title: "Books, music & games", meta: "what I go back to", body: "" },
    ],
    roles: "Strategist · Dreamer · Problem solver",
    cta: "Open the creative side",
    href: "/zenith",
    image: {
      src: "/media/sides/zenith-standing.webp",
      width: 1116,
      height: 720,
      alt: "Illustration of Zenith standing, hands in pockets, in a black, white and violet techwear jacket against dark violet brush strokes",
    },
  },
};

export const roman = ["i", "ii", "iii", "iv", "v"];
