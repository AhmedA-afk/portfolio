// Zenith, the creative side: one night, dusk to dawn. Every fact here traces to Ahmed's own accounts
// (Pinterest boards, @apoetry_aday, Goodreads, Spotify "Zenith", chess.com zenith1g, X @Ahmed1Ansari), gathered
// 30 Nov 2026 and noted in Portfolio/research-content.md.

/** The night, hour by hour: where each chapter sits on the clock. */
export const hours = {
  dusk: "19:00",
  sketches: "21:00",
  poems: "23:00",
  books: "01:00",
  music: "02:00",
  frames: "03:00",
  chess: "05:00",
  dawn: "06:30",
};

export const links = {
  pinterest: {
    href: "https://in.pinterest.com/ahmed1ansari/",
    label: "Pinterest",
    handle: "ahmed1ansari",
  },
  instagram: {
    href: "https://www.instagram.com/howahmedyourmother/",
    label: "Instagram",
    handle: "@howahmedyourmother",
  },
  poetry: {
    href: "https://www.instagram.com/apoetry_aday/",
    label: "Poetry",
    handle: "@apoetry_aday",
  },
  spotify: {
    href: "https://open.spotify.com/user/31p4kwi3qumxsh4mnseblao7cdlu",
    label: "Spotify",
    handle: "Zenith",
  },
  goodreads: {
    href: "https://www.goodreads.com/ahmedxansari",
    label: "Goodreads",
    handle: "ahmedxansari",
  },
  chess: {
    href: "https://www.chess.com/member/zenith1g",
    label: "chess.com",
    handle: "zenith1g",
  },
};

export const email = "ahmedansari.connect@gmail.com";

// ------------------------------------------------------------------ sketches (Pinterest board "sketches")

export type Sketch = {
  id: string;
  title: string;
  note: string;
  w: number;
  h: number;
};

/** The centrepiece. */
export const kazuha: Sketch = {
  id: "kazuha",
  title: "Kaedehara Kazuha",
  note: "Genshin Impact fan art, graphite on paper: the fox mask raised, maple leaves on the sleeves, the sword at rest.",
  w: 1032,
  h: 1500,
};

/** The rest of the board, in the order they hang on the wall. Titles name the character where it's clear. */
export const sketches: Sketch[] = [
  {
    id: "kaneki",
    title: "Ken Kaneki",
    note: "Tokyo Ghoul, with his line written down the side.",
    w: 970,
    h: 729,
  },
  {
    id: "violet",
    title: "Violet Evergarden",
    note: "Ribbons in her hair, the brooch at her collar.",
    w: 811,
    h: 675,
  },
  {
    id: "hill",
    title: "Two on a hill",
    note: "Dusk, wind in the grass, two figures walking.",
    w: 1100,
    h: 756,
  },
  {
    id: "akatsuki",
    title: "Akatsuki",
    note: "Naruto: the whole crew in one frame.",
    w: 1100,
    h: 835,
  },
  {
    id: "power",
    title: "Power",
    note: 'Chainsaw Man. Labelled "Most recent" in the sketchbook.',
    w: 660,
    h: 1100,
  },
  {
    id: "railing",
    title: "Railing",
    note: "A boy, a railing and a very big sky.",
    w: 1100,
    h: 593,
  },
  {
    id: "classmates",
    title: "Classmates",
    note: "Four friends, one photo.",
    w: 1100,
    h: 850,
  },
  {
    id: "ronin",
    title: "Ronin",
    note: "A blade, drawn in one long line.",
    w: 731,
    h: 1100,
  },
  {
    id: "panels",
    title: "Panels",
    note: "A manga page, three panels.",
    w: 1100,
    h: 800,
  },
  { id: "gaze", title: "Gaze", note: "One eye, close.", w: 1100, h: 508 },
  { id: "grin", title: "Grin", note: "Mid-laugh.", w: 1006, h: 1100 },
  { id: "six", title: "Six", note: "One face, five shadows.", w: 1100, h: 911 },
  {
    id: "kimono",
    title: "Kimono",
    note: "A smile and two ribbons.",
    w: 786,
    h: 750,
  },
  {
    id: "profile",
    title: "Profile",
    note: "Short hair, collar up.",
    w: 642,
    h: 1100,
  },
  {
    id: "dish",
    title: "Satellite",
    note: "A dish, listening.",
    w: 733,
    h: 1100,
  },
  {
    id: "silver",
    title: "Silver",
    note: "Long hair, soft eyes.",
    w: 901,
    h: 732,
  },
];

