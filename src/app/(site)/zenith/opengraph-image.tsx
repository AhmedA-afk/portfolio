import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ogFont } from "@/lib/og-font";

export const alt =
  "Zenith, the creative side of Ahmed Raza Ansari: poems, books, sketches and chess";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TITLE = "ZENITH";
const LINE = "Read. Write. Sketch. Play.";
const SMALL = "SIDE B the creative side ahmedansari.me/zenith";

export default async function Image() {
  const art = await readFile(
    join(process.cwd(), "public/media/sides/zenith.png"),
  );
  const [display, serif, mono] = await Promise.all([
    ogFont("Archivo:wght@800", TITLE),
    ogFont("Newsreader:ital,wght@1,400", LINE + SMALL),
    ogFont("JetBrains+Mono:wght@500", SMALL.toUpperCase()),
  ]);
  const fonts = [
    ...(display
      ? [
          {
            name: "Archivo",
            data: display,
            weight: 800 as const,
            style: "normal" as const,
          },
        ]
      : []),
    ...(serif
      ? [
          {
            name: "Serif",
            data: serif,
            weight: 400 as const,
            style: "italic" as const,
          },
        ]
      : []),
    ...(mono
      ? [
          {
            name: "Mono",
            data: mono,
            weight: 500 as const,
            style: "normal" as const,
          },
        ]
      : []),
  ];

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: "#0e0a16",
        color: "#f4f0ff",
      }}
    >
      <img
        src={`data:image/png;base64,${art.toString("base64")}`}
        width={1200}
        height={630}
        style={{
          position: "absolute",
          inset: 0,
          objectFit: "cover",
          objectPosition: "50% 35%",
        }}
        alt=""
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          backgroundImage:
            "linear-gradient(to top, rgba(14,10,22,0.96) 0%, rgba(14,10,22,0.45) 45%, rgba(14,10,22,0.15) 75%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 64,
          right: 64,
          bottom: 54,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span
            style={{
              fontFamily: "Mono",
              fontSize: 18,
              letterSpacing: 3,
              background: "#f2eeff",
              color: "#221a14",
              padding: "4px 10px",
            }}
          >
            SIDE B
          </span>
          <span
            style={{
              fontFamily: "Serif",
              fontStyle: "italic",
              fontSize: 28,
              color: "#c4b8e6",
            }}
          >
            the creative side
          </span>
        </div>
        <div
          style={{
            fontFamily: "Archivo",
            fontSize: 220,
            lineHeight: 0.84,
            letterSpacing: -9,
            marginTop: 10,
          }}
        >
          {TITLE}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginTop: 18,
          }}
        >
          <span
            style={{
              fontFamily: "Serif",
              fontStyle: "italic",
              fontSize: 44,
              color: "#c4b8e6",
            }}
          >
            {LINE}
          </span>
          <span
            style={{
              fontFamily: "Serif",
              fontStyle: "italic",
              fontSize: 26,
              color: "#a98cff",
            }}
          >
            ahmedansari.me/zenith
          </span>
        </div>
      </div>
    </div>,
    { ...size, fonts },
  );
}
