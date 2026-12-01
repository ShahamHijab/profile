"use client";
import { useEffect, useRef, useState } from "react";
import Reveal from "./AnimatedSection";
import GlassCard from "./GlassCard";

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

export default function About() {
  return (
    <section id="about" className="sec">
      <div className="wrap">
        <Reveal><div className="kicker">About</div><h2 className="h2">Software that feels <em className="holo">alive.</em></h2></Reveal>
        <div className="g-about">
          <Reveal className="c4"><GlassCard style={{ padding: "clamp(1.5rem,4vw,2.4rem)", height: "100%" }}>
            <p className="lede">I build software that&apos;s an experience, not just a tool, from AI detectors to full-stack platforms to automated agents that do the boring parts for you.</p>
            <a href="#contact" className="btn ghost" style={{ marginTop: "2rem" }}>Get in touch ↗</a>
          </GlassCard></Reveal>
          <Reveal className="c2" delay={100}><GlassCard style={{ padding: "1.6rem", height: "100%" }}><div className="big holo"><Count to={8} suffix="+" /></div><div className="cap">projects shipped</div></GlassCard></Reveal>
          <Reveal className="c2" delay={150}><GlassCard style={{ padding: "1.6rem" }}><div className="big"><Count to={15} suffix="+" /></div><div className="cap">technologies</div></GlassCard></Reveal>
          <Reveal className="c2" delay={200}><GlassCard style={{ padding: "1.6rem" }}><div className="big"><Count to={3} suffix="+" /></div><div className="cap">years coding</div></GlassCard></Reveal>
          <Reveal className="c2" delay={250}><GlassCard style={{ padding: "1.6rem" }}><div className="big holo">∞</div><div className="cap">cups of coffee</div></GlassCard></Reveal>
        </div>
      </div>
    </section>
  );
}
