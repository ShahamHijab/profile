"use client";
import { useEffect, useRef } from "react";
import { readPalette, watchTheme, rgba } from "../lib/palette";

// Fixed full-page background: depth-parallax stars that drift with scroll + pointer,
// join up when close, link to the cursor, and occasionally shoot across.
export default function StarField() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d");
    let pal = readPalette();
    const stop = watchTheme(() => { pal = readPalette(); });
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, stars = [], raf, shoot = null, nextShoot = 3000;
    const ptr = { x: -999, y: -999, nx: 0, ny: 0 };
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(45, Math.min(W < 700 ? 60 : 110, Math.round((W * H) / 13000)));
      stars = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: 0.15 + Math.random() * 0.85, tw: Math.random() * 6.28, c: Math.floor(Math.random() * 4) }));
    };
    size();
    const move = (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.nx = e.clientX / W - 0.5; ptr.ny = e.clientY / H - 0.5; };
    const leave = () => { ptr.x = ptr.y = -999; };
    addEventListener("resize", size);
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    let last = performance.now(), cam = { x: 0, y: 0 };
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      const dt = now - last; last = now;
      ctx.clearRect(0, 0, W, H);
      cam.x += (ptr.nx * 40 - cam.x) * 0.05; cam.y += (ptr.ny * 40 - cam.y) * 0.05;
      const sy = scrollY, k = pal.light ? 0.75 : 1, t = now / 1000;
      const pts = stars.map((s, i) => {
        const x = (((s.x * W - cam.x * s.z * 1.5) % W) + W) % W;
        const y = (((s.y * H - sy * 0.22 * s.z - cam.y * s.z * 1.5) % H) + H) % H;
        return { x, y, s, a: (0.25 + 0.6 * s.z) * (0.75 + 0.25 * Math.sin(t * 1.6 + s.tw + i)) };
      });
      ctx.lineWidth = 0.7;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 12100) { ctx.strokeStyle = rgba(pal.star, (1 - Math.sqrt(d) / 110) * 0.2 * k); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        const pd = Math.hypot(p.x - ptr.x, p.y - ptr.y);
        if (pd < 150) { ctx.strokeStyle = rgba(pal.a[p.s.c % 3], (1 - pd / 150) * 0.55); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ptr.x, ptr.y); ctx.stroke(); }
      }
      for (const p of pts) {
        const near = Math.hypot(p.x - ptr.x, p.y - ptr.y) < 150;
        ctx.fillStyle = near ? rgba(pal.a[p.s.c % 3], 0.95) : rgba(pal.star, p.a * k);
        ctx.beginPath(); ctx.arc(p.x, p.y, 0.6 + p.s.z * 1.3 + (near ? 0.8 : 0), 0, 6.283); ctx.fill();
      }
      if (!reduce) {
        nextShoot -= dt;
        if (nextShoot <= 0 && !shoot) { shoot = { x: Math.random() * W * 0.8, y: Math.random() * H * 0.4, life: 0 }; nextShoot = 4000 + Math.random() * 6000; }
        if (shoot) {
          shoot.life += dt / 700; const a = Math.sin(Math.min(shoot.life, 1) * Math.PI);
          const x = shoot.x + shoot.life * 260, y = shoot.y + shoot.life * 130;
          const g = ctx.createLinearGradient(x - 90, y - 45, x, y);
          g.addColorStop(0, rgba(pal.a[0], 0)); g.addColorStop(1, rgba(pal.a[0], 0.9 * a));
          ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 90, y - 45); ctx.lineTo(x, y); ctx.stroke();
          if (shoot.life >= 1) shoot = null;
        }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); stop(); removeEventListener("resize", size); removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); };
  }, []);
  return <canvas ref={ref} className="starfield" aria-hidden="true" />;
}
