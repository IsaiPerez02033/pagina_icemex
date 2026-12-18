"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, X, Loader2, AlertTriangle } from "lucide-react";

type Status = "ok" | "warn" | "error" | "skipped";

const TONE: Record<Status, { label: string; color: string; bg: string; border: string }> = {
  ok: { label: "Correcto", color: "var(--ok)", bg: "rgba(34,197,94,0.1)", border: "rgba(34,197,94,0.3)" },
  error: {
    label: "Error",
    color: "var(--accent-red)",
    bg: "rgba(var(--accent-rgb), 0.1)",
    border: "rgba(var(--accent-rgb), 0.4)",
  },
  warn: {
    label: "Atención",
    color: "var(--accent-orange)",
    bg: "rgba(238,126,11,0.12)",
    border: "rgba(238,126,11,0.4)",
  },
  skipped: {
    label: "Sin configurar",
    color: "var(--text-muted)",
    bg: "rgba(var(--line-rgb), 0.08)",
    border: "rgba(var(--line-rgb), 0.15)",
  },
};

export default function DiagnosticsPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin/diagnostics")
      .then((r) => r.json())
      .then(setData)
      .catch((e) => setData({ error: String(e) }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 80 }}>
        <Loader2 size={32} style={{ animation: "spin 1s linear infinite", color: "var(--accent-text)" }} />
        <p style={{ color: "var(--text-muted)", marginTop: 16 }}>Ejecutando diagnóstico de conexiones...</p>
        <style dangerouslySetInnerHTML={{ __html: "@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}" }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <h2 style={{ color: "var(--text-primary)", fontSize: 24, marginBottom: 8 }}>
        Diagnóstico de conexiones
      </h2>
      <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 32 }}>
        Estado actual de todas las variables de entorno y APIs
      </p>

      {/* Env vars */}
      <section style={{ marginBottom: 40 }}>
        <h3 style={{ color: "var(--accent-text)", fontSize: 13, marginBottom: 16 }}>
          Variables de entorno
        </h3>
        <div style={{ display: "grid", gap: 8 }}>
          {data?.envVars &&
            Object.entries(data.envVars).map(([key, value]) => (
              <div
                key={key}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                  padding: "10px 16px",
                  background: "rgba(var(--card-rgb), 0.6)",
                  borderRadius: 10,
                  border: "1px solid rgba(var(--line-rgb), 0.1)",
                }}
              >
                <span style={{ color: "var(--text-primary)", fontSize: 13 }}>{key}</span>
                <span
                  style={{
                    color: String(value).includes("FALTA") ? "var(--accent-red)" : "var(--ok)",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  {String(value)}
                </span>
              </div>
            ))}
        </div>
      </section>

      {/* Pruebas de conexión */}
      <section>
        <h3 style={{ color: "var(--accent-text)", fontSize: 13, marginBottom: 16 }}>
          Pruebas de conexión
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {(data?.checks ?? []).map((c: { name: string; status: Status; message: string }) => {
            const tone = TONE[c.status];
            return (
              <motion.div
                key={c.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  padding: "16px",
                  background: "rgba(var(--card-rgb), 0.6)",
                  borderRadius: 12,
                  border: `1px solid ${tone.border}`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6, flexWrap: "wrap" }}>
                  {c.status === "ok" ? (
                    <Check size={16} color="var(--ok)" />
                  ) : c.status === "error" ? (
                    <X size={16} color="var(--accent-red)" />
                  ) : c.status === "warn" ? (
                    <AlertTriangle size={16} color="var(--accent-orange)" />
                  ) : (
                    <AlertTriangle size={16} color="var(--text-muted)" />
                  )}
                  <span style={{ color: "var(--text-primary)", fontSize: 14, fontWeight: 600 }}>{c.name}</span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: 99,
                      color: tone.color,
                      background: tone.bg,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    {tone.label}
                  </span>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: 12, lineHeight: 1.6, margin: 0 }}>{c.message}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <p style={{ color: "var(--text-muted)", fontSize: 12, lineHeight: 1.7, marginTop: 32 }}>
        Las variables se cambian en Vercel → Settings → Environment Variables y aplican al siguiente
        despliegue. Por seguridad aquí solo se indica si existen, nunca su valor.
      </p>
    </div>
  );
}
