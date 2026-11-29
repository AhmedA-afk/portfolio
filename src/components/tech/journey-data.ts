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
};

export const journeyIntro = {
  label: "Journey",
  // his own line, from his X bio
  lines: ["Doing AI", "before AI", "does me."],
  about:
    "I’m Ahmed Raza Ansari, an AI engineer in Ahmedabad. Two years shipping LLM systems in production, and now building ReticulOS on my own.",
  status: "Available now · remote or relocation",
};

/** where the build lane branches off, and where the learn lane merges back into it */
export const branchAt = "trionic";
export const mergeAt = "motadata";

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
    line: "A multi-user AI assistant with a four-server MCP tool layer, the red team on a shipping LLM feature, and an AI programme for about 200 people.",
    facts: [
      ["41", "ITSM modules"],
      ["~500", "tests"],
      ["25/40", "use cases broken"],
    ],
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
  },
];
