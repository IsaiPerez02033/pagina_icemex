"use client";

import type { TopPage } from "@/lib/admin/types";

export default function VisitorsTable({ data }: { data: TopPage[] }) {
  // Tiempo y rebote solo existen en los datos simulados.
  const hasTime = data.some((r) => r.avgTime);
  const hasBounce = data.some((r) => r.bounceRate);
  const headers = ["Página", "Vistas", ...(hasTime ? ["Tiempo"] : []), ...(hasBounce ? ["Rebote"] : [])];

  if (data.length === 0) {
    return (
      <div
        style={{
          padding: "20px",
          background: "rgba(var(--card-rgb), 0.6)",
          border: "1px solid rgba(var(--line-rgb), 0.1)",
          borderRadius: 16,
        }}
      >
        <h3 style={{ color: "var(--text-primary)", fontSize: 14, marginBottom: 12 }}>Páginas más visitadas</h3>
        <p style={{ color: "var(--text-muted)", fontSize: 13, margin: 0 }}>Sin visitas en este periodo.</p>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "20px",
        background: "rgba(var(--card-rgb), 0.6)",
        border: "1px solid rgba(var(--line-rgb), 0.1)",
        borderRadius: 16,
      }}
    >
      <h3
        style={{
          color: "var(--text-primary)",
          fontSize: 14,
          fontWeight: 500,
          letterSpacing: "0.04em",
          marginBottom: 16,
        }}
      >
        Páginas más visitadas
      </h3>
      <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {headers.map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: "left",
                    padding: "10px 12px",
                    fontSize: 10,
                    color: "var(--text-muted)",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    fontWeight: 500,
                    borderBottom: "1px solid rgba(var(--line-rgb), 0.08)",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr
                key={row.page}
                style={{
                  borderBottom: "1px solid rgba(var(--line-rgb), 0.04)",
                }}
              >
                <td
                  style={{
                    padding: "12px",
                    color: "var(--text-primary)",
                    fontSize: 13,
                    maxWidth: 200,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    fontFamily: "monospace",
                    letterSpacing: "0.02em",
                  }}
                >
                  {row.page}
                </td>
                <td
                  style={{
                    padding: "12px",
                    color: "var(--accent-text)",
                    fontSize: 13,
                    fontWeight: 500,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {row.views.toLocaleString()}
                </td>
                {hasTime && (
                  <td style={{ padding: "12px", color: "var(--text-muted)", fontSize: 13 }}>
                    {row.avgTime ?? "—"}
                  </td>
                )}
                {hasBounce && (
                  <td style={{ padding: "12px", color: "var(--text-muted)", fontSize: 13 }}>
                    {row.bounceRate ?? "—"}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
