"use client";
import { useEffect, useRef } from "react";

// Dot + trailing ring. Only active for mouse/trackpad users.
export default function Cursor() {
  const dot = useRef(null), ring = useRef(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    let x = 0, y = 0, rx = 0, ry = 0, raf;
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      dot.current.style.transform = `translate(${x}px,${y}px)`;
      const hot = e.target.closest?.("a,button,input,textarea,.hero-canvas");
      ring.current.classList.toggle("hot", Boolean(hot));
    };
    const loop = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      ring.current.style.transform = `translate(${rx}px,${ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); document.documentElement.classList.remove("has-cursor"); };
  }, []);
  return (<><div ref={ring} className="cur-ring" /><div ref={dot} className="cur-dot" /></>);
}
