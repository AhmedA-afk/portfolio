import "./site.css";
import { LazyZenbot } from "@/components/zenbot/lazy-zenbot";
import { ConsoleHello } from "@/components/console-hello";
import { OffscreenPause } from "@/components/offscreen-pause";
import { PerfTier } from "@/components/perf-tier";

/** The new site: the chooser and the two sides. Zenbot, Ahmed's sidekick, floats over both sides. */
export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {children}
      <LazyZenbot />
      <ConsoleHello />
      <OffscreenPause />
      <PerfTier />
    </>
  );
}
