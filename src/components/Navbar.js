"use client";
import { useEffect, useRef, useState } from "react";
import ThemeToggle from "./ThemeToggle";

const links = ["Home", "About", "Skills", "Projects", "Resume", "Contact"];

export default function Navbar() {
  const [on, setOn] = useState("home");
  const dock = useRef(null);
  // Scroll-based so it also works for sections that mount late (the hero is client-only).
  useEffect(() => {
    let raf = 0;
    const f = () => {
      raf = 0;
      let cur = "home";
      for (const l of links) { const el = document.getElementById(l.toLowerCase()); if (el && el.getBoundingClientRect().top <= innerHeight * 0.45) cur = l.toLowerCase(); }
      setOn(cur);
    };
    const h = () => { if (!raf) raf = requestAnimationFrame(f); };
    f(); addEventListener("scroll", h, { passive: true }); addEventListener("resize", h);
    return () => { removeEventListener("scroll", h); removeEventListener("resize", h); cancelAnimationFrame(raf); };
  }, []);
  // keep the active link visible when the dock scrolls on narrow phones
  useEffect(() => {
    const a = dock.current?.querySelector("a.on");
    if (a && dock.current.scrollWidth > dock.current.clientWidth) dock.current.scrollTo({ left: a.offsetLeft - 40, behavior: "smooth" });
  }, [on]);
  return (
    <>
      <a href="#home" className="logo" aria-label="Home">sh.</a>
      <ThemeToggle />
      <nav className="dock" aria-label="Sections" ref={dock}>
        {links.map((l) => <a key={l} href={`#${l.toLowerCase()}`} className={on === l.toLowerCase() ? "on" : ""}>{l}</a>)}
      </nav>
    </>
  );
}
