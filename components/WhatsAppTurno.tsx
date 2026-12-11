"use client";

import { useEffect } from "react";
import { WA_TURNO } from "@/lib/whatsapp";

// Turna los números de WhatsApp: cada carga de página usa el siguiente de
// WA_TURNO. El navegador recuerda el último turno en localStorage; en la
// primera visita el turno inicial es al azar para que el reparto sea parejo.
//
// Además de fijar window.__icemexWa (que usan los builders de lib/whatsapp),
// reescribe los enlaces wa.me que ya se renderizaron en el servidor y los
// corrige justo antes de cada clic. Los enlaces dentro de [data-wa-fijo]
// no se tocan.

const KEY = "icemex_wa_turno";
const SEL = 'a[href*="wa.me/"]';

export default function WhatsAppTurno() {
  useEffect(() => {
    if (window.__icemexWa) return; // ya asignado en esta carga

    const n = WA_TURNO.length;
    const azar = Math.floor(Math.random() * n);
    let idx = azar;
    try {
      const prev = Number.parseInt(localStorage.getItem(KEY) ?? "", 10);
      idx = Number.isNaN(prev) ? azar : (prev + 1) % n;
      localStorage.setItem(KEY, String(idx));
    } catch {
      // sin localStorage (modo privado estricto): queda el turno al azar
    }

    const phone = WA_TURNO[idx];
    window.__icemexWa = phone;

    const fix = (a: HTMLAnchorElement) => {
      if (a.closest("[data-wa-fijo]")) return;
      const next = a.href.replace(/wa\.me\/\d+/, `wa.me/${phone}`);
      if (next !== a.href) a.href = next;
    };

    document.querySelectorAll<HTMLAnchorElement>(SEL).forEach(fix);

    const onPointer = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>(SEL);
      if (a) fix(a);
    };
    // captura: corre antes de que el navegador siga el enlace
    for (const ev of ["click", "auxclick", "contextmenu", "pointerdown"]) {
      document.addEventListener(ev, onPointer, true);
    }
  }, []);

  return null;
}