// ------------------------------------------------------------------ poems (@apoetry_aday)

export type Poem = {
  id: string;
  title: string;
  titled: boolean;
  lines: string[];
  handle: string;
};

/** Untitled poems go by their first line, as untitled poems do. */
export const poems: Poem[] = [
  {
    id: "pivot",
    title: "Pivot",
    titled: true,
    handle: "@apoetry_aday",
    lines: [
      "you romanticised your sadness and",
      "I tried to keep up with madness",
      "I saw a rose but you admired your thorns",
      "betraying yourself of happiness, glorifying all sorrows",
      "You were a point encircling which I would pivot",
      "Now why have you changed from a person to a poem?",
    ],
  },
  {
    id: "genre",
    title: "Genre",
    titled: true,
    handle: "@apoetry_aday",
    lines: [
      "Our lives on those times were like",
      "different genres playing at the same time",
      "highs with cyberpunk themed tragedy",
      "calms like the 90s hitting the soft melody",
      "playing a lovesong for those rose tinted clouds,",
      "went through those monoscaled muffled shouts",
      "perhaps it didn't appease the watchers as pleasant",
      "that is we were nothing but a fleeting moment",
    ],
  },
  {
    id: "young",
    title: "In the past you belong",
    titled: false,
    handle: "@apoetry_aday",
    lines: [
      "In the past you belong, In the future I wanted you",
      "Curious of what do you do",
      "with my memories captured within you",
      "Do I sometimes come out with a slip of tongue",
      "or locked away, only I am that is hung?",
      "clicked the pictures of the stars we were among",
      "all that we were, we were young",
    ],
  },
  {
    id: "etched",
    title: "Why is that I wouldn't think twice",
    titled: false,
    handle: "@apoetry_aday",
    lines: [
      "Why is that I wouldn't think twice",
      "before running to you, there they are,",
      "the brightest flames of hell",
      "burnt the sketch that you wanted the most",
      "yet you're etched deep within,",
      "where is the end to that?",
    ],
  },
  {
    id: "eyes",
    title: "Her Brown Eyes",
    titled: true,
    handle: "@ahmedxansari",
    lines: [
      "Her brown eyes in the sunlight",
      "like a honey dew, a gentle warmth or",
      "an invigorating coffee full of care",
      "bright as her soul, sometimes",
      "anguished, but not without a sparkle",
      "drawn like a moth to those fiery brown eyes.",
      "Her brown eyes, I wonder if",
      "its only purpose is to mesmerize.",
    ],
  },
  {
    id: "pieces",
    title: "longing for a meaning in the meaningless",
    titled: false,
    handle: "@apoetry_aday",
    lines: [
      "longing for a meaning in the meaningless",
      "hiding myself from the despair not to say I was sinless",
      "you said that broken glass cannot be fixed, but",
      "you failed to see those scatterings were the",
      "pieces of my feelings",
    ],
  },
  {
    id: "bubble",
    title: "driven to find the right words",
    titled: false,
    handle: "@apoetry_aday",
    lines: [
      "driven to find the right words, correct and subtle",
      "all that comes out aren't words but a bubble",
      "I looked at you like you were a scarlet shadow",
      "like a worrisome kid who'd just seen a rainbow",
      "a caressing tulip rich in color you were",
      "wanted all for me, none to share",
    ],
  },
];

/** The project ran for a month: a poem a day. */
export const poemNights = 31;

// ------------------------------------------------------------------ books (Goodreads: 61 on the shelf)

