"use client";

import { useState, useEffect } from "react";
import MetricCard from "@/components/dashboard/MetricCard";
import type { KeywordData } from "@/lib/admin/types";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface Unavailable {
  reason: string;
  message: string;
  detail?: string;
}

export default function SeoPage() {
  const [loading, setLoading] = useState(true);
  const [isRealData, setIsRealData] = useState(false);
  const [unavailable, setUnavailable] = useState<Unavailable | null>(null);
  const [totalImpressions, setTotalImpressions] = useState(0);
  const [totalClicks, setTotalClicks] = useState(0);
  const [avgCtr, setAvgCtr] = useState(0);
  const [avgPosition, setAvgPosition] = useState(0);
  const [keywords, setKeywords] = useState<KeywordData[]>([]);

  useEffect(() => {
    fetch("/api/admin/search-console")
      .then((r) => r.json())
      .then((data) => {
        if (data?.source === "search_console") {
          setIsRealData(true);
          setTotalImpressions(data.totalImpressions || 0);
          setTotalClicks(data.totalClicks || 0);
          setAvgCtr(data.avgCtr || 0);
          setAvgPosition(data.avgPosition || 0);
          setKeywords(data.keywords || []);
        } else {
          setUnavailable({
            reason: data?.reason || "error",
            message: data?.message || "No se pudo consultar Google Search Console.",
            detail: data?.detail,
          });
        }
      })
      .catch(() =>
        setUnavailable({ reason: "error", message: "No se pudo consultar Google Search Console." })
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: 1400 }}>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ color: "var(--text-primary)", fontSize: 24, marginBottom: 4 }}>
          SEO
          {loading && <Loader2 size={16} style={{ marginLeft: 10, animation: "spin 1s linear infinite", color: "var(--text-muted)", display: "inline-block" }} />}
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
          {loading
            ? "Consultando Google Search Console"
            : isRealData
            ? "Google Search Console · datos reales · últimos 30 días"
            : "Sin conexión con Google Search Console"}
        </p>
      </div>

      {unavailable && (
        <div
          style={{
            padding: "22px 24px",
            background: "rgba(var(--card-rgb), 0.6)",
            border: "1px solid rgba(var(--accent-rgb), 0.35)",
            borderRadius: 16,
            maxWidth: 760,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <AlertCircle size={18} style={{ color: "var(--accent-red)", flexShrink: 0 }} />
            <h3 style={{ color: "var(--text-primary)", fontSize: 14, margin: 0 }}>
              Search Console desconectado
            </h3>
          </div>
          <p style={{ color: "var(--text-primary)", fontSize: 14, lineHeight: 1.6, margin: "0 0 12px" }}>
            {unavailable.message}
          </p>
          {unavailable.reason === "expired" && (
            <ol style={{ color: "var(--text-muted)", fontSize: 13, lineHeight: 1.8, margin: "0 0 12px", paddingLeft: 20 }}>
              <li>
                En Google Cloud Console → Pantalla de consentimiento de OAuth, pasa la app de
                «Prueba» a «En producción»: en modo prueba la autorización caduca cada 7 días.
              </li>
              <li>
                Genera el token con <code>node scripts/google-refresh-token.mjs</code> (instrucciones
                dentro del archivo).
              </li>
              <li>Guarda el valor como GOOGLE_REFRESH_TOKEN en Vercel y vuelve a desplegar.</li>
            </ol>
          )}
          <p style={{ color: "var(--text-muted)", fontSize: 12, lineHeight: 1.6, margin: 0 }}>
            No se muestran cifras de ejemplo: aquí solo aparecen datos reales del sitio.
            {unavailable.detail && <> Detalle técnico: {unavailable.detail}</>}
          </p>
        </div>
      )}

      {isRealData && (
        <>
          <div
            style={{
              padding: "14px 18px", marginBottom: 24,
              background: "rgba(34, 197, 94, 0.06)", border: "1px solid rgba(34, 197, 94, 0.2)", borderRadius: 12,
              display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: "var(--text-muted)",
            }}
          >
            <CheckCircle2 size={16} style={{ color: "var(--ok)", flexShrink: 0 }} />
            <span>Conectado a Google Search Console · totales de todo el sitio.</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
            <MetricCard label="Impresiones" value={totalImpressions.toLocaleString("es-MX")} change={null} icon="activity" />
            <MetricCard label="Clics" value={totalClicks.toLocaleString("es-MX")} change={null} icon="check-circle" />
            <MetricCard label="CTR" value={`${avgCtr.toFixed(1)}%`} change={null} icon="layers" />
            <MetricCard label="Posición media" value={avgPosition.toFixed(1)} change={null} icon="users" />
          </div>

          <div style={{ padding: "20px", background: "rgba(var(--card-rgb), 0.6)", border: "1px solid rgba(var(--line-rgb), 0.1)", borderRadius: 16 }}>
            <h3 style={{ color: "var(--text-primary)", fontSize: 14, marginBottom: 16 }}>Búsquedas principales</h3>
            {keywords.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: 13, lineHeight: 1.7, maxWidth: 480, margin: 0 }}>
                Aún no hay búsquedas registradas para icemex.mx en los últimos 30 días.
              </p>
            ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Búsqueda", "Impresiones", "Clics", "CTR", "Posición"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 12px", fontSize: 10, color: "var(--text-muted)", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 500, borderBottom: "1px solid rgba(var(--line-rgb), 0.08)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {keywords.map((k: KeywordData) => (
                  <tr key={k.query} style={{ borderBottom: "1px solid rgba(var(--line-rgb), 0.04)" }}>
                    <td style={{ padding: "10px 12px", color: "var(--text-primary)", fontSize: 13, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{k.query}</td>
                    <td style={{ padding: "10px 12px", color: "var(--text-muted)", fontSize: 13, fontVariantNumeric: "tabular-nums" }}>{k.impressions.toLocaleString()}</td>
                    <td style={{ padding: "10px 12px", color: "var(--accent-text)", fontSize: 13, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{k.clicks.toLocaleString()}</td>
                    <td style={{ padding: "10px 12px", color: "var(--text-muted)", fontSize: 13 }}>{k.ctr}%</td>
                    <td style={{ padding: "10px 12px", color: k.position < 10 ? "var(--ok)" : "var(--text-muted)", fontSize: 13, fontWeight: k.position < 10 ? 500 : 400 }}>
                      {k.position.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
            )}
          </div>
        </>
      )}

      <style dangerouslySetInnerHTML={{ __html: "@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}" }} />
    </div>
  );
}
