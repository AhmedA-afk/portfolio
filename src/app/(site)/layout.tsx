import "./site.css";
import { Zenbot } from "@/components/zenbot/zenbot";

/** The new site: the chooser and the two sides. Zenbot, Ahmed's sidekick, floats over both sides. */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {children}
      <Zenbot />
    </>
  );
}
