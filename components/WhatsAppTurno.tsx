"use client";

import { useEffect } from "react";
import { WA_TURNO } from "@/lib/whatsapp";

// Turna los números de WhatsApp en cada carga de página.
//
// El turno lo reparte un contador global (POST /api/wa-turno), así que todos
// los visitantes y dispositivos siguen el mismo orden: papá, mamá, papá…
// Mientras llega la respuesta (o si falla) se usa un turno local que alterna
// por navegador empezando por el primero de WA_TURNO.
//
// El número elegido se guarda en window.__icemexWa (lo usan los builders de
// lib/whatsapp), se reescriben los enlaces wa.me ya renderizados y se corrige
// cada enlace justo antes del clic. Los enlaces dentro de [data-wa-fijo] no
// se tocan.

const KEY = "icemex_wa_turno";
const SEL = 'a[href*="wa.me/"]';

function aplicar(idx: number) {
  const phone = WA_TURNO[idx];
  window.__icemexWa = phone;
  try {
    localStorage.setItem(KEY, String(idx));
  } catch {
    // sin localStorage: no pasa nada, el turno global sigue funcionando
  }
  document.querySelectorAll<HTMLAnchorElement>(SEL).forEach(corregir);
}

function corregir(a: HTMLAnchorElement) {
  const phone = window.__icemexWa;
  if (!phone || a.closest("[data-wa-fijo]")) return;
  const next = a.href.replace(/wa\.me\/\d+/, `wa.me/${phone}`);
  if (next !== a.href) a.href = next;
}

export default function WhatsAppTurno() {
  useEffect(() => {
    if (window.__icemexWa) return; // ya asignado en esta carga

    // Turno local provisional: el siguiente al último que vio este navegador.
    let local = 0;
    try {
      const prev = Number.parseInt(localStorage.getItem(KEY) ?? "", 10);
      if (!Number.isNaN(prev)) local = (prev + 1) % WA_TURNO.length;
    } catch {}
    aplicar(local);

    fetch("/api/wa-turno", { method: "POST", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { i?: unknown } | null) => {
        const i = d?.i;
        if (typeof i === "number" && Number.isInteger(i) && i >= 0 && i < WA_TURNO.length) {
          aplicar(i);
        }
      })
      .catch(() => {});

    const onPointer = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>(SEL);
      if (a) corregir(a);
    };
    // captura: corre antes de que el navegador siga el enlace
    for (const ev of ["click", "auxclick", "contextmenu", "pointerdown"]) {
      document.addEventListener(ev, onPointer, true);
    }
  }, []);

  return null;
}
