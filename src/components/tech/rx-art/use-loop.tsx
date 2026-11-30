import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";

/**
 * A looping drawing that only runs while it's on screen. `build` fills a repeating GSAP timeline (and may set the
 * drawing's starting state); without motion nothing is built and the drawing shows its finished state from the markup.
 */
export function useLoop(
  root: RefObject<SVGSVGElement | HTMLElement | null>,
  build: (tl: gsap.core.Timeline, q: (sel: string) => Element[], el: Element) => void,
  { repeatDelay = 0.6 }: { repeatDelay?: number } = {},
) {
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const q = (sel: string) => Array.from(el.querySelectorAll(sel));
      const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay, defaults: { ease: "power3.out" } });
      build(tl, q, el);
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) tl.play();
          else tl.pause();
        },
        { threshold: 0.25 },
      );
      io.observe(el);
      return () => io.disconnect();
    }, el);
    el.setAttribute("data-live", "");
    return () => {
      ctx.revert();
      el.removeAttribute("data-live");
    };
    // built once per mount, like an animation setup should be
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Text as one tspan per character, so it can be typed in. */
export function chars(text: string, className?: string) {
  return [...text].map((c, i) => (
    <tspan key={i} className={className}>
      {c}
    </tspan>
  ));
}
