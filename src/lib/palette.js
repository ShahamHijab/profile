// Reads the active theme's colours from CSS variables so canvases always match the page.
const toRgb = (hex) => {
  let h = hex.trim().replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export function readPalette() {
  const root = document.documentElement;
  const cs = getComputedStyle(root);
  const g = (n, d) => toRgb(cs.getPropertyValue(n) || d);
  return {
    light: root.dataset.theme === "light",
    a: [g("--a1", "#8fb3ff"), g("--a2", "#b79cff"), g("--a3", "#ffd69a")],
    star: g("--star", "#dfe6ff"),
    ink: g("--ink", "#eaeefb"),
    bg: g("--bg", "#04050b"),
  };
}

export function watchTheme(cb) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

export const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