export type Book = {
  title: string;
  author: string;
  /** spine design */
  h: number; // height, % of the shelf
  w: number; // thickness, px at desktop
  bg: string;
  ink: string;
  face: "serif" | "sans" | "mono" | "slab" | "jp";
  mark?: string; // a small glyph on the spine
  sub?: string; // a second line: original title, volume
  reading?: boolean;
};

export const books: Book[] = [
  {
    title: "The Prophet",
    author: "Kahlil Gibran",
    h: 82,
    w: 34,
    bg: "#1f4e5a",
    ink: "#e9c77b",
    face: "serif",
    mark: "✶",
  },
  {
    title: "The Time Machine",
    author: "H. G. Wells",
    h: 90,
    w: 40,
    bg: "#b5642f",
    ink: "#f6e7cf",
    face: "slab",
    mark: "⧖",
  },
  {
    title: "Sylvia Plath",
    author: "Poems",
    h: 76,
    w: 30,
    bg: "#efe6d4",
    ink: "#b3261e",
    face: "serif",
    mark: "❦",
  },
  {
    title: "Tokyo Ghoul",
    author: "Sui Ishida",
    h: 72,
    w: 36,
    bg: "#151217",
    ink: "#e0353d",
    face: "jp",
    sub: "東京喰種 · 1",
  },
  {
    title: "You've Reached Sam",
    author: "Dustin Thao",
    h: 86,
    w: 44,
    bg: "#8fb7d9",
    ink: "#1d2d44",
    face: "sans",
    mark: "☎",
  },
  {
    title: "Kafka on the Shore",
    author: "Haruki Murakami",
    h: 95,
    w: 52,
    bg: "#2b2f6b",
    ink: "#f2eefc",
    face: "jp",
    sub: "海辺のカフカ",
    mark: "🐈",
    reading: true,
  },
  {
    title: "Beyond Good and Evil",
    author: "Friedrich Nietzsche",
    h: 88,
    w: 38,
    bg: "#2a2a2a",
    ink: "#d8d3c8",
    face: "mono",
    sub: "Jenseits von Gut und Böse",
    reading: true,
  },
];

export const shelf = {
  total: 61,
  read: 20,
  reading: 2,
  toRead: 17,
  owned: 22,
  genres: [
    "Art",
    "Classics",
    "Non-fiction",
    "Philosophy",
    "Poetry",
    "Psychology",
    "Romance",
    "Young adult",
  ],
};

// ------------------------------------------------------------------ music (Spotify "Zenith", 20 public playlists)

export type Playlist = { id: string; name: string };

export const playlists: Playlist[] = [
  {
    id: "5NrrMlUoNsQTg0juIZSSGl",
    name: "Reason I keep falling in love with Anime again and again",
  },
  { id: "0ejtur5Bs5fJHYG2tUVPaj", name: "Death Stranding" },
  { id: "0JegLSP0seU8ZulnhBKTcR", name: "Japanese" },
  { id: "3i5mCsNvIjhpRLfzzFfqmS", name: "Korean" },
  { id: "7n68usYXIqhAuywVMo5GX3", name: "Malaysian" },
  { id: "0klK3y5YQlQUTcCkl5qYkc", name: "Filipino" },
  { id: "7sXBd6bMn3zdwDlsWzSe0R", name: "Indian" },
  { id: "110LM9nA1ICaAFu6aSvC2C", name: "Reading" },
  { id: "6Tqb84B2RRnTLXcCpD6kSm", name: "Wrench the heart dry" },
  { id: "5MpSPflCoi8qPvl0w1bbDO", name: "The process called Moving On" },
  { id: "6xSod2S4x1qtMnhkTY5BUl", name: "Curated BGM" },
  { id: "4DOD2AWnYs72OIhhSQA0rV", name: "Mood Uplifters" },
  { id: "7oqn8ONOqUdJSImEjpmj7R", name: "narcc era" },
  { id: "2nTRfsGx7gncQVtawN4wL4", name: "Wreckkk" },
  { id: "2KC9qiSAuj8E369CuYtJHQ", name: "25 🦅" },
  { id: "6ZDNB0arh2QWEhAUCOWHLT", name: "My 2024 Playlist in a Bottle" },
  { id: "6bsaW9q1wzzxw8UK1JaFAP", name: "Best of my '24" },
  { id: "69ouqQ2Y6DuKfKXiVkZFHy", name: "Songs I'll be listening in 2024" },
  { id: "1rVrMsL4jXoghdw6fuVRx3", name: "The daily playlist that was awesome" },
  { id: "7fJmqLWCCKfxThMVoH06qB", name: "[REDACTED]" },
];

