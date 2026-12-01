"use client";
import { useEffect, useMemo, useState } from "react";
import Reveal from "./AnimatedSection";
import GlassCard from "./GlassCard";
import { GH, GH_USER, FEATURED, PROJECTS, CATS, hasTag, inferCat } from "../data/projects";

// Tiny deterministic constellation icon, unique per project title.
function Mini({ seed, color }) {
  const pts = useMemo(() => {
    let a = 0; for (const c of seed) a = (a * 31 + c.charCodeAt(0)) >>> 0;
    const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    return Array.from({ length: 6 }, (_, i) => [4 + (i / 5) * 54 + (r() - 0.5) * 8, 6 + r() * 32]);
  }, [seed]);
  return (
    <svg className="mini" viewBox="0 0 62 44" style={{ color }} aria-hidden="true">
      {pts.slice(1).map((p, i) => <line key={i} x1={pts[i][0]} y1={pts[i][1]} x2={p[0]} y2={p[1]} />)}
      <line x1={pts[1][0]} y1={pts[1][1]} x2={pts[4][0]} y2={pts[4][1]} />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i % 3 === 0 ? 2.6 : 1.7} />)}
    </svg>
  );
}

const CACHE_KEY = "gh-repos-v1";
async function loadRepos() {
  try {
    const c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
    if (c && Date.now() - c.t < 600000) return c.d;
  } catch {}
  const res = await fetch(`https://api.github.com/users/${GH_USER}/repos?per_page=100&sort=pushed`, { headers: { Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error("GitHub " + res.status);
  const d = await res.json();
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d })); } catch {}
  return d;
}

const SHOW = 9;

export default function Projects() {
  const [cat, setCat] = useState("All");
  const [tag, setTag] = useState(null);
  const [live, setLive] = useState([]);
  const [state, setState] = useState("loading"); // loading | ok | error
  const [all, setAll] = useState(false);

  useEffect(() => {
    const h = (e) => { setTag(e.detail); setCat("All"); setAll(true); };
    window.addEventListener("filter-tag", h);
    return () => window.removeEventListener("filter-tag", h);
  }, []);

  useEffect(() => {
    let dead = false;
    const known = new Set(PROJECTS.map((p) => p.repo.toLowerCase()));
    loadRepos().then((repos) => {
      if (dead) return;
      const list = repos
        .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== GH_USER.toLowerCase() && !known.has(r.name.toLowerCase()) && !/share.?safe/i.test(r.name))
        .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
        .map((r, i) => ({
          title: r.name.replace(/[-_]+/g, " "),
          desc: r.description || "No description yet — open the repo on GitHub to see the code.",
          tags: [r.language, ...(r.topics || []).slice(0, 3)].filter(Boolean),
          repo: r.name, year: String(new Date(r.pushed_at).getFullYear()), cat: inferCat(r), hue: i % 3, gh: true, stars: r.stargazers_count,
        }));
      setLive(list); setState("ok");
    }).catch(() => !dead && setState("error"));
    return () => { dead = true; };
  }, []);

  const everything = useMemo(() => [...PROJECTS, ...live], [live]);
  const list = everything.filter((p) => (cat === "All" || p.cat === cat) && hasTag(p, tag));
  const shown = all ? list : list.slice(0, SHOW);
  const showFeat = (cat === "All" || cat === FEATURED.cat) && hasTag({ tags: FEATURED.tags, title: FEATURED.title, desc: FEATURED.points.join(" ") }, tag);

  return (
    <section id="projects" className="sec">
      <div className="wrap">
        <Reveal><div className="kicker">Selected work</div><h2 className="h2" style={{ marginBottom: "1.5rem" }}>Things I&apos;ve <em className="holo">built.</em></h2></Reveal>
        <div className="filters" role="toolbar" aria-label="Filter projects">
          {CATS.map((c) => <button key={c} onClick={() => setCat(c)} className={`pill ${cat === c ? "on" : ""}`}>{c}</button>)}
          {tag && <button className="pill on" onClick={() => setTag(null)} title="Clear tag filter">★ {tag} ✕</button>}
        </div>

        {showFeat && (
          <Reveal>
            <GlassCard tilt={0} style={{ padding: "clamp(1.1rem,3vw,2.4rem)", marginBottom: "1rem" }}>
              <div className="feat-grid">
                <div>
                  <span className="pill" style={{ borderColor: "var(--ok)", color: "var(--ok)" }}>● Live on Vercel</span>
                  <h3 className="feat-title">{FEATURED.title} 🔒</h3>
                  <ul className="feat-list">{FEATURED.points.map((s) => <li key={s}>{s}</li>)}</ul>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "1.3rem 0" }}>{FEATURED.tags.map((t) => <span key={t} className="pill sm">{t}</span>)}</div>
                  <a href={FEATURED.live} target="_blank" rel="noopener noreferrer" className="btn">Open live app ↗</a>
                </div>
                <div className="browser">
                  <div className="bar"><b style={{ background: "#ff5f57" }} /><b style={{ background: "#febc2e" }} /><b style={{ background: "#28c840" }} /><span style={{ marginLeft: 10 }}>{FEATURED.host}</span></div>
                  <div className="live"><iframe src={FEATURED.live} title="ShareSafe live preview" loading="lazy" tabIndex={-1} /></div>
                </div>
              </div>
            </GlassCard>
          </Reveal>
        )}

        <div className="g-proj">
          {shown.map((p, i) => (
            <Reveal key={p.repo} delay={(i % 3) * 60}>
              <a href={GH + p.repo} target="_blank" rel="noopener noreferrer" style={{ display: "block", height: "100%" }}>
                <GlassCard className="card" tilt={4}>
                  <div className="meta">
                    <Mini seed={p.title} color={`var(--a${p.hue + 1})`} />
                    <span>{p.gh && <i className="badge" style={{ fontStyle: "normal" }}>GitHub{p.stars ? ` ★${p.stars}` : ""}</i>}{p.year}</span>
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                  <div className="foot">
                    {p.tags.map((t) => <span key={t} className="pill sm" style={{ borderColor: `color-mix(in srgb, var(--a${p.hue + 1}) 45%, transparent)` }}>{t}</span>)}
                    <span className="go" style={{ color: `var(--a${p.hue + 1})` }}>↗</span>
                  </div>
                </GlassCard>
              </a>
            </Reveal>
          ))}
          {list.length === 0 && <p className="empty">{state === "loading" ? "Loading projects…" : "No projects match this filter yet."}</p>}
        </div>

        <div className="more">
          {list.length > SHOW && <button className="btn ghost" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${list.length} projects`}</button>}
          <a className="btn ghost" href={`https://github.com/${GH_USER}?tab=repositories`} target="_blank" rel="noopener noreferrer">All repositories on GitHub ↗</a>
        </div>
        {state === "loading" && <p className="cap" style={{ textAlign: "center" }}>syncing with GitHub…</p>}
        {state === "error" && <p className="cap" style={{ textAlign: "center" }}>Couldn&apos;t reach GitHub just now — showing the curated list.</p>}
      </div>
    </section>
  );
}
