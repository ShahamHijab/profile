"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Reveal from "./AnimatedSection";
import GlassCard from "./GlassCard";
import { GROUPS, STARS, buildGraph } from "../data/skills";
import { PROJECTS } from "../data/projects";

function Count({ to, suffix = "" }) {
  const r = useRef(null); const [n, setN] = useState(0);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; o.disconnect(); let s = null;
      const f = (ts) => { s ??= ts; const p = Math.min((ts - s) / 1400, 1); setN(Math.round(to * (1 - Math.pow(1 - p, 4)))); p < 1 && requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }); o.observe(r.current); return () => o.disconnect();
  }, [to]);
  return <span ref={r}>{n}{suffix}</span>;
}

const CATS = ["AI & Vision", "Web", "Systems"];
const COPY = [
  { line: "Models that look at the world.", text: "Computer vision and deep learning that turn pixels into decisions: sign-language detection, vision bots and image captioning." },
  { line: "Interfaces that feel alive.", text: "Full-stack products with polish: privacy-first tools, a recruiting platform and interactive 3D front-ends." },
  { line: "Software that touches the real world.", text: "Hardware, automation and data: a solar-panel cleaning robot and a SQL-backed clinic system." },
];

// The same stars as the hero constellation, flattened into a chart for the chosen discipline.
function Chart({ g }) {
  const graph = useMemo(buildGraph, []);
  const { pts, edges } = useMemo(() => {
    const idx = graph.nodes.map((n, i) => (n.g === g ? i : -1)).filter((i) => i >= 0);
    const xs = idx.map((i) => graph.nodes[i].x), ys = idx.map((i) => graph.nodes[i].y - graph.nodes[i].z * 0.35);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const pts = {}; idx.forEach((i, k) => { pts[i] = [40 + ((xs[k] - x0) / (x1 - x0 || 1)) * 220, 30 + ((ys[k] - y0) / (y1 - y0 || 1)) * 150]; });
    // nudge stars apart using their label boxes so no text overlaps
    const ks = Object.keys(pts);
    const wd = (k) => 10 + graph.nodes[k].id.length * 5.6;
    for (let it = 0; it < 120; it++) for (const a of ks) for (const b of ks) {
      if (+a >= +b) continue;
      const ox = Math.min(pts[a][0] + wd(a), pts[b][0] + wd(b)) - Math.max(pts[a][0] - 6, pts[b][0] - 6);
      const oy = 18 - Math.abs(pts[a][1] - pts[b][1]);
      if (ox > 0 && oy > 0) { const dir = pts[a][1] <= pts[b][1] ? 1 : -1; pts[a][1] -= (dir * oy) / 2; pts[b][1] += (dir * oy) / 2; }
    }
    ks.forEach((k) => { pts[k][0] = Math.max(10, Math.min(296 - wd(k), pts[k][0])); pts[k][1] = Math.max(14, Math.min(196, pts[k][1])); });
    return { pts, edges: graph.edges.filter(([a, b]) => pts[a] && pts[b]) };
  }, [g, graph]);
  return (
    <svg className="ex-svg" viewBox="0 0 300 210" role="img" aria-label={`${GROUPS[g]} skills constellation`}>
      {edges.map(([a, b], k) => <line key={k} pathLength="1" x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} style={{ "--d": `${0.1 + k * 0.08}s` }} />)}
      {Object.entries(pts).map(([i, [x, y]], k) => {
        const n = graph.nodes[i], r = 2.6 + n.w * 1.1;
        return (
          <g key={i} className="n" style={{ "--d": `${0.25 + k * 0.07}s` }}>
            <circle className="halo" cx={x} cy={y} r={r * 3} />
            <circle className="st" cx={x} cy={y} r={r} />
            <text x={x + r + 5} y={y + 3}>{n.id}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function About() {
  const [g, setG] = useState(0);
  const mine = PROJECTS.filter((p) => p.cat === CATS[g]);
  const chips = STARS.filter((s) => s[1] === g).map((s) => s[0]);
  const toArchive = (e, cat) => {
    window.dispatchEvent(new CustomEvent("filter-cat", { detail: cat }));
  };

  return (
    <section id="about" className="sec">
      <div className="wrap">
        <Reveal><div className="kicker">About</div><h2 className="h2">Software that feels <em className="holo">alive.</em></h2></Reveal>

        <div className="ab-top">
          <Reveal>
            <p className="lede">I build software that&apos;s an experience, not just a tool, from AI detectors to full-stack platforms to automated agents that do the boring parts for you.</p>
            <a href="#contact" className="btn ghost" style={{ marginTop: "1.6rem" }}>Get in touch ↗</a>
          </Reveal>
          <Reveal delay={120}>
            <div className="ab-stats">
              <GlassCard className="stat"><div className="big holo"><Count to={8} suffix="+" /></div><div className="cap">projects shipped</div></GlassCard>
              <GlassCard className="stat"><div className="big"><Count to={15} suffix="+" /></div><div className="cap">technologies</div></GlassCard>
              <GlassCard className="stat"><div className="big"><Count to={3} suffix="+" /></div><div className="cap">years coding</div></GlassCard>
              <GlassCard className="stat"><div className="big holo">∞</div><div className="cap">cups of coffee</div></GlassCard>
            </div>
          </Reveal>
        </div>

        <Reveal delay={80}>
          <GlassCard tilt={0} className="explore" style={{ "--g": `var(--a${g + 1})` }}>
            <div className="ex-tabs" role="tablist" aria-label="What I do">
              {GROUPS.map((n, i) => (
                <button key={n} role="tab" aria-selected={g === i} className={`pill ${g === i ? "on" : ""}`} onClick={() => setG(i)}><i>0{i + 1}</i>{n}</button>
              ))}
            </div>
            <div className="ex-body" key={g} role="tabpanel">
              <div>
                <div className="ex-no">0{g + 1}</div>
                <h3 className="ex-line">{COPY[g].line}</h3>
                <p className="ex-text">{COPY[g].text}</p>
                <div className="ex-chips">{chips.map((c) => <span key={c} className="pill sm">{c}</span>)}</div>
                <div className="ex-list">
                  {mine.map((p) => (
                    <a key={p.title} href="#projects" onClick={(e) => toArchive(e, CATS[g])}>{p.title}<span>{p.year} ↗</span></a>
                  ))}
                </div>
              </div>
              <Chart g={g} />
            </div>
          </GlassCard>
        </Reveal>
      </div>
    </section>
  );
}
