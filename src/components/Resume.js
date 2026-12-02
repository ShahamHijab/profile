"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Reveal from "./AnimatedSection";

const ResumeViewer = dynamic(() => import("./ResumeModal"), { ssr: false });

// A file folder: press it and the front flap tips forward while the paper slides out.
export default function Resume() {
  const [open, setOpen] = useState(false);
  const [viewer, setViewer] = useState(false);
  const [phone, setPhone] = useState(false);
  // Inline PDF embeds are unreliable on phones, so they get the file in a new tab.
  useEffect(() => { setPhone(Boolean(matchMedia("(pointer: coarse)").matches && innerWidth < 768)); }, []);

  const read = () => { setOpen(true); phone ? window.open("/resume.pdf", "_blank", "noopener") : setViewer(true); };
  const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen((o) => !o); } };

  return (
    <section id="resume" className="sec resume-sec">
      <div className="resume-box">
        <Reveal>
          <div className="kicker" style={{ justifyContent: "center" }}>Credentials</div>
          <h2 className="h2" style={{ marginBottom: "0" }}>My <em className="holo">résumé.</em></h2>
        </Reveal>
        <Reveal delay={120}>
          <div className={`folder ${open ? "open" : ""}`}>
            <div className="f-back" />
            <button className="f-paper" onClick={() => (open ? read() : setOpen(true))} aria-label="Read résumé" tabIndex={open ? 0 : -1}>
              <b>Shaham Hijab</b><small>Developer · ML Engineer</small>
              <i /><i /><i /><i /><i /><i /><i />
            </button>
            <div className="f-front" role="button" tabIndex={0} aria-expanded={open} aria-label={open ? "Close folder" : "Open folder"} onClick={() => setOpen((o) => !o)} onKeyDown={key}>
              <strong>Résumé</strong>
              <span>{open ? "press the paper to read ↗" : "press to open"}</span>
            </div>
          </div>
          <div className="rm-actions">
            <button className="btn" onClick={read}>View résumé</button>
            <a href="/resume.pdf" download className="btn ghost">↓ Download PDF</a>
          </div>
        </Reveal>
      </div>
      {viewer && <ResumeViewer onClose={() => setViewer(false)} />}
    </section>
  );
}
