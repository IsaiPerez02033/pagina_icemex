/**
 * Franjas diagonales del manual de identidad: guinda, rojo, naranja y
 * amarillo, en el orden del isotipo. Van en una esquina (abajo a la derecha),
 * siempre salen del borde y nunca tapan texto. Es decorativo: el contenedor
 * debe tener `position: relative` y `overflow: hidden`.
 */
const STRIPES = [
  ["#ae1a1f", 24],
  ["#df0d1e", 88],
  ["#ee7e0b", 152],
  ["#fed253", 216],
] as const;

const W = 300;
const H = 420;
const STRIPE = 46;
// Inclinación de 55°: por cada unidad que sube, avanza 0.7 a la derecha.
const RUN = H * 0.7;

export default function Franjas({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `franjas ${className}` : "franjas"}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      {STRIPES.map(([color, x]) => (
        <polygon
          key={color}
          fill={color}
          points={`${x},${H} ${x + STRIPE},${H} ${x + STRIPE + RUN},0 ${x + RUN},0`}
        />
      ))}
    </svg>
  );
}
