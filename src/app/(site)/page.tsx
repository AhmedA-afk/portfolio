import type { Metadata } from "next";
import { SideSelect } from "@/components/sides/side-select";

export const metadata: Metadata = {
  title: "Ahmed Ansari · Choose a side",
  description:
    "Two sides of one person. Ahmed, the technical side: AI engineer and maker of ReticulOS. Zenith, the creative side: poems, sketches, books and games.",
};

export default function Home() {
  return (
    <main>
      <h1 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        Ahmed Raza Ansari: choose the technical side (Ahmed) or the creative side (Zenith)
      </h1>
      <SideSelect />
    </main>
  );
}
