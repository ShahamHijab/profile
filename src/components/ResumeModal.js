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

// Full-screen PDF viewer.
export default function ResumeViewer({ onClose }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const key = (e) => e.key === "Escape" && onClose();
    document.body.style.overflow = "hidden";
    addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", key); };
  }, [onClose]);

  return (
    <div className="rm-overlay" onClick={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label="Résumé">
      <div className="rm-modal">
        <div className="rm-head">
          <span className="t">Résumé</span>
          <div className="acts">
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" style={{ color: "var(--a2)" }}>↗ OPEN</a>
            <a href="/resume.pdf" download style={{ color: "var(--a1)" }}>↓ DOWNLOAD</a>
            <button className="pill sm" onClick={onClose}>✕ CLOSE</button>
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
  );
}
