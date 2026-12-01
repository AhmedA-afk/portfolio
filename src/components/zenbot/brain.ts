import { secretsProgress } from "@/lib/secrets";
// Zenbot's offline brain: what it can still say when the cloud brain is unreachable (no key, a quota, no network).
// Short, in character, and only facts from src/lib/zenbot-knowledge.md.

export type Gesture =
  "spin" | "wave" | "nod" | "dance" | "love" | "wink" | "think" | "shock";

type Rule = { test: RegExp; say: string[]; g?: Gesture };

const RULES: Rule[] = [
  {
    test: /\b(hi|hello|hey|yo|sup|namaste|hola)\b/i,
    say: [
      "Hi! I'm Zenbot, Ahmed's tiny sidekick. Ask me about his work, ReticulOS, or the sketches on the other side.",
    ],
    g: "wave",
  },
  {
    test: /tour|show me around|where (do|should) i (start|begin)|what can i do|what('s| is) (here|on this site)|guide me/i,
    say: [
      "Two sides! /ahmed is the engineer: his journey, ReticulOS, the agent stack, essays. /zenith is his sketchbook: a painting that draws itself, Kazuha in pencil, the drawings, poems, books, playlists, games and a real chess game. Start with whichever you're curious about. I'll tag along.",
      "Quick tour: /ahmed for the AI engineer (try ⌘K there), /zenith for the person (scroll slowly: things draw themselves). Or just ask me things. I know a lot. For a robot.",
    ],
    g: "wave",
  },
  {
    test: /where (is|does) he (live|based|from|work)|where('s| is) he\b|based in|location|time ?zone|which city|relocat/i,
    say: [
      "He's in Ahmedabad, India (UTC+5:30). After two years at Motadata he's building ReticulOS and is available now: remote works, and he's ready to relocate for the right role.",
    ],
    g: "nod",
  },
  {
    test: /barrel roll|do a flip|spin/i,
    say: [
      "Wheee! *does a barrel roll* Okay. I'm dizzy. Perfectly zen, but dizzy.",
    ],
    g: "spin",
  },
  {
    test: /secret|easter egg|hidden/i,
    say: [
      "Psst: press Z to hide me (rude), try the Konami code (fun), and on Zenith, light the lantern in the first painting yourself.",
      "On the technical side, press ⌘K (or /) and type sudo. On Zenith, catch one of Kazuha's maple leaves on the wind. I didn't tell you.",
      "Watch the chess game on Zenith all the way to the end. Checkmate counts. Also: ⌘K. Try coffee.",
      "The lantern on Zenith's first painting. Click it. That's all I'm saying.",
    ],
    g: "wink",
  },
  {
    test: /who are you|what are you|your name|zenbot/i,
    say: [
      "I'm Zenbot: the little drone from Ahmed's illustration, now with opinions. I'm perfectly zen. Mostly. Except about chess.",
    ],
    g: "spin",
  },
  {
    test: /hire|hiring|available|availability|job|role|work with|contact|email|reach|resume|résumé|cv/i,
    say: [
      "He's available now for AI engineering roles, remote or ready to relocate. Write to ahmedansari.connect@gmail.com, and the résumé is at /resume.pdf.",
    ],
    g: "nod",
  },
  {
    test: /reticul|ret ai|ret agent|retty|flagship/i,
    say: [
      "ReticulOS is his flagship: a private desktop workspace where your notes, files and AI live together. Answers cite your own notes, embeddings run on the device, and Ret Agent asks before anything it can't undo. My cousin Retty the octopus lives there!",
    ],
    g: "dance",
  },
  {
    test: /relay|jev|typesafe|decision/i,
    say: [
      "Relay is a full IT service desk he built to show Jev, TypeSafe's new decision model, in real use: one decision runs through plain rules, an LLM and Jev side by side, with latency and cost for each. 201 backend tests, too.",
    ],
    g: "think",
  },
  {
    test: /motadata|itsm|assistant|red team|text.?to.?sql|work experience|experience|job history/i,
    say: [
      "At Motadata he built KBCC, the Knowledge Base Command Center: source code, documentation and his Functional Knowledge Map of the product, with agent tools on a four-server MCP layer (41 ITSM modules, ~500 tests), red-teamed a shipping LLM feature, and took Text-to-SQL from about 50% to 80%.",
    ],
    g: "nod",
  },
  {
    test: /skill|stack|tech|language|python|agent|rag|mcp|harness|eval/i,
    say: [
      "RAG and hybrid retrieval, agents and harnesses, MCP, evals and red teaming, mostly in Python and TypeScript. ReticulOS has his own agent harness: policy, hard rules, approvals and an audit on every tool call.",
    ],
    g: "think",
  },
  {
    test: /uniblock|blocker|ad ?block/i,
    say: [
      "Uniblock squeezes about 109,000 ad-blocking filters into about 13,000 Chrome rules, on your own device. Open source, too.",
    ],
  },
  {
    test: /lmversity|course|curriculum|learn|teach/i,
    say: [
      "LMVersity is his free AI-engineering curriculum: 33 tracks and around two thousand lessons, from LLM basics to production agents.",
    ],
  },
  {
    test: /sketch|draw|kazuha|art|genshin|pinterest/i,
    say: [
      "He draws in pencil, mostly anime. The best one is Kazuha from Genshin Impact: fox mask up, maple leaves on the sleeves. It draws itself on the Zenith side if you scroll slowly.",
    ],
    g: "love",
  },
  {
    test: /poem|poetry|write|apoetry/i,
    say: [
      'For a month he wrote a poem a day as @apoetry_aday. My favourite line: "Now why have you changed from a person to a poem?"',
    ],
    g: "love",
  },
  {
    test: /book|read|goodreads|kafka|nietzsche/i,
    say: [
      "61 books on his Goodreads shelf. Right now: Kafka on the Shore and Beyond Good and Evil. Heavy reading for a light robot like me.",
    ],
  },
  {
    test: /music|song|spotify|playlist/i,
    say: [
      "Twenty playlists on Spotify: songs from Japan, Korea, Malaysia, the Philippines and India, moods, a few years, and one just for Death Stranding. The Zenith side keeps them in a crate.",
    ],
    g: "dance",
  },
  {
    test: /chess|elo|rating|zenith1g/i,
    say: [
      "Chess! Okay, staying zen. He's zenith1g on chess.com: nearly two thousand rapid games. He also uses chess as his personal benchmark for AI models.",
    ],
    g: "shock",
  },
  {
    test: /anime|manga|game|movie|film/i,
    say: [
      "Tokyo Ghoul, Chainsaw Man, Violet Evergarden, Naruto, Demon Slayer, Edgerunners, Genshin, Death Stranding... the Zenith side has his games, with their art.",
    ],
  },
  {
    test: /study|college|degree|education|charusat|diploma|cgpa/i,
    say: [
      "B.Tech in Computer Science at CHARUSAT (CGPA 9.15), after a Diploma in IT from Lukhdhirji Engineering College (9.30).",
    ],
    g: "nod",
  },
  {
    test: /joke|funny|laugh/i,
    say: [
      "Why did the vector database break up with the keyword index? It wanted something with more depth. *beep*",
      "I tried to be fully zen once. Then someone said 'Kazuha'. Anyway.",
      "Ahmed asked me to fetch his notes. I said 'Retty, you have eight arms'. Retty said 'and nine things'.",
    ],
    g: "wink",
  },
  {
    test: /love you|cute|adorable|good bot/i,
    say: ["Stop, my visor is overheating. 🥹"],
    g: "love",
  },
  {
    test: /model|gpt|gemini|claude|llm are you|which ai/i,
    say: [
      "I'm a small robot with a big cloud brain, built by Ahmed. That's all I'm allowed to say. *zips visor*",
    ],
    g: "wink",
  },
];

export function offlineAnswer(q: string): { text: string; g?: Gesture } {
  for (const r of RULES) {
    if (!r.test.test(q)) continue;
    const text = r.say[Math.floor(Math.random() * r.say.length)];
    // asked about secrets: say how many this visitor has found
    if (/secret|easter egg|hidden/i.test(q))
      return { text: `${text} ${secretsProgress()}`, g: r.g };
    return { text, g: r.g };
  }
  return {
    text: "My cloud brain is taking a nap, so I only know the basics right now. Try: ReticulOS, his work, hiring, the sketches, or chess.",
    g: "think",
  };
}

export const SUGGESTIONS = [
  "What is ReticulOS?",
  "Is Ahmed available?",
  "What did he build at Motadata?",
  "Show me his best sketch",
  "Tell me a joke",
];

/** pull a {{gesture}} tag out of a reply */
export function splitGesture(text: string): { text: string; g?: Gesture } {
  const m = text.match(/\{\{(spin|wave|nod|dance|love|wink|think|shock)\}\}/);
  return {
    text: text.replace(/\s*\{\{[a-z]+\}\}\s*/g, " ").trim(),
    g: (m?.[1] as Gesture) ?? undefined,
  };
}
