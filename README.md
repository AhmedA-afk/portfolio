# ahmedansari.me

Ahmed Raza Ansari's site: one person, two sides.

- **`/`**: the chooser. Hold a button to enter a side.
- **`/ahmed`**: the technical side, drawn as an engineering sheet set: the journey, ReticulOS (the flagship), the agent
  stack and datasheets, essays, and a request-composer for contact.
- **`/zenith`**: the creative side, one night from dusk to dawn: Kazuha drawing herself, the sketchbook, a month of
  poems, the bookshelf, a night radio, the frames that stay, a replayed chess game, and letters.
- **Zenbot**: the small robot on both sides. It answers questions about Ahmed, from Gemini when a key is set and from
  its offline brain when not.

Next.js (app router), React, GSAP and Lenis, three.js (loaded lazily on Zenith), CSS modules. Deployed by Vercel from
`main`.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint
```

Environment (`.env.local`, and in Vercel for production):

| Variable | What it does |
| --- | --- |
| `GOOGLE_API_KEY` (or `GEMINI_API_KEY`) | Zenbot's cloud brain. Without it, Zenbot answers from `brain.ts`. |
| `ZENBOT_MODEL` | Optional. Defaults to `gemini-4-hydrogen`; `gemini-flash-latest` is the fallback. |

## Where things live

| To change | Edit |
| --- | --- |
| The chooser's copy | `src/components/sides/content.ts` |
| Journey stops and their detail sheets | `src/components/tech/journey-data.ts` |
| ReticulOS section (screens: `public/reticulos/`) | `src/components/tech/flagship.tsx` |
| Agent stack layers, project datasheets | `src/components/tech/agent-stack.tsx`, `expertise-data.ts` |
| Essays | `src/components/tech/writing.tsx` |
| FAQ (shown as "General notes" and given to search engines) | `src/components/tech/faq.ts` |
| Organisation logos | `public/logos/` and its `manifest.json` (read by `src/components/logos.ts`) |
| Sketches, poems, books, playlists, frames, chess, creative links | `src/components/zenith/zenith-data.ts` (images in `public/zenith/`) |
| What Zenbot knows (cloud) | `src/lib/zenbot-knowledge.md` |
| What Zenbot says offline | `src/components/zenbot/brain.ts` |
| The eight secrets and their tally | `src/lib/secrets.ts` |
| Sounds (made with ElevenLabs) | `public/audio/` |
| Titles, descriptions, structured data | `src/app/layout.tsx` and `src/app/(site)/*/page.tsx` |
| Share cards | `src/app/opengraph-image.jpg`, `src/app/(site)/{ahmed,zenith}/opengraph-image.jpg` (+ `.alt.txt`) |
| Facts for language models | `public/llms.txt`, `public/llms-full.txt` |

The share cards were generated from code; the generators are in git history (`git show 1b1e0f0:src/app/opengraph-image.tsx`).

## Secrets

Press <kbd>Z</kbd> anywhere for Zenbot. The rest are for visitors to find; `src/lib/secrets.ts` lists them.

The older site still answers at `/about`, `/projects`, `/blogs`, `/docs`, `/resume` and `/classic` (kept for old links,
out of the search index).
