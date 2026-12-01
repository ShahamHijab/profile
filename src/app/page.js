"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import About from "../components/About";
import Skills from "../components/Skills";
import Projects from "../components/Projects";
import Resume from "../components/Resume";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import ScrollProgress from "../components/ScrollProgress";
const Cursor = dynamic(() => import("../components/Cursor"), { ssr: false });
const StarField = dynamic(() => import("../components/StarField"), { ssr: false });
const Hero = dynamic(() => import("../components/Hero"), { ssr: false });

function Preloader() {
  const [n, setN] = useState(0); const [out, setOut] = useState(false); const [gone, setGone] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setN((v) => { if (v >= 100) { clearInterval(id); setTimeout(() => setOut(true), 200); setTimeout(() => setGone(true), 1200); return 100; } return v + 5; }), 35);
    return () => clearInterval(id);
  }, []);
  if (gone) return null;
  return (
    <div className={`pre ${out ? "out" : ""}`}>
      <p style={{ font: "400 .75rem var(--mono)", color: "var(--mute)" }}>mapping the stars…</p>
      <p className="holo" style={{ font: "italic 400 clamp(6rem,24vw,18rem)/.85 var(--serif)", letterSpacing: "-.05em" }}>{String(n).padStart(2, "0")}</p>
    </div>
  );
}

export default function Home() {
  // magnetic buttons (mouse only)
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const m = (e) => document.querySelectorAll(".hero .btn").forEach((b) => {
      const r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      b.style.transform = Math.hypot(dx, dy) < 110 ? `translate(${dx * 0.25}px,${dy * 0.35}px)` : "";
    });
    addEventListener("mousemove", m); return () => removeEventListener("mousemove", m);
  }, []);
  return (
    <>
      <StarField />
      <Preloader />
      <Cursor />
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero /><About /><Skills /><Projects /><Resume /><Contact />
      </main>
      <Footer />
    </>
  );
}
