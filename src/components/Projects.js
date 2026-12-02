"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { GH, GH_USER, PROJECTS, CATS, hasTag } from "../data/projects";
import { clamp, onScrollFrame } from "../lib/scroll";

// Deterministic constellation drawing, unique per project title.
function Mini({ seed, n = 6 }) {
  const pts = useMemo(() => {
    let a = 0; for (const c of seed) a = (a * 31 + c.charCodeAt(0)) >>> 0;
    const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    return Array.from({ length: n }, (_, i) => [4 + (i / (n - 1)) * 54 + (r() - 0.5) * 8, 6 + r() * 32]);
  }, [seed, n]);
  return (
    <svg className="mini" viewBox="0 0 62 44" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {pts.slice(1).map((p, i) => <line key={i} x1={pts[i][0]} y1={pts[i][1]} x2={p[0]} y2={p[1]} />)}
      <line x1={pts[1][0]} y1={pts[1][1]} x2={pts[n - 2][0]} y2={pts[n - 2][1]} />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i % 3 === 0 ? 2.4 : 1.5} />)}
    </svg>
  );
}

// A project as a book: press the cover and it swings open to reveal the details.
function Book({ p, i, open, onToggle }) {
  const t = open ? 0 : -1;
  const href = p.live || GH + p.repo;
  return (
    <div className={`plate ${open ? "open" : ""}`} data-plate>
      <div className="plate-in">
        <div className="book" style={{ "--h": `var(--a${p.hue + 1})` }}>
          <div className={`page ${p.live ? "has-live" : ""}`}>
            <div className="pg-top"><span>{p.cat}</span><button className="pill sm" onClick={onToggle} tabIndex={t}>✕ close</button></div>
            <h4>{p.title}</h4>
            {p.live && open && <div className="pg-live"><iframe src={p.live} title={`${p.title} live preview`} loading="lazy" tabIndex={-1} /></div>}
            <p>{p.desc}</p>
            <div className="pg-tags">{p.tags.map((x) => <span key={x} className="pill sm">{x}</span>)}</div>
            <a className="btn" href={href} target="_blank" rel="noopener noreferrer" tabIndex={t}>{p.live ? "Open live app ↗" : "View on GitHub ↗"}</a>
          </div>
          <div className="cover">
            <button className="cover-front" onClick={onToggle} aria-expanded={open} aria-label={`Open ${p.title}`} tabIndex={open ? -1 : 0}>
              <span className="spine" />
              <span className="no">No. {String(i + 1).padStart(2, "0")}</span>
              {p.live && <span className="live-dot">● live</span>}
              <Mini seed={p.title} />
              <span className="ct">{p.title}</span>
              <span className="press">press to open <b>↗</b></span>
            </button>
            <div className="cover-back" onClick={onToggle} aria-hidden="true">
              <Mini seed={p.title + "x"} n={9} />
              <span className="yr">{p.year}</span>
              <span className="press">press to close</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const [cat, setCat] = useState("All");
  const [tag, setTag] = useState(null);
  const [openKey, setOpenKey] = useState(null);
  const [pinned, setPinned] = useState(false);
  const [gh, setGh] = useState(0);
  const wrap = useRef(null), track = useRef(null), dist = useRef(0);

  useEffect(() => {
    const t = (e) => { setTag(e.detail); setCat("All"); };
    const c = (e) => { setCat(e.detail); setTag(null); };
    addEventListener("filter-tag", t); addEventListener("filter-cat", c);
    return () => { removeEventListener("filter-tag", t); removeEventListener("filter-cat", c); };
  }, []);
  useEffect(() => { setOpenKey(null); }, [cat, tag]);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && setOpenKey(null);
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, []);

  const list = useMemo(() => PROJECTS.filter((p) => (cat === "All" || p.cat === cat) && hasTag(p, tag)), [cat, tag]);

  // Pin the section and turn vertical scroll into sideways travel on roomy screens.
  useEffect(() => {
    const mq = matchMedia("(min-width: 820px) and (min-height: 740px) and (prefers-reduced-motion: no-preference)");
    const f = () => setPinned(mq.matches);
    f(); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const w = wrap.current, tr = track.current;
    if (!pinned) { tr.style.transform = ""; setGh(0); return; }
    const update = () => {
      const r = w.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, w.offsetHeight - innerHeight));
      tr.style.transform = `translate3d(${-p * dist.current}px,0,0)`;
      w.style.setProperty("--gp", p.toFixed(4));
      tr.querySelectorAll("[data-plate]").forEach((el) => {
        if (el.classList.contains("open")) return el.style.setProperty("--tilt", 0);
        const b = el.getBoundingClientRect();
        el.style.setProperty("--tilt", (clamp(((b.left + b.width / 2) / innerWidth - 0.5) * 2, -1, 1) * -16).toFixed(2));
      });
    };
    const measure = () => { dist.current = Math.max(0, tr.scrollWidth - innerWidth); setGh(dist.current + innerHeight); update(); };
    const ro = new ResizeObserver(measure); ro.observe(tr);
    const off = onScrollFrame(update);
    measure();
    return () => { ro.disconnect(); off(); };
  }, [pinned, list.length]);

  // Opening a book: bring it to the middle of the screen.
  const toggle = (key, el) => {
    const next = openKey === key ? null : key;
    setOpenKey(next);
    if (!next) return;
    const plate = el.closest("[data-plate]");
    if (pinned) {
      const x = plate.offsetLeft + 300 - innerWidth / 2;
      const total = dist.current + 300;
      scrollTo({ top: wrap.current.getBoundingClientRect().top + scrollY + clamp(x / total) * total, behavior: "smooth" });
    } else plate.scrollIntoView({ behavior: "smooth", inline: "center", block: "center" });
  };

  return (
    <section id="projects" ref={wrap} className={`gal ${pinned ? "pinned" : ""}`} style={pinned && gh ? { height: gh } : undefined}>
      <div className="gal-stick">
        <div className="wrap gal-head">
          <div className="kicker">Selected work</div>
          <h2 className="h2">The <em className="holo">archive.</em></h2>
          <div className="filters" role="toolbar" aria-label="Filter projects">
            {CATS.map((c) => <button key={c} onClick={() => { setCat(c); setTag(null); }} className={`pill ${cat === c && !tag ? "on" : ""}`}>{c}</button>)}
            {tag && <button className="pill on" onClick={() => setTag(null)} title="Clear tag filter">★ {tag} ✕</button>}
            <span className="cap" style={{ marginLeft: "auto", marginTop: 0 }}>{list.length} projects</span>
          </div>
        </div>

        <div className="gal-track" ref={track}>
          {list.map((p, i) => (
            <Book key={p.title} p={p} i={i} open={openKey === p.title} onToggle={(e) => toggle(p.title, e.currentTarget)} />
          ))}
          {list.length === 0 && <p className="empty">No projects match this filter yet.</p>}
          <div className="plate end" data-plate>
            <a className="end-card glass" href={`https://github.com/${GH_USER}?tab=repositories`} target="_blank" rel="noopener noreferrer">
              <span className="cap">the rest of the sky</span>
              <span className="end-t">More on GitHub <b>↗</b></span>
            </a>
          </div>
        </div>
        <div className="gal-bar" aria-hidden="true"><i /><span>{pinned ? "scroll to travel →" : "swipe →"}</span></div>
      </div>
    </section>
  );
}
