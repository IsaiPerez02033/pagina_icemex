"use client";

import { useNavidad } from "./useNavidad";

/**
 * Escena sobre el borde superior del footer: banco de nieve, muñeco de nieve,
 * pinito con foquitos y regalos, más un saludo de temporada. Solo en temporada.
 */

/** Pinito: niveles con borde dentado, nieve en las puntas y foquitos cálidos. */
function Pinito() {
  const tiers = [
    { top: 16, bottom: 52, half: 20 },
    { top: 34, bottom: 78, half: 28 },
    { top: 54, bottom: 106, half: 36 },
    { top: 76, bottom: 134, half: 44 },
  ];
  const cx = 50;
  const lights = [
    [46, 40], [56, 47], [40, 64], [52, 70], [62, 60], [34, 92], [47, 98], [60, 88], [68, 98],
    [28, 122], [40, 127], [54, 118], [66, 126], [76, 121], [44, 84],
  ];
  const warm = ["#ffd27a", "#ff8a5c", "#ffe6a8", "#ffb347"];
  return (
    <svg className="xmas-tree" viewBox="0 0 100 150" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="xs-pine" x1="0" x2="1">
          <stop offset="0" stopColor="#0b2e18" />
          <stop offset="0.45" stopColor="#1f5a31" />
          <stop offset="1" stopColor="#0a2715" />
        </linearGradient>
        <linearGradient id="xs-trunk" x1="0" x2="1">
          <stop offset="0" stopColor="#3a2414" />
          <stop offset="0.5" stopColor="#6b4426" />
          <stop offset="1" stopColor="#2e1c0f" />
        </linearGradient>
        <radialGradient id="xs-light-glow">
          <stop offset="0" stopColor="#ffd890" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffd890" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="xs-star" cx="0.4" cy="0.35">
          <stop offset="0" stopColor="#fff6cf" />
          <stop offset="0.5" stopColor="#f2c14e" />
          <stop offset="1" stopColor="#a8761a" />
        </radialGradient>
      </defs>
      <rect x="45" y="128" width="10" height="16" rx="1.5" fill="url(#xs-trunk)" />
      {tiers.map((t, i) => {
        const teeth = 5 + i;
        const w = (t.half * 2) / teeth;
        let edge = "";
        const tips: number[] = [cx + t.half];
        for (let k = teeth; k > 0; k--) {
          const x = cx - t.half + k * w;
          edge += ` L${(x - w / 2).toFixed(1)} ${(t.bottom - 5).toFixed(1)} L${(x - w).toFixed(1)} ${t.bottom}`;
          tips.push(x - w);
        }
        return (
          <g key={i}>
            <path d={`M${cx} ${t.top} L${cx + t.half} ${t.bottom}${edge} Z`} fill="url(#xs-pine)" />
            {/* nieve acumulada sobre la punta de cada rama */}
            {tips.map((x, k) => (
              <ellipse
                key={k}
                cx={x + (x < cx ? 1.2 : -1.2)}
                cy={t.bottom - 1.6}
                rx={w * 0.32}
                ry="1.5"
                fill="#eef4fa"
                opacity={0.75 + ((k * 37) % 20) / 100}
              />
            ))}
          </g>
        );
      })}
      {lights.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="5" fill="url(#xs-light-glow)" className={i % 4 === 0 ? "xmas-glow-2" : undefined} />
          <circle cx={x} cy={y} r="1.5" fill={warm[i % warm.length]} />
        </g>
      ))}
      <circle cx={cx} cy="12" r="11" fill="url(#xs-light-glow)" />
      <path
        d="M50 3 L52.6 9.4 L59.5 9.9 L54.2 14.3 L55.9 21 L50 17.3 L44.1 21 L45.8 14.3 L40.5 9.9 L47.4 9.4 Z"
        fill="url(#xs-star)"
      />
    </svg>
  );
}