// ------------------------------------------------------------------ frames: anime, manga, games, film

export type Frame = {
  title: string;
  kind: string;
  jp?: string;
  trace: string;
  sketch?: string;
};

/** Each one traces back to something he did: a drawing, a playlist, a post, a book. */
export const frames: Frame[] = [
  {
    title: "Genshin Impact",
    kind: "Game",
    jp: "原神",
    trace: "Drew Kazuha. The best one on the board.",
    sketch: "kazuha",
  },
  {
    title: "Tokyo Ghoul",
    kind: "Manga · anime",
    jp: "東京喰種",
    trace: "Drew Kaneki; volume 1 is on the shelf.",
    sketch: "kaneki",
  },
  { title: "Death Stranding", kind: "Game", trace: "Has its own playlist." },
  {
    title: "Violet Evergarden",
    kind: "Anime",
    jp: "ヴァイオレット・エヴァーガーデン",
    trace: "Drew Violet.",
    sketch: "violet",
  },
  {
    title: "Demon Slayer: Infinity Castle",
    kind: "Film",
    jp: "無限城編",
    trace: 'On X: "the frames they have are so cool".',
  },
  {
    title: "Chainsaw Man",
    kind: "Manga · anime",
    jp: "チェンソーマン",
    trace: "Drew Power, the latest in the sketchbook.",
    sketch: "power",
  },
  {
    title: "Cyberpunk: Edgerunners",
    kind: "Anime",
    trace: "Asks on X who's building the Blackwall.",
  },
  {
    title: "Naruto",
    kind: "Anime",
    jp: "ナルト",
    trace: "Drew the whole Akatsuki.",
    sketch: "akatsuki",
  },
  {
    title: "5 Centimeters per Second",
    kind: "Film",
    jp: "秒速5センチメートル",
    trace: 'His bio: "At what speed should I live to be able to see you?"',
  },
  {
    title: "Peak",
    kind: "Game",
    trace: 'On X: "Just finished peak and its PEAK!"',
  },
];

// ------------------------------------------------------------------ chess (chess.com zenith1g)

export const chess = {
  handle: "zenith1g",
  since: "April 2022",
  rapidGames: 1946,
  rapidWins: 960,
  rapidBest: 647,
  tacticsPeak: 1439,
  // a real game: rapid, 10 minutes, 11 Oct 2026, Caro-Kann, Ahmed as Black, won by checkmate on move 26
  game: {
    date: "11 Oct 2026",
    format: "Rapid · 10 min",
    side: "black" as const,
    opening: "Caro-Kann Defence",
    result: "Won by checkmate",
    url: "https://www.chess.com/game/live/185163048664",
    moves:
      "1. e4 c6 2. Qf3 d5 3. exd5 cxd5 4. Bb5+ Bd7 5. Qxd5 e6 6. Qxb7 Bxb5 7. Qxb5+ Nd7 8. Nf3 Bc5 9. d4 Bb6 10. Qd3 Ngf6 11. Ng5 O-O 12. Bf4 Re8 13. g4 e5 14. Bxe5 Nxe5 15. Qb3 Nexg4+ 16. Kd1 Qxd4+ 17. Nd2 Nxf2+ 18. Kc1 Nxh1 19. Qxf7+ Kh8 20. Ne6 Qg1+ 21. Nf1 Qxf1+ 22. Kd2 Qf2+ 23. Kd1 Qf3+ 24. Kd2 Be3+ 25. Kc3 Rac8+ 26. Kd3 Nf2#",
  },
  // from his X
  quote:
    "Chess is my personal benchmark. Adapting on the fly, making strategies and counter-strategies: high-level and low-level design both apply.",
};
