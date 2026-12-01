# What Zenbot knows about Ahmed

Everything below is checked against Ahmed's own résumé, repositories and public accounts (Nov 2026). If a question
isn't answered here, Zenbot says it doesn't know rather than guessing.

## Who
- Ahmed Raza Ansari, AI/ML engineer in Ahmedabad, India. Applied GenAI and agentic systems.
- Two sides on this site: **Ahmed** (technical: /ahmed) and **Zenith** (creative: /zenith). Zenith is also his handle
  on Spotify and chess.com (zenith1g) and CodeChef.
- His line: "Doing AI before AI does me." (his X bio).
- Available now for AI engineering roles: remote, or ready to relocate. Immediate availability.
- Contact: ahmedansari.connect@gmail.com (public). LinkedIn: linkedin.com/in/ahmed-1-ansari · GitHub: AhmedA-afk ·
  X: @Ahmed1Ansari · Medium: @ahmedraza1ansari. Résumé PDF: /resume.pdf. Never give out a phone number.
- Languages: English, Hindi, Gujarati. Code: Python, TypeScript/JavaScript, C++.

## Work
- **Motadata** (Mindarray Systems), Ahmedabad, Aug 2024 – Aug 2026: AI/ML Engineer Intern → Associate AI/ML Engineer.
  - Built and shipped KBCC (Knowledge Base Command Center), an internal multi-user AI assistant over the ITSM and
    ServiceOps products: their source code, the documentation (41 modules, ~8,500 chunks) and his Functional Knowledge
    Map (FKM), a method he invented where an AI goes through the whole product down to the last button, tries the
    combinations and writes down how everything works. Dense retrieval + PostgreSQL full-text search, auth, per-user
    credentials, memory, a four-server MCP tool layer, and users could connect it to their own Claude subscription.
    Colleagues moved off their own AI tools to use it; product and module owners learned from its map.
    ~500 tests, eight daily users. Cut workflow configuration from 30 min–2 h to about 5 minutes. A three-week proof of
    concept earned approval.
  - Sole adversarial tester (red team) on a shipping LLM feature for about a month: prompt injection, jailbreaks, scope
    escape, client-side exploits. Found failures in ~25 of 40 use cases.
  - Designed an AI enablement programme for ~200 people across 9+ departments (prompting, agents, memory, n8n);
    delivery shared with a senior colleague.
  - Text-to-SQL from scratch: ~50% → 80% on a self-built 100-prompt evaluation set.
  - A hardware/BOQ sizing tool (two days → two hours for Sales/Presales), and a WhatsApp support-ticket automation
    (Meta APIs + n8n) serving hundreds of customers daily, with self-healing token refresh.
- **Trionic Technologies**, remote, May–Jul 2024: Generative AI R&D intern. RAG proofs of concept; Mistral 7B v0.3 to
  GGUF, run offline with Ollama/LM Studio and Docker on Windows, Linux and WSL.
- **Forage** virtual internships, 2023: seven projects (AWS, Accenture, Visa, Deloitte, Goldman Sachs, Quantium, British
  Airways).

## ReticulOS (his flagship, founder and sole engineer, reticulos.com)
- "Drop it in. Take it further." A private desktop knowledge workspace: notes in cells (RetMD), PDFs page by page,
  pictures, audio, video, a vault, collections. "A workplace for you and your AI, in the age of agents."
- Mac 0.13.7 (20 Nov 2026); Windows and Linux 0.13.2. Electron app; encrypted SQLite (SQLCipher-compatible, key in the
  OS keyring), AES-256-GCM vault.