function MunecoNieve() {
  const coal = (x: number, y: number, r: number, k: string) => (
    <g key={k}>
      <circle cx={x} cy={y} r={r} fill="#18181c" />
      <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.3} fill="#fff" opacity="0.45" />
    </g>
  );
  return (
    <svg className="xmas-snowman" viewBox="0 0 140 170" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="xs-snow" cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.4" stopColor="#f1f5fa" />
          <stop offset="0.78" stopColor="#d3deea" />
          <stop offset="1" stopColor="#a7b8cc" />
        </radialGradient>
        <filter id="xs-lumpy" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="3" />
        </filter>
        <radialGradient id="xs-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.35" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="xs-carrot" x1="0" x2="1">
          <stop offset="0" stopColor="#f39a3a" />
          <stop offset="1" stopColor="#c4500d" />
        </linearGradient>
        <linearGradient id="xs-hat" x1="0" x2="1">
          <stop offset="0" stopColor="#0d0d10" />
          <stop offset="0.35" stopColor="#3b3b44" />
          <stop offset="1" stopColor="#111114" />
        </linearGradient>
        <linearGradient id="xs-scarf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d63a3f" />
          <stop offset="1" stopColor="#8a141d" />
        </linearGradient>
      </defs>

      <ellipse cx="70" cy="160" rx="50" ry="7" fill="url(#xs-shadow)" />

      {/* brazos de rama, detrás del cuerpo */}
      <g stroke="#5a3a20" strokeWidth="2.4" strokeLinecap="round" fill="none">
        <path d="M52 80 L20 62 M30 67.5 L24 56 M26 65 L14 66" />
        <path d="M88 78 L118 58 M109 64 L113 52 M113 61 L125 62" />
      </g>

      <g filter="url(#xs-lumpy)">
        <circle cx="70" cy="128" r="32" fill="url(#xs-snow)" />
        <circle cx="70" cy="83" r="23" fill="url(#xs-snow)" />
        <circle cx="70" cy="46" r="17" fill="url(#xs-snow)" />
      </g>

      {coal(70, 78, 2.2, "b1")}
      {coal(70, 89, 2.2, "b2")}
      {coal(70, 116, 2.4, "b3")}
      {coal(64, 42, 2.1, "e1")}
      {coal(76, 42, 2.1, "e2")}
      {[
        [62.5, 51.5],
        [66, 53.6],
        [70, 54.3],
        [74, 53.6],
        [77.5, 51.5],
      ].map(([x, y], i) => coal(x, y, 1.1, `m${i}`))}

      {/* nariz de zanahoria */}
      <path d="M69 44.4 L88 48.2 L69 49 Z" fill="url(#xs-carrot)" />
      <path d="M74 45.6 l0.6 3 M79 46.6 l0.4 1.8" stroke="#9c3e08" strokeWidth="0.6" opacity="0.7" />

      {/* bufanda tejida con franjas */}
      <path d="M50 59 Q70 70 90 59 L91.5 66 Q70 78 48.5 66 Z" fill="url(#xs-scarf)" />
      <path d="M80 65 L87 94 L78.5 96 L73.5 68 Z" fill="url(#xs-scarf)" />
      <path d="M75.2 76 L83.6 74.2 M76.6 82 L85 80.2" stroke="#f3e6cf" strokeWidth="2" />
      <path d="M79 96 l-0.6 4 M81.5 95.4 l0 4 M84 94.8 l0.6 4 M86.4 94.3 l1 3.8" stroke="#b3232c" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M54 63.5 Q70 72 86 63.5" stroke="#6e0f17" strokeWidth="0.7" fill="none" opacity="0.6" />

      {/* sombrero de copa ligeramente ladeado */}
      <g transform="rotate(-9 70 31)">
        <ellipse cx="70" cy="31" rx="20" ry="4.2" fill="#121215" />
        <path d="M57.5 30 L58.5 9.5 Q70 7 81.5 9.5 L82.5 30 Q70 33 57.5 30 Z" fill="url(#xs-hat)" />
        <path d="M57.9 24.5 Q70 27 82.1 24.5 L82.3 29.6 Q70 32.4 57.7 29.6 Z" fill="#9c1720" />
        <ellipse cx="70" cy="9.6" rx="11.5" ry="2.5" fill="#26262c" />
        <path d="M60 10 Q63 9 66 11" stroke="#eef4fa" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.85" />
      </g>
    </svg>
  );
}

function Regalos() {
  return (
    <svg className="xmas-gifts" viewBox="0 0 70 40" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="xs-box-red" x1="0" x2="1">
          <stop offset="0" stopColor="#8e1520" />
          <stop offset="0.5" stopColor="#c62833" />
          <stop offset="1" stopColor="#7a111b" />
        </linearGradient>
        <linearGradient id="xs-box-green" x1="0" x2="1">
          <stop offset="0" stopColor="#123d2a" />
          <stop offset="0.5" stopColor="#1f6145" />
          <stop offset="1" stopColor="#0f3322" />
        </linearGradient>
      </defs>
      <rect x="4" y="14" width="30" height="24" rx="1.5" fill="url(#xs-box-red)" />
      <rect x="2.5" y="10" width="33" height="6" rx="1.2" fill="#a51d28" />
      <rect x="16.5" y="10" width="5" height="28" fill="#e7c06a" />
      <path d="M19 10 C12 2 8 6 13 9.5 M19 10 C26 2 30 6 25 9.5" stroke="#e7c06a" strokeWidth="2" fill="none" />
      <rect x="38" y="22" width="26" height="16" rx="1.5" fill="url(#xs-box-green)" />
      <rect x="37" y="19" width="28" height="5" rx="1" fill="#1a5139" />
      <rect x="48.5" y="19" width="5" height="19" fill="#f1ece0" />
      <rect x="37" y="28" width="28" height="3.5" fill="#f1ece0" opacity="0.9" />
    </svg>
  );
}

export default function EscenaNavidad() {
  const activa = useNavidad();
  if (!activa) return null;
  const now = new Date();
  const anio = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();

  return (
    <div className="xmas-scene">
      <p className="xmas-greet">
        Felices fiestas <span aria-hidden="true">·</span> Próspero {anio}
      </p>
      <div className="xmas-figures" aria-hidden="true">
        <Pinito />
        <Regalos />
        <MunecoNieve />
      </div>
      <svg className="xmas-drift" viewBox="0 0 1000 30" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="xs-drift" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#e4ecf4" />
            <stop offset="1" stopColor="#c3d1e0" />
          </linearGradient>
        </defs>
        <path
          d="M0 30 L0 16 C40 11 80 9 130 12 C190 15 230 8 300 9 C360 10 400 15 470 13 C540 11 580 6 650 8 C710 10 750 14 810 12 C870 10 900 5 950 7 C975 8 990 11 1000 12 L1000 30 Z"
          fill="url(#xs-drift)"
        />
        <path
          d="M0 16 C40 11 80 9 130 12 C190 15 230 8 300 9 C360 10 400 15 470 13 C540 11 580 6 650 8 C710 10 750 14 810 12 C870 10 900 5 950 7 C975 8 990 11 1000 12"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.2"
          opacity="0.9"
        />
      </svg>
    </div>
  );
}
