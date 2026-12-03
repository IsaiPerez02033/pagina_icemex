"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { esTemporadaNavidad } from "@/lib/temporada";

/**
 * Guirnalda navideña que cuelga del borde inferior del menú: pino, focos de
 * vidrio tipo C7 y esferas. Solo aparece en temporada (ver lib/temporada.ts);
 * el resto del año no renderiza nada. Es decorativa: sin clics, oculta a
 * lectores de pantalla y sin parpadeo con "movimiento reducido".
 */

const BULBS = ["red", "amber", "green", "blue", "white"] as const;
type Bulb = (typeof BULBS)[number];

const BULB_COLOR: Record<Bulb, { hot: string; mid: string; edge: string }> = {
  red: { hot: "#fff1dc", mid: "#ff6a4a", edge: "#a8160f" },
  amber: { hot: "#fff7e0", mid: "#ffb43c", edge: "#b45a08" },
  green: { hot: "#f2ffe6", mid: "#5fcf68", edge: "#13682a" },
  blue: { hot: "#eef4ff", mid: "#5f93ff", edge: "#1a3a9c" },
  white: { hot: "#ffffff", mid: "#ffe9b8", edge: "#c9a35c" },
};

const ORNAMENTS = [
  { light: "#ff7a72", base: "#b3121b", dark: "#4f0509" },
  { light: "#fff0b0", base: "#c9962c", dark: "#5e3f08" },
  { light: "#e9edf2", base: "#9aa4ae", dark: "#3c434a" },
];

const NEEDLES = ["#0f2a17", "#173a20", "#1f4a29", "#2a5c33", "#3d7240"];

