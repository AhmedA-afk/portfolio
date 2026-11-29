"use client";

import { useEffect, useState } from "react";

const fmt = () =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

/** The time in Ahmedabad, live. Rendered after mount so the server and the browser agree. */
export function LocalTime({ className }: { className?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tickOnce = () => setTime(fmt());
    const first = window.setTimeout(tickOnce, 0);
    const timer = window.setInterval(tickOnce, 20_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <time className={className} suppressHydrationWarning>
      {time ?? "--:--"} IST
    </time>
  );
}
