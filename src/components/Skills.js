"use client";
import { useEffect, useRef, useState } from "react";
import Reveal from "./AnimatedSection";
import GlassCard from "./GlassCard";
import { SKILLS, TOOLS } from "../data/skills";

function Ring({ name, level, hue, go }) {
  const R = 38, C = 2 * Math.PI * R, col = `var(--a${hue + 1})`;
  return (
    <GlassCard tilt={8} className="ring-card">
      <svg width="88" height="88" viewBox="0 0 92 92" style={{ flexShrink: 0 }} aria-hidden="true">
        <circle cx="46" cy="46" r={R} fill="none" stroke="var(--line)" strokeWidth="5" />
        <circle cx="46" cy="46" r={R} fill="none" stroke={col} strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={go ? C * (1 - level / 100) : C}
          transform="rotate(-90 46 46)" style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(.16,1,.3,1)" }} />
        <text x="46" y="53" textAnchor="middle" fill="var(--ink)" style={{ font: "400 22px var(--serif)" }}>{level}</text>
      </svg>
      <span>{name}</span>
    </GlassCard>
  );
}

export default function Skills() {
  const ref = useRef(null); const [go, setGo] = useState(false);
  useEffect(() => { const o = new IntersectionObserver(([e]) => e.isIntersecting && setGo(true), { threshold: 0.15 }); o.observe(ref.current); return () => o.disconnect(); }, []);
  return (
    <section id="skills" ref={ref} className="sec" style={{ overflow: "hidden" }}>
      <div className="wrap">
        <Reveal><div className="kicker">Skills</div><h2 className="h2">The <em className="holo">toolkit.</em></h2></Reveal>
        <div className="g-skills">
          {SKILLS.map(([n, l, h], i) => <Reveal key={n} delay={i * 60}><Ring name={n} level={l} hue={h} go={go} /></Reveal>)}
        </div>
      </div>
      <div style={{ marginTop: "3.5rem", display: "grid", gap: "1rem" }}>
        {[false, true].map((rev) => (
          <div key={String(rev)} className={`marquee ${rev ? "rev" : ""}`}>
            {[0, 1].map((k) => <div key={k}>{(rev ? [...TOOLS].reverse() : TOOLS).map((t) => <span key={t + k} className="pill">{t}</span>)}</div>)}
          </div>
        ))}
      </div>
    </section>
  );
}
