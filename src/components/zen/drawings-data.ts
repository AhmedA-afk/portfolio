// My pencil drawings (Pinterest board "sketches"), photographed. Titles are what each one is from, as I named them;
// the order is my own ranking, best first.

export type Drawing = {
  id: string;
  /** what it's from */
  title: string;
  /** who's in it, where it's someone in particular */
  who?: string;
  note?: string;
  w: number;
  h: number;
};

export const src = (id: string) => `/zenith/sketches/${id}.jpg`;
/** lighter copies for the wall (the close-up loads the full photo) */
export const wallSrc = (id: string) => `/zenith/sketches/wall/${id}.webp`;

/** The best of them, with a chapter of its own. */
export const kazuha: Drawing = {
  id: "kazuha",
  title: "Genshin Impact",
  who: "Kaedehara Kazuha",
  note: "The fox mask raised, maple leaves on the sleeves, the sword at rest.",
  w: 1101,
  h: 1600,
};

/** The five I'd show anyone: shown big, on the handscroll. */
export const favourites: Drawing[] = [
  { id: "hill", title: "5 Centimeters per Second", w: 1600, h: 1100 },
  { id: "railing", title: "Your Name", w: 1600, h: 863 },
  { id: "silver", title: "Violet Evergarden", who: "Violet", w: 901, h: 732 },
  { id: "panels", title: "I Want to Eat Your Pancreas", w: 1600, h: 1164 },
  { id: "gaze", title: "Violet Evergarden", who: "Her eyes", w: 1600, h: 738 },
];

/** The rest of the sketchbook, still in my order. */
export const more: Drawing[] = [
  { id: "akatsuki", title: "Naruto", who: "The Uchihas", w: 1600, h: 1214 },
  { id: "ronin", title: "Boruto", w: 1063, h: 1600 },
  { id: "classmates", title: "Hyouka", w: 1600, h: 1237 },
  {
    id: "kaneki",
    title: "Tokyo Ghoul",
    who: "Ken Kaneki",
    note: "With his line written down the side.",
    w: 970,
    h: 729,
  },
  { id: "dish", title: "Death Note", w: 1600, h: 1066 },
  { id: "violet", title: "Violet Evergarden", who: "Violet", w: 811, h: 675 },
  { id: "kimono", title: "Genshin Impact", who: "Kamisato Ayaka", w: 786, h: 750 },
  { id: "grin", title: "Hyouka", who: "Houtarou Oreki", w: 1228, h: 1343 },
  { id: "power", title: "Chainsaw Man", who: "Power", w: 959, h: 1600 },
  { id: "six", title: "Tokyo Ghoul", w: 1600, h: 1326 },
  { id: "profile", title: "The Girl Who Leapt Through Time", w: 887, h: 1520 },
];

export const all = [kazuha, ...favourites, ...more];
