// Helper para enviar eventos al dashboard analytics (Upstash Redis).
// Se llama desde componentes cliente cuando ocurre una acción rastreable.
// keepalive: el evento llega aunque el clic abra otra pestaña o navegue.

export type TrackedEvent =
  | "whatsapp_click"
  | "form_submit"
  | "pdf_download"
  | "chatbot_conversation";

// Nombre del evento en Google Analytics. El formulario va como generate_lead
// (evento recomendado de GA para clientes potenciales): "form_submit" ya lo
// manda la medición optimizada de GA por su cuenta en cualquier formulario.
const GA_EVENT: Record<TrackedEvent, string> = {
  whatsapp_click: "whatsapp_click",
  form_submit: "generate_lead",
  pdf_download: "pdf_download",
  chatbot_conversation: "chatbot_conversation",
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function sendEvent(name: TrackedEvent) {
  // transport beacon: llega aunque el clic abra WhatsApp o cambie de página.
  window.gtag?.("event", GA_EVENT[name], { transport_type: "beacon" });
  fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "event", name }),
    keepalive: true,
  }).catch(() => {});
}

/** Guarda el lead del formulario en el servidor (además de abrir WhatsApp). */
export function saveLead(lead: {
  source: "contacto" | "catalogo";
  nombre?: string;
  empresa?: string;
  email?: string;
  tipo?: string;
  mensaje?: string;
}) {
  fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...lead, pagina: location.pathname }),
    keepalive: true,
  }).catch(() => {});
}
