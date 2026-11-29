// The creative side (Zenith), laid out as a book. Facts from Portfolio/profile/
// (Linktree, Goodreads, the GitHub profile README, Instagram @apoetry_aday, Chess.com zenith1g).

export const cover = {
  title: "Zenith",
  side: "Creative",
  tagline: "Read. Write. Sketch. Play.",
  notes: ["a poem a day", "61 books & counting", "zenith1g"],
};

/** his own line, from his GitHub profile README */
export const epigraph = {
  text: "Classics and sci-fi. Poetry and sketches. Another game of chess.",
  source: "from my README",
};

export const chapters = [
  { id: "poetry", n: "i", title: "Poetry", page: 3 },
  { id: "reading", n: "ii", title: "Reading", page: 9 },
  { id: "play", n: "iii", title: "Sketches & games", page: 15 },
  { id: "letters", n: "iv", title: "Letters", page: 21 },
];

export const reading = {
  count: 61,
  rated: 19,
  now: [
    { title: "Kafka on the Shore", author: "Haruki Murakami", tone: "#2f3e5c" },
    { title: "Beyond Good and Evil", author: "Friedrich Nietzsche", tone: "#5c2f36" },
  ],
};

export const links = {
  poems: { href: "https://www.instagram.com/apoetry_aday/", label: "@apoetry_aday" },
  goodreads: { href: "https://www.goodreads.com/ahmedxansari", label: "Goodreads" },
  chess: { href: "https://www.chess.com/member/zenith1g", label: "zenith1g" },
  spotify: { href: "https://open.spotify.com/user/31p4kwi3qumxsh4mnseblao7cdlu", label: "Spotify" },
  instagram: { href: "https://www.instagram.com/howahmedyourmother/", label: "@howahmedyourmother" },
};

export const email = "ahmedansari.connect@gmail.com";

/** an opening, sketched: the Giuoco Piano */
export const opening: [from: string, to: string, san: string][] = [
  ["e2", "e4", "e4"],
  ["e7", "e5", "e5"],
  ["g1", "f3", "Nf3"],
  ["b8", "c6", "Nc6"],
  ["f1", "c4", "Bc4"],
  ["f8", "c5", "Bc5"],
  ["c2", "c3", "c3"],
  ["g8", "f6", "Nf6"],
];
