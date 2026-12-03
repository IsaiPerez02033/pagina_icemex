"use client";

import { useEffect, useRef } from "react";
import { useNavidad } from "./useNavidad";

/**
 * Nieve muy ligera sobre toda la página: pocos copos, lentos y translúcidos,
 * en un solo <canvas> sin clics. No corre con "movimiento reducido" y se pausa
 * cuando la pestaña no está visible.
 */
export default function NieveNavidad() {
  const activa = useNavidad();
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current;
    if (!activa || !c) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    type Flake = { x: number; y: number; r: number; v: number; a: number; ph: number; sw: number };
    let flakes: Flake[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();

    const make = (top: boolean): Flake => {
      const r = 1 + Math.random() ** 2 * 2.6;
      return {
        x: Math.random() * w,
        y: top ? -10 : Math.random() * h,
        r,
        v: 12 + r * 9 + Math.random() * 8, // px/s: los grandes caen un poco más rápido
        a: 0.35 + Math.random() * 0.5,
        ph: Math.random() * Math.PI * 2,
        sw: 6 + Math.random() * 14,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(90, (w * h) / 20000));
      while (flakes.length < target) flakes.push(make(false));
      flakes.length = target;
    };

    const tint = () =>
      document.documentElement.getAttribute("data-theme") === "light" ? "150, 170, 195" : "255, 255, 255";
    let rgb = tint();
    const themeObs = new MutationObserver(() => (rgb = tint()));
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v * dt;
        f.ph += dt * 0.6;
        if (f.y > h + 10) Object.assign(f, make(true));
        const x = f.x + Math.sin(f.ph) * f.sw;
        const g = ctx.createRadialGradient(x, f.y, 0, x, f.y, f.r * 1.8);
        g.addColorStop(0, `rgba(${rgb}, ${f.a})`);
        g.addColorStop(0.55, `rgba(${rgb}, ${f.a * 0.6})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      themeObs.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [activa]);

  if (!activa) return null;
  return <canvas ref={canvas} className="xmas-snow" aria-hidden="true" />;
}
