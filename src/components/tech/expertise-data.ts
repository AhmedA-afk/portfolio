// Expertise: the agent stack (agent-stack.tsx), then each project specced like a part on a datasheet.
// Every fact is from Portfolio/profile/ (resume 2026, LinkedIn, GitHub, reticulos.com).

export type Sheet = {
  part: string;
  name: string;
  kind: string;
  status: string;
  live: boolean; // a green dot when it is out in the world
  year: string;
  role: string;
  line: string;
  flow: [label: string, sub?: string][];
  specs: [key: string, value: string][];
  link?: { href: string; label: string };
};

export const sheets: Sheet[] = [
  {
    part: "KBC-01",
    name: "KBCC",
    kind: "Knowledge Base Command Center",
    status: "In production",
    live: true,
    year: "2025 — 2026",
    role: "Proposed, led and built",
    line: "Everything about Motadata's ITSM and ServiceOps products in one place an AI can use: the source code, the documentation and my Functional Knowledge Map, with retrieval and agent tools on top. Workflow setup went from as much as two hours to about five minutes.",
    flow: [
      ["Code + docs", "41 modules"],
      ["FKM", "every button"],
      ["Retrieve", "dense + Postgres FTS"],
      ["Tools", "4 MCP servers"],
      ["Your Claude", "own subscription"],
    ],
    specs: [
      ["Sources", "Code, docs, FKM"],
      ["Corpus", "~8,500 chunks, 41 modules"],
      ["Tooling", "Four-server MCP layer"],
      ["Tests", "~500"],
      ["Users", "8 daily"],
      ["Setup time", "30 min–2 h → ~5 min"],
    ],
  },
  {
    part: "RLY-02",
    name: "Relay",
    kind: "Decision-model showcase",
    status: "Live demo",
    live: true,
    year: "2026",
    role: "Built end to end",
    line: "A full ITIL service desk, built to put Jev to work: TypeSafe's new System One model for fast, typed decisions. One decision runs through plain rules, an LLM and Jev side by side, with latency, tokens and cost for each.",
    flow: [
      ["Ticket", "new or changed"],
      ["Rules", "no model"],
      ["LLM", "Gemini lane"],
      ["Jev", "System One"],
      ["Compare", "latency · cost"],
    ],
    specs: [
      ["Stack", "FastAPI · SQLite · React"],
      ["Showcase", "10 cases × 3 engines"],
      ["Tests", "201 backend"],
      ["History", "146,606 tickets imported"],
      ["Backtest", "Brier: rules 0.150 · Jev 0.139 · LLM 0.173"],
    ],
    link: {
      href: "https://relay-itsm-gamma.vercel.app",
      label: "Open the demo",
    },
  },
  {
    part: "ATR-03",
    name: "Atrium",
    kind: "Memory and context system",
    status: "Private · in use",
    live: false,
    year: "2026",
    role: "Designed and built",
    line: "Memory for about 750k tokens of personal history, built so a session can know what's true without loading any of it: a small dated canon that's always there, and an archive it searches.",
    flow: [
      ["History", "~750k tokens"],
      ["Canon", "~5k, always loaded"],
      ["Archive", "~485k, searched"],
      ["Session", "asks, cites"],
      ["Truth", "kept current"],
    ],
    specs: [
      ["Canon", "~5k tokens, dated"],
      ["Archive", "~485k tokens, searched"],
      ["Rejected", "GraphRAG: 138k tokens for 104 nodes"],
      ["Idea", "Truth maintenance, not a graph"],
    ],
  },
  {
    part: "UBK-04",
    name: "Uniblock",
    kind: "Chrome ad and tracker blocker",
    status: "Open source · GPLv3",
    live: true,
    year: "2026",
    role: "Built end to end",
    line: "Fetches EasyList and EasyPrivacy on your device and compiles them into Chrome's rule format, squeezed under the browser's limit.",
    flow: [
      ["EasyList", "+ EasyPrivacy"],
      ["Parse", "on device"],
      ["~109,000", "filters"],
      ["Compile", "merge + dedupe"],
      ["~13,000", "DNR rules"],
    ],
    specs: [
      ["Platform", "Chrome, Manifest V3"],
      ["Filters in", "~109,000"],
      ["Rules out", "~13,000"],
      ["Coverage", "99.5% (local analysis)"],
    ],
    link: {
      href: "https://uniblock-web.vercel.app",
      label: "uniblock-web.vercel.app",
    },
  },
  {
    part: "LMV-05",
    name: "LMVersity",
    kind: "AI engineering curriculum",
    status: "Live · free",
    live: true,
    year: "2026",
    role: "Wrote and built it",
    line: "A free, structured path from LLM foundations to production agents, with tracks on MCP, harness design, evals and agent skills, plus quizzes and interview prep.",
    flow: [
      ["Foundations", "LLMs"],
      ["33 tracks", "1,991 lessons"],
      ["Practice", "quizzes"],
      ["Harnesses", "MCP · evals"],
      ["Production", "agents"],
    ],
    specs: [
      ["Stack", "Astro · MDX"],
      ["Tracks", "33"],
      ["Lessons", "1,991"],
      ["Includes", "Search, progress, quizzes"],
      ["Price", "Free"],
    ],
    link: { href: "https://lmversity.com", label: "lmversity.com" },
  },
];

export const openSource = {
  line: "Merged into Agno: missing attributes on RemoteAgent, so remote agents work inside Teams.",
  href: "https://github.com/agno-agi/agno/pull/5987",
  label: "agno #5987",
};
