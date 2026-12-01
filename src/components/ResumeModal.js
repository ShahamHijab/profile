"use client";
import { useEffect, useState } from "react";

function Fallback({ msg }) {
  return (
    <div className="rm-fallback">
      <span style={{ fontSize: "2.5rem" }}>📄</span>
      <p>{msg}</p>
      <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="btn">Open in new tab</a>
    </div>
  );
}

export default function ResumeModal() {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [failed, setFailed] = useState(false);
  const close = () => { setFailed(false); setOpen(false); };

  // Inline PDF embeds are unreliable on phones, so send them straight to the file.
  useEffect(() => {
    setIsMobile(Boolean(matchMedia("(pointer: coarse)").matches && innerWidth < 768));
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e) => e.key === "Escape" && close();
    document.body.style.overflow = "hidden";
    addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", key); };
  }, [open]);

  return (
    <>
      <div className="rm-actions">
        {isMobile
          ? <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="btn">View résumé</a>
          : <button className="btn" onClick={() => { setFailed(false); setOpen(true); }}>View résumé</button>}
        <a href="/resume.pdf" download className="btn ghost">↓ Download PDF</a>
      </div>
      {open && (
        <div className="rm-overlay" onClick={(e) => e.target === e.currentTarget && close()} role="dialog" aria-modal="true" aria-label="Résumé">
          <div className="rm-modal">
            <div className="rm-head">
              <span className="t">Résumé</span>
              <div className="acts">
                <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" style={{ color: "var(--a2)" }}>↗ OPEN</a>
                <a href="/resume.pdf" download style={{ color: "var(--a1)" }}>↓ DOWNLOAD</a>
                <button className="pill sm" onClick={close}>✕ CLOSE</button>
              </div>
            </div>
            <div className="rm-body">
              {failed ? <Fallback msg="Couldn't preview the PDF inline in this browser." /> : (
                <object data="/resume.pdf#toolbar=0" type="application/pdf" aria-label="Resume PDF preview" onError={() => setFailed(true)}>
                  <Fallback msg="Your browser can't preview PDFs inline." />
                </object>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
