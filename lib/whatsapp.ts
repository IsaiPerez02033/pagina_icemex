// Utilidad pura (server-safe) para construir URLs de WhatsApp.
//
// Los botones de WhatsApp del sitio se turnan entre los números de WA_TURNO:
// cada carga de página le toca al siguiente (ver components/WhatsAppTurno.tsx).
// En el servidor se usa el número por defecto de cada builder; en el navegador,
// una vez asignado el turno, todos los builders devuelven el número del turno.
// La lista de la sección de contacto usa buildWhatsAppUrlFijo y no rota.

const PHONE_PROYECTOS = "525575149833"; // papá
const PHONE_VENTAS = "525565448428"; // mamá

/** Números que se turnan en los botones de WhatsApp. */
export const WA_TURNO = [PHONE_PROYECTOS, PHONE_VENTAS] as const;

declare global {
  interface Window {
    __icemexWa?: string;
  }
}

const DEFAULT_MESSAGE =
  "Hola ICEMEX, me interesa cotizar productos del catálogo. ¿Pueden ayudarme?";

const url = (phone: string, message: string) =>
  `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

/** Número del turno actual en el navegador; en el servidor, el de respaldo. */
const turno = (fallback: string) =>
  (typeof window !== "undefined" && window.__icemexWa) || fallback;

/** WhatsApp para proyectos / cotizaciones (rota por turno). */
export const buildWhatsAppUrlProyectos = (message: string = DEFAULT_MESSAGE) =>
  url(turno(PHONE_PROYECTOS), message);

/** WhatsApp para venta al público (rota por turno). */
export const buildWhatsAppUrlVentas = (message: string = DEFAULT_MESSAGE) =>
  url(turno(PHONE_VENTAS), message);

/** Números fijos, sin turno: para listar cada número por separado. */
export const buildWhatsAppUrlFijo = (
  linea: "proyectos" | "ventas",
  message: string = DEFAULT_MESSAGE,
) => url(linea === "proyectos" ? PHONE_PROYECTOS : PHONE_VENTAS, message);

/**
 * @deprecated Usar buildWhatsAppUrlProyectos o buildWhatsAppUrlVentas.
 */
export const buildWhatsAppUrl = buildWhatsAppUrlProyectos;
