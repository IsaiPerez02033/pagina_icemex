"use client";

import { useState, useEffect } from "react";
import React from "react";
import { motion } from "framer-motion";
import MetricCard from "@/components/dashboard/MetricCard";
import TrafficChart from "@/components/dashboard/TrafficChart";
import DeviceChart from "@/components/dashboard/DeviceChart";
import VisitorsTable from "@/components/dashboard/VisitorsTable";
import DateRangePicker from "@/components/dashboard/DateRangePicker";
import { Zap, MessageCircle, FileText, Bot, Loader2 } from "lucide-react";
import type { MetricCardData, TrafficPoint, DeviceData, TopPage, EventData } from "@/lib/admin/types";
import type { DateRange } from "@/lib/admin/types";

type IconType = React.ComponentType<{ size?: number }>;

// Los eventos llegan con su clave; aquí se les pone nombre e icono. Las claves
// en español son las de los datos simulados (sin Redis, en desarrollo).
const EVENTS: Record<string, { label: string; icon: IconType }> = {
  whatsapp_click: { label: "Clics a WhatsApp", icon: MessageCircle as IconType },
  form_submit: { label: "Formularios enviados", icon: Zap as IconType },
  pdf_download: { label: "Catálogos descargados", icon: FileText as IconType },
  chatbot_conversation: { label: "Conversaciones con el chatbot", icon: Bot as IconType },
  "WhatsApp clicks": { label: "Clics a WhatsApp", icon: MessageCircle as IconType },
  "Formularios enviados": { label: "Formularios enviados", icon: Zap as IconType },
  "Catálogo PDF descargado": { label: "Catálogos descargados", icon: FileText as IconType },
  "Chatbot conversaciones": { label: "Conversaciones con el chatbot", icon: Bot as IconType },
};

const RANGE_TEXT: Record<DateRange, string> = {
  today: "hoy",
  "7d": "últimos 7 días",
  "30d": "últimos 30 días",
};

export default function DashboardPage() {
  const [range, setRange] = useState<DateRange>("30d");
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState<"mock" | "kv" | "kv_error">("mock");
  const [ga4Id, setGa4Id] = useState<string | null>(null);
  const [kvErrorMsg, setKvErrorMsg] = useState<string | null>(null);

  // Se empieza vacío: mostrar cifras simuladas mientras carga hacía pasar
  // números falsos por reales durante un instante.
  const [metrics, setMetrics] = useState<MetricCardData[]>([]);
  const [traffic, setTraffic] = useState<TrafficPoint[]>([]);
  const [devices, setDevices] = useState<DeviceData[]>([]);
  const [pages, setPages] = useState<TopPage[]>([]);
  const [events, setEvents] = useState<EventData[]>([]);
  const [realtime, setRealtime] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    // Fetch del API
    fetch(`/api/admin/analytics?range=${range}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data?.source === "kv") {
          setDataSource("kv");
        } else if (data?.source === "kv_error") {
          setDataSource("kv_error");
          setKvErrorMsg(data?.kvError || null);
        }
        setGa4Id(data?.ga4Id || null);
        if (data.metrics) setMetrics(data.metrics);
        if (data.topPages) setPages(data.topPages);
        if (data.devices) setDevices(data.devices);
        if (data.traffic) setTraffic(data.traffic);
        if (data.events) setEvents(data.events);
        if (typeof data.realtime === "number") setRealtime(data.realtime);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [range]);

  return (
    <div style={{ maxWidth: 1400 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h2
            style={{
              color: "var(--text-primary)",
              fontSize: 24,
              marginBottom: 4,
            }}
          >
            Dashboard
            {loading && (
              <span style={{ marginLeft: 12, display: "inline-flex", alignItems: "center" }}>
                <Loader2 size={16} style={{ animation: "spin 1s linear infinite", color: "var(--text-muted)" }} />
              </span>
            )}
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, letterSpacing: "0.04em" }}>
            {loading && metrics.length === 0
              ? "Cargando"
              : dataSource === "kv"
              ? "Datos reales"
              : dataSource === "kv_error"
              ? `No se pudo leer la base de datos${kvErrorMsg ? " — " + kvErrorMsg : ""}; se muestran datos simulados`
              : "Datos simulados"}{" "}
            · {RANGE_TEXT[range]}
            {ga4Id && (
              <>
                {" · "}
                <a
                  href={`https://analytics.google.com/analytics/web/#/p${ga4Id.replace("G-", "")}/reports/reportinghub`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--accent-text)", textDecoration: "none" }}
                >
                  Ver GA4 →
                </a>
              </>
            )}
          </p>
        </div>
        <DateRangePicker value={range} onChange={setRange} />
      </div>

      {/* Metric Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {metrics.map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <MetricCard {...m} />
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <TrafficChart data={traffic} />
        <DeviceChart data={devices} />
      </div>

      {/* Events row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {events.map((e) => {
          const Icon = EVENTS[e.name]?.icon || (Zap as IconType);
          return (
            <div
              key={e.name}
              style={{
                padding: "18px",
                background: "rgba(var(--card-rgb), 0.6)",
                border: "1px solid rgba(var(--line-rgb), 0.1)",
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: "rgba(var(--accent-rgb), 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--accent-text)",
                  flexShrink: 0,
                }}
              >
                <Icon size={18} />
              </div>
              <div>
                <span
                  className="t-num"
                  style={{ fontSize: 20, color: "var(--text-primary)", display: "block", marginBottom: 6 }}
                >
                  {e.count.toLocaleString("es-MX")}
                </span>
                <span style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.04em" }}>
                  {EVENTS[e.name]?.label || e.name}
                  {e.trend !== null && e.trend !== 0 && (
                    <>
                      {" · "}
                      <span style={{ color: e.trend > 0 ? "var(--ok)" : "var(--accent-red)" }}>
                        {e.trend > 0 ? "+" : ""}{e.trend}%
                      </span>
                    </>
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Real-time + Pages */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 16,
        }}
      >
        <div
          style={{
            padding: "20px",
            background: "rgba(var(--card-rgb), 0.6)",
            border: "1px solid rgba(var(--line-rgb), 0.1)",
            borderRadius: 16,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              background: "rgba(var(--accent-rgb), 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid var(--accent)",
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: "var(--ok)",
                boxShadow: "0 0 8px var(--ok)",
                animation: "pulse-green 2s ease-in-out infinite",
              }}
            />
          </div>
          <div>
            <span
              className="t-num"
              style={{ fontSize: 26, color: "var(--text-primary)", display: "block", marginBottom: 6 }}
            >
              {realtime}
            </span>
            <span
              style={{
                fontSize: 11,
                color: "var(--text-muted)",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              Visitantes en los últimos 5 min
            </span>
          </div>
        </div>

        <VisitorsTable data={pages} />
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `@keyframes pulse-green { 0%,100% { opacity:0.6 } 50% { opacity:1 } }`,
        }}
      />
    </div>
  );
}
