import type { Metadata } from "next";
import { SideSelect } from "@/components/sides/side-select";

export const metadata: Metadata = {
  title: {
    absolute: "Ahmed Raza Ansari · AI engineer and founder of ReticulOS",
  },
  description:
    "Two sides of one person. Ahmed, the technical side: AI engineer building agents, retrieval and ReticulOS. Zenith, the creative side: sketches, poems, books, music and chess. Choose a side.",
};

export default function Home() {
  return (
    <main>
      <h1
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clip: "rect(0 0 0 0)",
        }}
      >
        Ahmed Raza Ansari: choose the technical side (Ahmed) or the creative
        side (Zenith)
      </h1>
      <SideSelect />
    </main>
  );
}
