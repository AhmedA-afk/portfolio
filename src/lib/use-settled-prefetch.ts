import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Prefetches routes once the page has settled (four seconds after its load event) instead of on arrival, so the
 * fetch never competes with the page's own art and fonts on a slow connection. Pair it with a prefetch on intent
 * (hover, focus) for anything a visitor might reach sooner.
 */
export function useSettledPrefetch(...hrefs: string[]) {
  const router = useRouter();
  const key = hrefs.join(" ");
  useEffect(() => {
    let t = 0;
    const settle = () => {
      t = window.setTimeout(() => {
        for (const href of key.split(" ")) router.prefetch(href);
      }, 4000);
    };
    if (document.readyState === "complete") settle();
    else window.addEventListener("load", settle, { once: true });
    return () => {
      window.removeEventListener("load", settle);
      window.clearTimeout(t);
    };
  }, [key, router]);
}
