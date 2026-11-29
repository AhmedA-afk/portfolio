import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ogFont } from "@/lib/og-font";

export const alt =
  "Ahmed Raza Ansari: two sides. Ahmed, the AI engineer, and Zenith, the creative.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NAMES = "AHMEDZENITH";
const SMALL =
  "SIDE A · TECHNICAL SIDE B · CREATIVE AI ENGINEER · FOUNDER OF RETICULOS AHMEDANSARI.ME TWO SIDES · CHOOSE ONE";
const SERIF = "Sketches, poems, books, chess.";

/** The home page's share card: the two halves of the chooser, with the seam's star between them. */
export default async function Image() {
  const art = await readFile(
    join(process.cwd(), "public/media/sides/zenith.png"),
  );
  const [display, mono, serif] = await Promise.all([
    ogFont("Archivo:wght@800", NAMES),
    ogFont("JetBrains+Mono:wght@500", SMALL),
    ogFont("Newsreader:ital,wght@1,400", SERIF),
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
  ];

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
      }}
    >
      {/* side A: graph paper */}
      <div
        style={{
          width: 600,
          height: 630,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "52px 48px",
          background: "#efecf7",
          color: "#15111d",
          backgroundImage:
            "linear-gradient(rgba(21,17,29,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(21,17,29,0.07) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 12,
            fontFamily: "Mono",
            fontSize: 18,
            letterSpacing: 3,
          }}
        >
          <span
            style={{
              background: "#15111d",
              color: "#fff",
              padding: "4px 10px",
            }}
          >
            SIDE A
          </span>
          <span style={{ color: "#6a4cff" }}>TECHNICAL</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontFamily: "Archivo",
              fontSize: 136,
              lineHeight: 0.86,
              letterSpacing: -5,
            }}
          >
            AHMED
          </div>
          <div
            style={{
              fontFamily: "Mono",
              fontSize: 19,
              letterSpacing: 2,
              marginTop: 22,
              color: "#5b5470",
            }}
          >
            AI ENGINEER · FOUNDER OF RETICULOS
          </div>
        </div>
        <div
          style={{
            fontFamily: "Mono",
            fontSize: 17,
            letterSpacing: 2,
            color: "#6a4cff",
          }}
        >
          AHMEDANSARI.ME
        </div>
      </div>

      {/* side B: the night, with his illustration */}
      <div
        style={{
          width: 600,
          height: 630,
          display: "flex",
          position: "relative",
          background: "#0e0a16",
        }}
      >
        <img
          src={`data:image/png;base64,${art.toString("base64")}`}
          width={600}
          height={630}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            objectFit: "cover",
            objectPosition: "30% 25%",
          }}
          alt=""
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 600,
            height: 630,
            display: "flex",
            background:
              "linear-gradient(to top, rgba(14,10,22,0.95), rgba(14,10,22,0.25) 60%, rgba(14,10,22,0.4))",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 48,
            right: 48,
            top: 52,
            bottom: 52,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            alignItems: "flex-end",
            color: "#f2eeff",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 12,
              fontFamily: "Mono",
              fontSize: 18,
              letterSpacing: 3,
            }}
          >
            <span style={{ color: "#a98cff" }}>CREATIVE</span>
            <span
              style={{
                background: "#f2eeff",
                color: "#0e0a16",
                padding: "4px 10px",
              }}
            >
              SIDE B
            </span>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
            }}
          >
            <div
              style={{
                fontFamily: "Archivo",
                fontSize: 128,
                lineHeight: 0.86,
                letterSpacing: -4,
              }}
            >
              ZENITH
            </div>
            <div
              style={{
                fontFamily: "Serif",
                fontStyle: "italic",
                fontSize: 30,
                marginTop: 18,
                color: "#c4b8e6",
              }}
            >
              {SERIF}
            </div>
          </div>
          <div
            style={{
              fontFamily: "Mono",
              fontSize: 17,
              letterSpacing: 2,
              color: "#a98cff",
            }}
          >
            TWO SIDES · CHOOSE ONE
          </div>
        </div>
      </div>

      {/* the seam and its star */}
      <div
        style={{
          position: "absolute",
          left: 599,
          top: 0,
          width: 2,
          height: 630,
          background: "#6a4cff",
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 568,
          top: 283,
          width: 64,
          height: 64,
          borderRadius: 32,
          background: "#6a4cff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="40" height="40" viewBox="0 0 40 40">
          <path
            d="M20 2 L22.4 17.6 L38 20 L22.4 22.4 L20 38 L17.6 22.4 L2 20 L17.6 17.6 Z"
            fill="#ffffff"
          />
        </svg>
      </div>
    </div>,
    { ...size, fonts },
  );
}