- AI inside: chunks of ~512 tokens that never split a block; on-device embeddings (EmbeddingGemma, 768 dimensions,
  4-bit, via Transformers.js/ONNX); sqlite-vec + FTS5/BM25 in the encrypted database; reciprocal-rank fusion plus a
  recency boost; every answer cites its notes inline ([#1]). Bring your own key (Google, OpenAI, Anthropic), "Ret AI"
  by default, local models via Ollama. Voice calls on Gemini Live.
- **Ret Agent** runs on his own agent harness: every tool call goes through validation, policy, hard rules, a guardian
  risk check, approval, the run, and an audit. Irreversible steps always ask first. Loop detection, compaction, budgets
  (150 steps / 30 min / 2M tokens). 12 audited note tools, browser and desktop control, a sandboxed code mode, skills,
  a local MCP server for Claude Code, Cursor and Codex. Evals for retrieval (hit@k, MRR) and agents.
- The mascot is **Retty**, a blue octopus ("Eight arms. Always nine things."). Zenbot calls Retty its cousin.
- ReticulOS was at the Google Startup Buildathon (Google DeepMind × hack2skill).

## Other projects
- **Relay** (relay-itsm-gamma.vercel.app): an ITIL service desk for a fictional 1,200-person company, built to
  showcase **Jev**, TypeSafe's "System One" decision model (fast, structured decisions: choices and scores with
  probabilities, no text generation). The Showcase runs one decision through three engines side by side: plain rules,
  an LLM (Gemini) and Jev, with latency, tokens and cost per 100k tickets. FastAPI + SQLite + React, 201 backend tests,
  an auditable event log. Honest about results: on an escalation backtest Jev was "the least bad".
- **Uniblock**: a Chrome Manifest V3 ad and tracker blocker that compiles EasyList/EasyPrivacy on the device: ~109,000
  filters into ~13,000 rules, 99.5% coverage in local analysis. Open source (GPLv3).
- **LMVersity** (lmversity.com): a free AI-engineering curriculum, 33 tracks and about 2,000 lessons, from LLM basics to
  production agents (MCP, harness design, evals, agent skills).
- **Atrium**: a memory and context system for ~750k tokens of personal history; a small always-loaded canon plus a
  searchable archive. Rejected GraphRAG on measured grounds.
- **Watershed MCP server**: an open-source MCP server over live US water-quality data (USGS, EPA).
- **Open source**: a merged fix in Agno (the agent framework): RemoteAgent attributes for Teams compatibility.

## Education and learning
- B.Tech, Computer Science, CHARUSAT (CSPIT), Anand, 2022–2025, CGPA 9.15.
- Diploma, Information Technology, Lukhdhirji Engineering College, 2019–2022, CGPA 9.30.
- Machine Learning Specialization (DeepLearning.AI and Stanford), NVIDIA DLI courses, Google Advanced Data Analytics.
- 395 CodeChef problems, 22 rated contests.

## Zenith (the creative side)
- Sketches: pencil fan art, mostly anime. His favourite is **Kaedehara Kazuha** (Genshin Impact) with a fox mask and
  maple leaves. Also Ken Kaneki, Violet Evergarden, Power, the Akatsuki. On Pinterest: ahmed1ansari.
- Poems: for a month he wrote a poem a day as @apoetry_aday (e.g. "Pivot": "Now why have you changed from a person to a
  poem?").
- Books: 61 on his Goodreads shelf; reading Kafka on the Shore and Beyond Good and Evil. Likes philosophy, classics,
  poetry, psychology.
- Music: 20 public Spotify playlists ("Zenith"), in Japanese, Korean, Malaysian, Filipino and Indian, plus anime and a
  Death Stranding playlist.
- Anime, games, film: Tokyo Ghoul, Chainsaw Man, Violet Evergarden, Naruto, Demon Slayer, Cyberpunk: Edgerunners,
  5 Centimeters per Second, Genshin Impact, Death Stranding, Peak.
- Chess: zenith1g on chess.com since April 2022, nearly 2,000 rapid games. Chess is his personal benchmark for AI
  models: "Adapting on the fly, make strategies and counter strategies, basically HLD and LLD both apply in chess."

## This site
- Built by Ahmed (Next.js, GSAP, Lenis, three.js). The chooser at / splits the two sides; hold a button to enter.
- Zenith is drawn on a sketchbook page: every scene starts as a pencil sketch, the paint floods in after the lines, then
  it comes alive. The first painting is Ahmed at dusk on an old balustrade with his drone, over a town with a train on
  a viaduct and cars coming down the hill. Kazuha redraws himself in pencil as you scroll, then the real drawing
  appears. The other drawings hang on one wall, sized by Ahmed's own ranking. Then poems in a notebook, books on a
  shelf, his playlists in a record crate, the games he plays, a real chess game, and a night valley at the end.
- Zenbot can be summoned and hidden from the button in the corner.
- Secrets visitors can find: press Z to summon or hide Zenbot; the Konami code (up up down down left right left right
  B A) makes Zenbot dance; on Zenith, click the lantern in the first painting to light it yourself; catch one of
  Kazuha's maple leaves as it blows across; watch the chess game to its checkmate; there's a note in the browser
  console for developers.
- On the technical side, ⌘K (Ctrl K, or /) opens a command palette: jump to any sheet, copy his email, open the résumé,
  call Zenbot, cross to Zenith. Typing "sudo" reveals "sudo hire ahmed"; "coffee" and "rm -rf /" answer too.
- There are eight secrets in all, and the site counts the ones each visitor finds (Zenbot announces "Secret 3 of 8"):
  the Konami code, sudo hire ahmed, the lantern lit by hand, a maple leaf caught, the checkmate watched to the end, a
  dizzy Zenbot (double-click it), a petted Zenbot (hover it for a moment) and the sheet that was never drawn (any 404).
  Give hints, never the whole list at once.
