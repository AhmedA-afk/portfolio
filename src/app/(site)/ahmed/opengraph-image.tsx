import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ogFont } from "@/lib/og-font";

export const alt =
  "Ahmed Raza Ansari, AI engineer: the technical side of ahmedansari.me";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TITLE = "AHMED";
const LINE = "Doing AI before AI does me.";
const SMALL = "SIDE A · TECHNICAL AI ENGINEER · AHMEDABAD ahmedansari.me/ahmed";

export default async function Image() {
  const art = await readFile(
    join(process.cwd(), "public/media/sides/ahmed.png"),
  );
  const [display, body] = await Promise.all([
    ogFont("Archivo:wght@800", TITLE + LINE),
    ogFont("JetBrains+Mono:wght@500", SMALL),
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
    ...(body
      ? [
          {
            name: "Mono",
            data: body,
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
        background: "#efecf7",
        color: "#15111d",
        padding: "56px 64px",
        backgroundImage:
          "linear-gradient(rgba(21,17,29,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(21,17,29,0.07) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
          marginRight: 36,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontFamily: "Mono",
            fontSize: 20,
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
              fontSize: 178,
              lineHeight: 0.86,
              letterSpacing: -6,
            }}
          >
            {TITLE}
          </div>
          <div
            style={{
              fontFamily: "Archivo",
              fontSize: 44,
              marginTop: 26,
              letterSpacing: -1,
            }}
          >
            {LINE}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: 28,
            fontFamily: "Mono",
            fontSize: 18,
            letterSpacing: 2,
            color: "#5b5470",
          }}
        >
          <span>AI ENGINEER · AHMEDABAD</span>
          <span style={{ color: "#6a4cff" }}>ahmedansari.me/ahmed</span>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          width: 360,
          height: 518,
          background: "#1a1326",
          overflow: "hidden",
        }}
      >
        <img
          src={`data:image/png;base64,${art.toString("base64")}`}
          width={360}
          height={518}
          style={{ objectFit: "cover", objectPosition: "50% 20%" }}
          alt=""
        />
      </div>
    </div>,
    { ...size, fonts },
  );
}
