"use client";
import { useEffect, useRef } from "react";
import { readPalette, watchTheme, rgba } from "../lib/palette";
import { buildGraph } from "../data/skills";

// Interactive 3D skill constellation (pure canvas, hand-rolled projection).
// drag = rotate · hover = highlight links · click/tap a star = onSelect(node)
export default function Constellation({ onSelect }) {
  const cv = useRef(null);
  const cb = useRef(onSelect);
  cb.current = onSelect;

  useEffect(() => {
    const canvas = cv.current, ctx = canvas.getContext("2d");
    const { nodes, edges, dust } = buildGraph();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pal = readPalette();
    const stopTheme = watchTheme(() => { pal = readPalette(); });

    let W = 0, H = 0, cx = 0, cy = 0, R = 0;
    const size = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (W < 820) { cx = W / 2; cy = H / 2; R = Math.min(W * 0.4, H * 0.4); }
      else { cx = W * 0.68; cy = H * 0.5; R = Math.min(H * 0.36, W * 0.26); }
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(canvas);

    let rotY = 0.6, rotX = 0.28, vY = 0, vX = 0, drag = null, hover = -1, active = -1, activeAt = 0;
    const ptr = { x: 0, y: 0, in: false, touch: false };
    const pulses = [];
    const D = 3;
    const proj = (x, y, z, cY, sY, cX, sX) => {
      const x1 = x * cY + z * sY, z1 = -x * sY + z * cY;
      const y1 = y * cX - z1 * sX, z2 = y * sX + z1 * cX;
      const s = D / (D - z2);
      return [cx + x1 * R * s, cy + y1 * R * s, z2, s];
    };

    const local = (e) => { const r = canvas.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; };
    const down = (e) => {
      local(e); ptr.touch = e.pointerType !== "mouse";
      drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
      canvas.setPointerCapture?.(e.pointerId); canvas.classList.add("grabbing");
    };
    const move = (e) => {
      local(e); ptr.in = true; ptr.touch = e.pointerType !== "mouse";
      if (!drag) return;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.x = e.clientX; drag.y = e.clientY;
      rotY += dx * 0.006; rotX = Math.max(-1.1, Math.min(1.1, rotX + dy * 0.006));
      vY = dx * 0.006; vX = dy * 0.003;
    };
    const up = () => {
      canvas.classList.remove("grabbing");
      if (drag && !drag.moved) {
        const i = pick();
        const now = performance.now();
        if (i >= 0) { active = i; activeAt = now; pulses.push({ i, t: now }); cb.current?.(nodes[i]); }
        else pulses.push({ x: ptr.x, y: ptr.y, t: now });
      }
      drag = null;
    };
    const leave = () => { if (!drag) ptr.in = false; };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", () => { drag = null; canvas.classList.remove("grabbing"); });
    canvas.addEventListener("pointerleave", leave);

    let P = [];
    const pick = () => {
      let best = -1, bd = 1e9;
      P.forEach((p, i) => {
        const d = Math.hypot(p[0] - ptr.x, p[1] - ptr.y), lim = (ptr.touch ? 26 : 16) + nodes[i].w * 2;
        if (d < lim && d < bd) { bd = d; best = i; }
      });
      return best;
    };

    let raf, visible = true, last = performance.now();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
    io.observe(canvas);

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const dt = Math.min(now - last, 50); last = now;
      if (!drag) {
        rotY += (reduce ? 0 : 0.0022) * (dt / 16) + vY; rotX += vX;
        vY *= 0.94; vX *= 0.94;
        rotX += (0.28 - rotX) * 0.004;
      }
      const cY = Math.cos(rotY), sY = Math.sin(rotY), cX = Math.cos(rotX), sX = Math.sin(rotX);
      P = nodes.map((n) => proj(n.x, n.y, n.z, cY, sY, cX, sX));
      hover = ptr.in && !ptr.touch && !(drag && drag.moved) ? pick() : -1;
      if (active >= 0 && now - activeAt > 4000) active = -1;
      const focus = hover >= 0 ? hover : active;

      ctx.clearRect(0, 0, W, H);
      // soft core glow
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.3);
      g.addColorStop(0, rgba(pal.a[1], pal.light ? 0.1 : 0.13)); g.addColorStop(1, rgba(pal.a[1], 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      // orbit rings (equator + meridian) for a sense of volume
      ctx.lineWidth = 0.8;
      for (const plane of [0, 1]) {
        ctx.strokeStyle = rgba(pal.star, 0.1); ctx.beginPath();
        for (let k = 0; k <= 72; k++) {
          const a = (k / 72) * 6.283, c = Math.cos(a), s = Math.sin(a);
          const p = plane ? proj(c, s, 0, cY, sY, cX, sX) : proj(c, 0, s, cY, sY, cX, sX);
          k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
        }
        ctx.stroke();
      }

      // dust
      for (const d of dust) {
        const p = proj(d.x, d.y, d.z, cY, sY, cX, sX), t = (p[2] + 1.3) / 2.6;
        ctx.fillStyle = rgba(pal.star, 0.12 + 0.4 * t); ctx.beginPath(); ctx.arc(p[0], p[1], d.s * p[3] * 0.8, 0, 6.283); ctx.fill();
      }

      // edges
      for (const [i, j] of edges) {
        const a = P[i], b = P[j], t = (a[2] + b[2] + 2) / 4;
        const hot = focus >= 0 && (i === focus || j === focus);
        ctx.strokeStyle = hot ? rgba(pal.a[nodes[focus].g], 0.95) : rgba(pal.star, 0.1 + 0.32 * t);
        ctx.lineWidth = hot ? 1.6 : 0.9;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      // pointer tethers
      if (ptr.in && !ptr.touch) {
        P.forEach((p, i) => {
          const d = Math.hypot(p[0] - ptr.x, p[1] - ptr.y);
          if (d < 140) { ctx.strokeStyle = rgba(pal.a[nodes[i].g], (1 - d / 140) * 0.5); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(ptr.x, ptr.y); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
        });
      }

      // nodes back → front
      const order = P.map((_, i) => i).sort((a, b) => P[a][2] - P[b][2]);
      ctx.textBaseline = "middle";
      const wide = W >= 640;
      for (const i of order) {
        const n = nodes[i], p = P[i], t = Math.max(0, Math.min(1, (p[2] + 1.1) / 2.2));
        const col = pal.a[n.g], isF = i === focus;
        const r = (2.4 + n.w * 1.3) * p[3] * (isF ? 1.5 : 1);
        const tw = 0.85 + 0.15 * Math.sin(now / 500 + i * 1.7);
        ctx.fillStyle = rgba(col, (isF ? 0.35 : 0.14) * (0.4 + t)); ctx.beginPath(); ctx.arc(p[0], p[1], r * 3.2, 0, 6.283); ctx.fill();
        ctx.fillStyle = rgba(col, (0.45 + 0.55 * t) * tw); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 6.283); ctx.fill();
        ctx.fillStyle = rgba(pal.light ? pal.bg : [255, 255, 255], 0.85 * t); ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.38, 0, 6.283); ctx.fill();
        if (isF) { ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p[0], p[1], r * 2.3, 0, 6.283); ctx.stroke(); }
        if (isF || (wide && t > 0.55)) {
          ctx.font = `${isF ? 500 : 400} ${isF ? 13 : 11}px "Geist Mono", ui-monospace, monospace`;
          const label = n.id + (isF && n.tag ? "  ↗" : "");
          const tx = p[0] + r + 7;
          if (isF) {
            const w = ctx.measureText(label).width;
            ctx.fillStyle = rgba(pal.bg, 0.8); ctx.fillRect(tx - 6, p[1] - 11, w + 12, 22);
          }
          ctx.fillStyle = rgba(isF ? pal.ink : pal.star, isF ? 1 : 0.35 + 0.55 * t);
          ctx.fillText(label, tx, p[1] + 0.5);
        }
      }

      // click pulses
      for (let k = pulses.length - 1; k >= 0; k--) {
        const u = pulses[k], age = Math.max(0, now - u.t);
        if (age > 800) { pulses.splice(k, 1); continue; }
        const x = u.i != null ? P[u.i][0] : u.x, y = u.i != null ? P[u.i][1] : u.y;
        ctx.strokeStyle = rgba(pal.a[u.i != null ? nodes[u.i].g : 1], 0.7 * (1 - age / 800));
        ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, 6 + age * 0.09, 0, 6.283); ctx.stroke();
      }
      canvas.style.cursor = hover >= 0 ? "pointer" : "";
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); stopTheme();
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={cv} className="hero-canvas" role="img" aria-label="Interactive 3D constellation of my skills. Drag to rotate, tap a star to see related projects." />;
}
