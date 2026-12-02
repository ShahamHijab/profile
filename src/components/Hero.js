"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { GROUPS } from "../data/skills";

const Constellation = dynamic(() => import("./Constellation"), { ssr: false });
const words = ["Developer", "ML Engineer", "Vision hacker", "Interested in learning more"];

export default function Hero() {
  const [t, setT] = useState(""); const [w, setW] = useState(0); const [del, setDel] = useState(false);
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    const full = words[w]; let id;
    if (!del && t === full) id = setTimeout(() => setDel(true), 1400);
    else if (del && t === "") { setDel(false); setW((w + 1) % words.length); }
    else id = setTimeout(() => setT(del ? full.slice(0, t.length - 1) : full.slice(0, t.length + 1)), del ? 35 : 75);
    return () => clearTimeout(id);
  }, [t, del, w]);

  const go = () => {
    window.dispatchEvent(new CustomEvent("filter-tag", { detail: picked.tag }));
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" className="hero">
      <div className="wrap hero-copy">
        <span className="pill" style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
          <i style={{ width: 7, height: 7, borderRadius: 9, background: "var(--ok)", boxShadow: "0 0 10px var(--ok)", animation: "flicker 2s infinite" }} /> Open to new projects
        </span>
        <h1 className="hero-name">Shaham<br /><span className="holo" style={{ fontStyle: "italic", paddingRight: ".1em" }}>Hijab</span></h1>
        <p className="hero-type"><span style={{ color: "var(--a1)" }}>~/</span> {t}<span style={{ color: "var(--a2)", animation: "flicker 1s infinite" }}>▍</span></p>
        <div className="hero-actions">
          <a href="#projects" className="btn">See the work ↗</a>
          <a href="#contact" className="btn ghost">Let&apos;s talk</a>
          {picked ? (
            picked.tag
              ? <button className="btn ghost pick" onClick={go}>★ {picked.id} · {GROUPS[picked.g]} — see projects ↗</button>
              : <span className="pill pick">★ {picked.id} · {GROUPS[picked.g]} — in my toolkit</span>
          ) : null}
        </div>
      </div>
      <Constellation onSelect={setPicked} />
      <div className="wrap hero-foot">
        <p className="hint">↺ drag to rotate · tap a star to explore my work</p>
      </div>
    </section>
  );
}
