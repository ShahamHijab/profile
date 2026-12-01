// Skill constellation. [label, group, project-tag (or null), weight]
// `tag` is what gets used to filter projects when a star is clicked — it should
// match a tag in data/projects.js. Use null for skills with no public project yet.
export const GROUPS = ["AI & Vision", "Web", "Systems & Data"];

export const STARS = [
  ["Python", 0, "Python", 3],
  ["OpenCV", 0, "OpenCV", 2],
  ["Computer Vision", 0, "Computer Vision", 3],
  ["Deep Learning", 0, "Deep Learning", 2],
  ["TensorFlow", 0, null, 2],
  ["NLP", 0, "NLP", 1],
  ["ML", 0, "ML", 2],
  ["Next.js", 1, "Next.js", 3],
  ["React", 1, null, 2],
  ["JavaScript", 1, "JavaScript", 3],
  ["Node.js", 1, null, 2],
  ["Tailwind", 1, null, 1],
  ["Three.js", 1, null, 2],
  ["SQL", 2, "SQL", 3],
  ["MySQL", 2, null, 1],
  ["IoT", 2, "IoT", 2],
  ["Arduino", 2, null, 2],
  ["Automation", 2, "Automation", 3],
  ["Linux", 2, null, 1],
  ["Git", 2, null, 1],
];

// Skill rings (Skills section)
export const SKILLS = [
  ["JavaScript / Python", 88, 0],
  ["React / Next.js", 84, 1],
  ["Three.js / WebGL", 70, 2],
  ["Node.js / Express", 80, 0],
  ["SQL / Databases", 82, 1],
  ["Machine Learning / AI", 75, 2],
  ["Computer Vision", 72, 0],
  ["UI/UX & Frontend", 85, 1],
];

export const TOOLS = ["VS Code", "Git", "GitHub", "Figma", "Vercel", "OpenCV", "TensorFlow", "MySQL", "Tailwind", "Linux", "Postman", "Arduino"];

// ── deterministic 3D layout so the constellation looks the same every load ──
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };

export function buildGraph() {
  const r = rng(11);
  const centers = [0, 1, 2].map((g) => {
    const th = (g * Math.PI * 2) / 3 + 0.5;
    return [Math.cos(th) * 0.78, [0.32, -0.3, 0.2][g], Math.sin(th) * 0.78];
  });
  const nodes = STARS.map(([id, g, tag, w]) => {
    const off = [r() - 0.5, r() - 0.5, r() - 0.5].map((x) => x * 1.1);
    const c = centers[g];
    const p = norm([c[0] + off[0], c[1] + off[1], c[2] + off[2]]).map((x) => x * (0.72 + r() * 0.3));
    return { id, g, tag, w, x: p[0], y: p[1], z: p[2] };
  });
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const seen = new Set();
  const edges = [];
  const add = (i, j) => { const k = i < j ? i + "-" + j : j + "-" + i; if (i !== j && !seen.has(k)) { seen.add(k); edges.push([i, j]); } };
  nodes.forEach((n, i) => {
    nodes.map((m, j) => [j, d(n, m)]).filter(([j]) => j !== i && nodes[j].g === n.g)
      .sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(([j]) => add(i, j));
  });
  for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) {
    let best = [0, 0, 9];
    nodes.forEach((n, i) => nodes.forEach((m, j) => { if (n.g === a && m.g === b) { const dd = d(n, m); if (dd < best[2]) best = [i, j, dd]; } }));
    add(best[0], best[1]);
  }
  const dust = Array.from({ length: 70 }, () => {
    const p = norm([r() - 0.5, r() - 0.5, r() - 0.5]).map((x) => x * (0.55 + r() * 0.75));
    return { x: p[0], y: p[1], z: p[2], s: 0.6 + r() * 0.9 };
  });
  return { nodes, edges, dust };
}
