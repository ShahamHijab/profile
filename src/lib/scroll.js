export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Runs fn once now, then on scroll/resize (rAF-throttled). Returns a cleanup function.
export function onScrollFrame(fn) {
  let raf = 0;
  const h = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; fn(); }); };
  addEventListener("scroll", h, { passive: true });
  addEventListener("resize", h);
  fn();
  return () => { removeEventListener("scroll", h); removeEventListener("resize", h); cancelAnimationFrame(raf); };
}
