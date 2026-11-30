/**
 * Runs `cb` once, the first time `el` comes within `margin` of the screen (a screen and a half by default), so heavy
 * things below the fold (WebGL paintings, their textures) are fetched and built just before they're needed instead of
 * with the page. Returns a cleanup.
 */
export function whenNear(el: Element, cb: () => void, margin = "150% 0px 150% 0px") {
  let done = false;
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting || done) return;
      done = true;
      io.disconnect();
      cb();
    },
    { rootMargin: margin },
  );
  io.observe(el);
  return () => io.disconnect();
}
