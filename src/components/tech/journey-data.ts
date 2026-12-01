// The technical side's Journey. Every fact is from Portfolio/profile/ (resume 2026, LinkedIn, coding profiles, reticulos.com).
// Drawn as a two-lane history, like a git graph: "learn" branches into "build" in 2024 and merges into it in 2025,
// when the B.Tech ends.

export type Stop = {
  id: string;
  year: number; // what the year counter shows when this stop is under the playhead
  when: string;
  where: string;
  lane: "learn" | "build";
  tag: "Learn" | "Build" | "Ship" | "Next";
  title: string;
  org: string;
  line: string;
  facts: [value: string, label: string][];
  /** organisations behind this stop, by logo slug in /public/logos (manifest.json) */
  logos: string[];
  /** the enlarged view, like a detail callout on a drawing */
  detail: { points: string[]; links?: { href: string; label: string }[] };
};

export const journeyIntro = {
  label: "Journey",
  // his own line, from his X bio
  lines: ["Doing AI", "before AI", "does me."],
  about:
    "I’m Ahmed Raza Ansari, an AI engineer in Ahmedabad. Two years shipping LLM systems in production, and now building ReticulOS on my own.",
  status: "Available now · remote or relocation",
};


export const stops: Stop[] = [
  {
    id: "diploma",
    year: 2019,
    when: "2019 — 2022",
    where: "Morbi",
    lane: "learn",
    tag: "Learn",
    title: "Diploma in Information Technology",
    org: "Lukhdhirji Engineering College",
    line: "Programming, web and Android development. Where it started.",
    facts: [
      ["9.30", "CGPA"],
      ["3", "years"],
    ],
    logos: ["lec"],
    detail: {
      points: [
        "Diploma in Information Technology, 2019 to 2022, CGPA 9.30.",
        "Programming fundamentals, web development and Android apps: the first things I built.",
      ],
    },
  },
  {
    id: "btech",
    year: 2022,
    when: "2022 — 2025",
    where: "Anand",
    lane: "learn",
    tag: "Learn",
    title: "B.Tech, Computer Science",
    org: "CHARUSAT · CSPIT",
    line: "Computer science, data science, and a lot of competitive programming.",
    facts: [
      ["9.15", "CGPA"],
      ["395", "CodeChef problems"],
      ["22", "rated contests"],
    ],
    logos: ["charusat", "codechef"],
    detail: {
      points: [
        "B.Tech in Computer Science and Engineering at CHARUSAT (CSPIT), Anand, 2022 to 2025. CGPA 9.15.",
        "Competitive programming on the side: 395 problems solved on CodeChef and 22 rated contests, as zenith1g.",
        "Data science coursework, and practice on LeetCode and Kaggle.",
      ],
      links: [
        { href: "https://www.codechef.com/users/zenith1g", label: "CodeChef" },
        { href: "https://www.kaggle.com/ahmedransari", label: "Kaggle" },
      ],
    },
  },
  {
    id: "ml",
    year: 2023,
    when: "2023",
    where: "Remote",
    lane: "learn",
    tag: "Learn",
    title: "Machine learning, in depth",
    org: "DeepLearning.AI & Stanford · NVIDIA DLI · Forage",
    line: "The Machine Learning Specialization, two NVIDIA DLI courses, seven virtual internships.",
    facts: [
      ["7", "virtual internships"],
      ["2", "national hackathons"],
    ],
    logos: ["deeplearning-ai", "stanford", "nvidia", "forage"],
    detail: {
      points: [
        "Machine Learning Specialization from DeepLearning.AI and Stanford.",
        "NVIDIA Deep Learning Institute: Getting Started with Deep Learning, and Disaster Risk Management using Satellite Imagery.",
        "Seven virtual internships on Forage, for AWS, Accenture, Visa, Deloitte, Goldman Sachs, Quantium and British Airways: predictive ML, NLP, cloud architecture and fintech security.",
        "Two national hackathons. Later: Google's Advanced Data Analytics certificate (2024) and Intermediate Python on DataCamp.",
      ],
    },
  },
  {
    id: "trionic",
    year: 2024,
    when: "May — Jul 2024",
    where: "Remote",
    lane: "build",
    tag: "Build",
    title: "Generative AI R&D intern",
    org: "Trionic Technologies",
    line: "RAG proofs of concept, and Mistral 7B packaged to run offline on Windows, Linux and WSL.",
    facts: [
      ["7B", "model, offline"],
      ["GGUF", "Ollama · Docker"],
    ],
    logos: ["trionic"],
    detail: {
      points: [
        "Generative AI R&D intern, remote, May to July 2024.",
        "Built RAG proofs of concept over proprietary knowledge bases.",
        "Researched open-source LLM fine-tuning and parameter-efficient methods.",
        "Converted Mistral 7B v0.3 Instruct to GGUF, served it with Ollama and LM Studio, and containerised offline inference with Docker for Windows, Linux and WSL.",
      ],
    },
  },
  {
    id: "motadata-intern",
    year: 2024,
    when: "Aug 2024 — May 2025",
    where: "Ahmedabad",
    lane: "build",
    tag: "Build",
    title: "AI/ML engineer intern",
    org: "Motadata",
    line: "Text-to-SQL for an ITSM product, built from scratch, with an evaluation set to prove it.",
    facts: [
      ["50→80%", "accuracy"],
      ["100", "prompt eval set"],
    ],
    logos: ["motadata"],
    detail: {
      points: [
        "AI/ML engineer intern at Motadata (Mindarray Systems), Ahmedabad, an IT operations and service management company.",
        "Built Text-to-SQL for the ITSM product from scratch, then wrote a 100-prompt evaluation set to measure it.",
        "Raised accuracy from about 50% to 80% by improving the retrieved schema context and the few-shot examples.",
      ],
    },
  },
  {
    id: "motadata",
    year: 2025,
    when: "Jun 2025 — Aug 2026",
    where: "Ahmedabad",
    lane: "build",
    tag: "Ship",
    title: "Associate AI/ML engineer",
    org: "Motadata",
    line: "KBCC, a command center for the whole product’s knowledge; the red team on a shipping LLM feature; and an AI programme for about 200 people.",
    facts: [
      ["41", "ITSM modules"],
      ["~500", "tests"],
      ["25/40", "use cases broken"],
    ],
    logos: ["motadata"],
    detail: {
      points: [
        "Shipped KBCC, the Knowledge Base Command Center: the ITSM and ServiceOps source code, the documentation and my Functional Knowledge Map (an AI goes through the whole product down to the last button and writes down how it all works), with retrieval, agent tools on a four-server MCP layer, and a way in from people’s own Claude subscription. About 500 tests, eight daily users.",
        "A three-week proof of concept earned approval; workflow configuration went from 30 minutes to 2 hours down to about 5 minutes, and it replaced the product's own assistant for several users.",
        "Sole adversarial tester on a shipping LLM feature for about a month: prompt injection, jailbreaks, scope escape, client-side exploits. Failures in roughly 25 of 40 use cases, each reproducible.",
        "Designed an AI enablement programme for about 200 people across 9+ departments: prompting, agents, memory and n8n automation.",
        "Also: a hardware and BOQ sizing tool (two days of estimation down to two hours) and a WhatsApp support-ticket automation on Meta's APIs and n8n, serving hundreds of customers a day, with self-healing token refresh.",
      ],
      links: [{ href: "#work", label: "The work, in detail" }],
    },
  },
  {
    id: "reticulos",
    year: 2026,
    when: "Mar 2026 — now",
    where: "Ahmedabad",
    lane: "build",
    tag: "Ship",
    title: "Founder & sole engineer",
    org: "ReticulOS",
    line: "A desktop knowledge app that answers from your own notes, with citations. Designed, built and shipped alone.",
    facts: [
      ["0.13.7", "latest release"],
      ["3", "platforms"],
      ["1", "developer"],
    ],
    logos: ["reticulos", "google-deepmind"],
    detail: {
      points: [
        "Founder and the only engineer. Mac 0.13.7 shipped on 20 Nov 2026; Windows and Linux are on 0.13.2.",
        'From the first betas in March 2026 to encryption (0.8), "Ask your notes" (0.10), the Mac app with Ret Agent (0.13), Retty the mascot (0.13.5), and connectors and voice calls (0.13.7).',
        "Roughly 100k lines of source in the Mac app and about 3,000 labelled checks across its tests and evals.",
        "Shown at the Google Startup Buildathon, run by Google DeepMind and hack2skill.",
      ],
      links: [
        { href: "https://www.reticulos.com", label: "reticulos.com" },
        { href: "#flagship", label: "How it works" },
      ],
    },
  },
  {
    id: "next",
    year: 2026,
    when: "Now",
    where: "Ahmedabad · remote",
    lane: "build",
    tag: "Next",
    title: "Your team, maybe",
    org: "Open to AI engineering roles",
    line: "Available now, remote or ready to relocate.",
    facts: [],
    logos: [],
    detail: {
      points: [
        "Available now for AI engineering roles: applied GenAI, agents and harnesses, retrieval, evals.",
        "Remote, or ready to relocate.",
      ],
      links: [
        { href: "#connect", label: "Write to me" },
        { href: "/resume.pdf", label: "Résumé (PDF)" },
      ],
    },
  },
];
