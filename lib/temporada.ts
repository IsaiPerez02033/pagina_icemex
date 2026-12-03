/**
 * Temporada navideña: del 1 de diciembre al 6 de enero (Día de Reyes),
 * con la fecha de la Ciudad de México. Fuera de ese rango la decoración no se
 * renderiza, así que el sitio vuelve solo a como estaba cada año.
 *
 * Para revisarla fuera de temporada: ?navidad=1 (forzar) o ?navidad=0 (ocultar).
 */
export function esTemporadaNavidad(fecha: Date = new Date()): boolean {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
    month: "numeric",
    day: "numeric",
  }).formatToParts(fecha);
  const mes = Number(partes.find((p) => p.type === "month")?.value);
  const dia = Number(partes.find((p) => p.type === "day")?.value);
  return mes === 12 || (mes === 1 && dia <= 6);
}
