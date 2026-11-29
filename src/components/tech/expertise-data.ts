// Expertise, drawn as an electronics datasheet: a pinout of skills, then each project specced like a part.
// Every fact is from Portfolio/profile/ (resume 2026, LinkedIn, GitHub, reticulos.com).

export type Pin = { n: number; name: string; note: string };

/** left side: the AI work; right side: the engineering under it */
export const pins: Pin[] = [
  { n: 1, name: "RAG", note: "Hybrid retrieval, dense vectors plus full-text, over ~8,500 chunks in production and inside ReticulOS." },
  { n: 2, name: "Agents", note: "A production agent with memory, auth and per-user credentials, on Agno, LangGraph and CrewAI. One fix merged into Agno itself." },
  { n: 3, name: "MCP", note: "A four-server MCP tool layer in production, and an open-source MCP server over US water-quality data." },
  { n: 4, name: "Evals", note: "A self-built 100-prompt evaluation set, used to take Text-to-SQL from about 50% to 80%." },
  { n: 5, name: "Red team", note: "Sole adversarial tester on a shipping LLM feature: injection, jailbreaks, scope escape. 25 of 40 use cases broke." },
  { n: 6, name: "Context", note: "Context engineering, and an essay arguing that context, not the model or the prompt, is what’s worth having." },
  { n: 7, name: "Local LLMs", note: "Mistral 7B converted to GGUF and run offline with Ollama, LM Studio and Docker." },
  { n: 8, name: "Text-to-SQL", note: "Built from scratch for an ITSM product, with retrieved schema context and few-shot examples." },
  { n: 9, name: "Python", note: "Most of the above. FastAPI services with real test suites: ~500 tests on one, 201 on another." },
  { n: 10, name: "Postgres", note: "Full-text search as the second half of hybrid retrieval, alongside the vector index." },
  { n: 11, name: "TypeScript", note: "React, Astro and Vite: LMVersity, Relay's front end, and this site." },
  { n: 12, name: "Desktop", note: "ReticulOS ships on Mac, Windows and Linux, with encryption at rest." },
  { n: 13, name: "Extensions", note: "Uniblock: about 109,000 filter rules compiled down to about 13,000, under Chrome’s limit." },
  { n: 14, name: "Automation", note: "n8n and Meta's APIs: WhatsApp support tickets for hundreds of customers a day." },
  { n: 15, name: "Product", note: "Proposed and led: a three-week proof of concept that earned approval and now has eight daily users." },
  { n: 16, name: "Teaching", note: "An AI programme for about 200 people, and LMVersity: 22 free tracks on AI engineering." },
];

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
    part: "RTC-01",
    name: "ReticulOS",
    kind: "Desktop knowledge tool",
    status: "Beta · 0.13.7",
    live: true,
    year: "2026",
    role: "Founder, sole engineer",
    line: "Notes that answer back. Write in cells, collect them, and ask your own notes anything; every answer cites where it came from.",
    flow: [
      ["Your notes", "cell-based docs"],
      ["Index", "vectors + full-text"],
      ["Retrieve", "hybrid, per collection"],
      ["Model", "your key, your choice"],
      ["Answer", "with citations"],
    ],
    specs: [
      ["Retrieval", "Hybrid vector + full-text"],
      ["Embeddings", "EmbeddingGemma"],
      ["Security", "AES-256 at rest"],
      ["Platforms", "Mac · Windows · Linux"],
      ["Models", "Bring your own key"],
    ],
    link: { href: "https://www.reticulos.com", label: "reticulos.com" },
  },
  {
    part: "ITS-02",
    name: "ITSM assistant",
    kind: "Multi-user AI assistant",
    status: "In production",
    live: true,
    year: "2025 — 2026",
    role: "Proposed, led and built",
    line: "An assistant over an ITSM product’s whole knowledge base, with tools to act on it. Workflow setup went from as much as two hours to about five minutes.",
    flow: [
      ["41 modules", "~8,500 chunks"],
      ["Retrieve", "dense + Postgres FTS"],
      ["Agent", "memory, auth"],
      ["Tools", "4 MCP servers"],
      ["Team", "8 daily users"],
    ],
    specs: [
      ["Corpus", "~8,500 chunks, 41 modules"],
      ["Tooling", "Four-server MCP layer"],
      ["Tests", "~500"],
      ["Users", "8 daily"],
      ["Setup time", "30 min–2 h → ~5 min"],
    ],
  },
  {
    part: "RLY-03",
    name: "Relay",
    kind: "IT service desk",
    status: "Live demo",
    live: true,
    year: "2026",
    role: "Built end to end",
    line: "A full service desk for a fictional 1,200-person company: incidents, SLA clocks, changes and releases, all on an auditable event log.",
    flow: [
      ["React", "service desk UI"],
      ["FastAPI", "workflows"],
      ["Event log", "auditable"],
      ["SQLite", "state"],
      ["SLA clocks", "changes · releases"],
    ],
    specs: [
      ["Stack", "FastAPI · SQLite · React"],
      ["Scope", "Incidents, SLAs, changes, releases"],
      ["Tests", "201 backend"],
      ["Company", "1,200 people (fictional)"],
    ],
    link: { href: "https://relay-itsm-gamma.vercel.app", label: "Open the demo" },
  },
  {
    part: "UBK-04",
    name: "Uniblock",
    kind: "Chrome ad and tracker blocker",
    status: "Open source · GPLv3",
    live: true,
    year: "2026",
    role: "Built end to end",
    line: "Fetches EasyList and EasyPrivacy on your device and compiles them into Chrome’s rule format, squeezed under the browser’s limit.",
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
    link: { href: "https://uniblock-web.vercel.app", label: "uniblock-web.vercel.app" },
  },
  {
    part: "LMV-05",
    name: "LMVersity",
    kind: "AI engineering curriculum",
    status: "Live · free",
    live: true,
    year: "2026",
    role: "Wrote and built it",
    line: "A free, structured path from LLM foundations to production agents, with lessons, quizzes and interview prep.",
    flow: [
      ["Foundations", "LLMs"],
      ["22 tracks", "lessons · guides"],
      ["Practice", "quizzes"],
      ["Interviews", "prep"],
      ["Production", "agents"],
    ],
    specs: [
      ["Stack", "Astro · MDX"],
      ["Tracks", "22"],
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