/** PRNG determinista: la guirnalda se ve igual en cada visita. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => n.toFixed(1);

function build(width: number) {
  const mobile = width < 640;
  const spacing = mobile ? 104 : 156;
  const sag = mobile ? 8 : 12;
  const top = 3;
  const swags = Math.max(2, Math.round(width / spacing));
  const step = width / swags;
  const scale = mobile ? 0.78 : 1;

  const needles: string[] = NEEDLES.map(() => "");
  const wire: string[] = [];
  const bulbs: { x: number; y: number; r: number; color: Bulb; twinkle: number }[] = [];
  const ornaments: { x: number; len: number; r: number; c: number }[] = [];

  let colorIdx = 0;
  for (let s = 0; s < swags; s++) {
    const rand = rng(1225 + s * 97);
    const x0 = s * step;
    const x1 = x0 + step;
    const cx = (x0 + x1) / 2;
    const cy = top + sag * 2;
    const at = (t: number) => {
      const u = 1 - t;
      return {
        x: u * u * x0 + 2 * u * t * cx + t * t * x1,
        y: u * u * top + 2 * u * t * cy + t * t * top,
        a: Math.atan2(2 * u * (cy - top) + 2 * t * (top - cy), 2 * u * (cx - x0) + 2 * t * (x1 - cx)),
      };
    };
    wire.push(`M${f(x0)} ${f(top)}Q${f(cx)} ${f(cy)} ${f(x1)} ${f(top)}`);

    // Ramas de pino: agujas cortas a ambos lados del cable, de oscuro (atrás)
    // a claro (puntas), con ángulo y largo aleatorios.
    const samples = Math.round(step / (mobile ? 2.2 : 1.8));
    for (let i = 0; i <= samples; i++) {
      const p = at(i / samples);
      const per = mobile ? 5 : 6;
      for (let k = 0; k < per; k++) {
        const side = rand() < 0.5 ? -1 : 1;
        const ang = p.a + side * (0.5 + rand() * 1.15) + Math.PI * (rand() < 0.35 ? 1 : 0);
        const len = (mobile ? 3.5 : 4.5) + rand() * (mobile ? 4 : 6);
        const ox = p.x + (rand() - 0.5) * 3;
        const oy = p.y + (rand() - 0.5) * 3;
        const shade = Math.min(NEEDLES.length - 1, Math.floor(rand() * rand() * NEEDLES.length + (k === per - 1 ? 2 : 0)));
        needles[shade] += `M${f(ox)} ${f(oy)}l${f(Math.cos(ang) * len)} ${f(Math.sin(ang) * len)}`;
      }
    }

    // Focos: repartidos a lo largo de la curva, colgando con leve inclinación.
    const n = mobile ? 3 : 4;
    for (let j = 0; j < n; j++) {
      const p = at((j + 0.5 + (rand() - 0.5) * 0.3) / n);
      const color = BULBS[colorIdx++ % BULBS.length];
      bulbs.push({
        x: p.x,
        y: p.y + 1.5,
        r: (rand() - 0.5) * 36,
        color,
        twinkle: rand() < 0.3 ? 1 + Math.floor(rand() * 3) : 0,
      });
    }

    // Esferas colgando en los puntos de amarre (no en los extremos).
    if (s > 0) {
      ornaments.push({
        x: x0,
        len: (mobile ? 5 : 7) + rand() * (mobile ? 4 : 8),
        r: (mobile ? 4.6 : 6.2) + rand() * 1.2,
        c: s % ORNAMENTS.length,
      });
    }
  }

  return { needles, wire: wire.join(""), bulbs, ornaments, top, scale, height: mobile ? 34 : 48 };
}

export default function GuirnaldaNavidad() {
  const [activa, setActiva] = useState(false);
  const [width, setWidth] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("navidad");
    setActiva(q === "1" ? true : q === "0" ? false : esTemporadaNavidad());
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!activa || !el) return;
    let raf = 0;
    const ro = new ResizeObserver(([e]) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setWidth(Math.round(e.contentRect.width)));
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [activa]);

  const g = useMemo(() => (width > 0 ? build(width) : null), [width]);

  if (!activa) return null;

  return (
    <div ref={box} className="xmas-garland" aria-hidden="true">
      {g && (
        <svg width={width} height={g.height} viewBox={`0 0 ${width} ${g.height}`} focusable="false">
          <defs>
            {BULBS.map((b) => (
              <radialGradient key={b} id={`xg-bulb-${b}`} cx="0.42" cy="0.45" r="0.75">
                <stop offset="0" stopColor={BULB_COLOR[b].hot} />
                <stop offset="0.38" stopColor={BULB_COLOR[b].mid} />
                <stop offset="1" stopColor={BULB_COLOR[b].edge} />
              </radialGradient>
            ))}
            {BULBS.map((b) => (
              <radialGradient key={b} id={`xg-glow-${b}`}>
                <stop offset="0" stopColor={BULB_COLOR[b].mid} stopOpacity="0.55" />
                <stop offset="0.45" stopColor={BULB_COLOR[b].mid} stopOpacity="0.16" />
                <stop offset="1" stopColor={BULB_COLOR[b].mid} stopOpacity="0" />
              </radialGradient>
            ))}
            {ORNAMENTS.map((o, i) => (
              <radialGradient key={i} id={`xg-orn-${i}`} cx="0.36" cy="0.32" r="0.8">
                <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
                <stop offset="0.12" stopColor={o.light} />
                <stop offset="0.55" stopColor={o.base} />
                <stop offset="1" stopColor={o.dark} />
              </radialGradient>
            ))}
            <linearGradient id="xg-cap" x1="0" x2="1">
              <stop offset="0" stopColor="#6b5a2e" />
              <stop offset="0.45" stopColor="#e6d39a" />
              <stop offset="1" stopColor="#5a4a22" />
            </linearGradient>
          </defs>

          {/* Esferas (detrás del pino, colgando de un hilo) */}
          {g.ornaments.map((o, i) => (
            <g key={i} transform={`translate(${f(o.x)} ${g.top + 2})`}>
              <line y2={o.len} stroke="#c9b27a" strokeWidth="0.6" opacity="0.8" />
              <rect x={-o.r * 0.32} y={o.len} width={o.r * 0.64} height={o.r * 0.42} rx="0.6" fill="url(#xg-cap)" />
              <circle cy={o.len + o.r * 0.4 + o.r} r={o.r} fill={`url(#xg-orn-${o.c})`} />
            </g>
          ))}

          {/* Resplandor de los focos */}
          {g.bulbs.map((b, i) => (
            <circle
              key={i}
              className={b.twinkle ? `xmas-glow xmas-glow-${b.twinkle}` : "xmas-glow"}
              cx={f(b.x)}
              cy={f(b.y + 11 * g.scale)}
              r={15 * g.scale}
              fill={`url(#xg-glow-${b.color})`}
            />
          ))}

          {/* Cuerpo de la guirnalda: rellena los huecos entre agujas */}
          <path d={g.wire} fill="none" stroke="#0b2112" strokeWidth={g.scale * 7} strokeLinecap="round" opacity="0.9" />
          <path d={g.wire} fill="none" stroke="#16241a" strokeWidth="1.3" />
          {g.needles.slice(0, 3).map((d, i) => (
            <path key={i} d={d} stroke={NEEDLES[i]} strokeWidth="1.15" strokeLinecap="round" />
          ))}

          {/* Focos tipo C7: socket verde + vidrio con brillo especular */}
          {g.bulbs.map((b, i) => (
            <g key={i} transform={`translate(${f(b.x)} ${f(b.y)}) rotate(${f(b.r)}) scale(${g.scale})`}>
              <rect x="-2.6" y="-1" width="5.2" height="6.6" rx="1" fill="#1d3a22" />
              <rect x="-2.6" y="1.2" width="5.2" height="0.7" fill="#0e1f12" />
              <path d="M-3.4 5.2C-4.8 8.6-4.3 12.8 0 18C4.3 12.8 4.8 8.6 3.4 5.2Z" fill={`url(#xg-bulb-${b.color})`} />
              <ellipse cx="-1.4" cy="9" rx="0.75" ry="2.4" fill="#fff" opacity="0.55" />
            </g>
          ))}

          {/* Puntas del pino al frente: tapan los sockets como en una guirnalda real */}
          {g.needles.slice(3).map((d, i) => (
            <path key={i} d={d} stroke={NEEDLES[i + 3]} strokeWidth="1.05" strokeLinecap="round" />
          ))}
        </svg>
      )}
    </div>
  );
}
