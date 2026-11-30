"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Pauses the CSS animations of every section and footer more than a screen away from the viewport (site.css pauses
 * anything under [data-offscreen]). A looping animation on a property the GPU can't take over (a dash, a background,
 * anything inside an SVG) otherwise restyles and repaints every frame wherever it is on the page.
 */
export function OffscreenPause() {
  const path = usePathname();
  useEffect(() => {
    let io: IntersectionObserver | null = null;
    // after the page's first render, so its sections exist
    const t = window.setTimeout(() => {
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) e.target.removeAttribute("data-offscreen");
            else e.target.setAttribute("data-offscreen", "");
          }),
        { rootMargin: "100% 0px 100% 0px" },
      );
      document.querySelectorAll("main section, main > *, footer").forEach((el) => io!.observe(el));
    }, 400);
    return () => {
      window.clearTimeout(t);
      io?.disconnect();
      document.querySelectorAll("[data-offscreen]").forEach((el) => el.removeAttribute("data-offscreen"));
    };
  }, [path]);
  return null;
}
