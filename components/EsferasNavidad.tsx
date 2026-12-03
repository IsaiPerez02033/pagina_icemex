"use client";

import { useNavidad } from "./useNavidad";

/**
 * Tres esferas de vidrio colgando del borde superior de una sección, con un
 * vaivén casi imperceptible. El padre debe tener position: relative.
 */
const ESFERAS = [
  { len: 46, r: 15, light: "#ff7a72", base: "#b3121b", dark: "#4f0509", delay: "0s" },
  { len: 78, r: 11, light: "#fff0b0", base: "#c9962c", dark: "#5e3f08", delay: "-2.2s" },
  { len: 30, r: 19, light: "#dfe9f5", base: "#8fa3b8", dark: "#344150", delay: "-4.1s" },
];

export default function EsferasNavidad() {
  const activa = useNavidad();
  if (!activa) return null;

  return (
    <div className="xmas-baubles" aria-hidden="true">
      {ESFERAS.map((e, i) => {
        const h = e.len + e.r * 2 + 10;
        const w = e.r * 2 + 4;
        const id = `xb-${i}`;
        return (
          <svg
            key={i}
            className="xmas-bauble"
            style={{ animationDelay: e.delay }}
            width={w}
            height={h}
            viewBox={`${-w / 2} 0 ${w} ${h}`}
            focusable="false"
          >
            <defs>
              <radialGradient id={id} cx="0.34" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
                <stop offset="0.1" stopColor={e.light} />
                <stop offset="0.55" stopColor={e.base} />
                <stop offset="1" stopColor={e.dark} />
              </radialGradient>
              <linearGradient id={`${id}-cap`} x1="0" x2="1">
                <stop offset="0" stopColor="#6b5a2e" />
                <stop offset="0.45" stopColor="#e6d39a" />
                <stop offset="1" stopColor="#5a4a22" />
              </linearGradient>
            </defs>
            <line x1="0" x2="0" y1="0" y2={e.len} stroke="#c9b27a" strokeWidth="0.8" opacity="0.75" />
            <path d={`M-1.6 ${e.len} a1.6 2.2 0 1 1 3.2 0`} fill="none" stroke="#c9b27a" strokeWidth="0.8" />
            <rect x={-e.r * 0.3} y={e.len + 1} width={e.r * 0.6} height={e.r * 0.38} rx="0.8" fill={`url(#${id}-cap)`} />
            <circle cy={e.len + 1 + e.r * 0.36 + e.r} r={e.r} fill={`url(#${id})`} />
            {/* reflejo de ventana en el vidrio */}
            <ellipse
              cx={-e.r * 0.38}
              cy={e.len + 1 + e.r * 0.36 + e.r * 0.62}
              rx={e.r * 0.16}
              ry={e.r * 0.28}
              fill="#fff"
              opacity="0.5"
              transform={`rotate(28 ${-e.r * 0.38} ${e.len + 1 + e.r * 0.36 + e.r * 0.62})`}
            />
          </svg>
        );
      })}
    </div>
  );
}
