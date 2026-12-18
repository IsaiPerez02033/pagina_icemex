"use client";

import { motion } from "framer-motion";
import { Users, Activity, TrendingDown, CheckCircle, Layers, Minus, TrendingUp, TrendingDown as TrendingDownIcon } from "lucide-react";
import type { MetricCardData } from "@/lib/admin/types";

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  users: Users as React.ComponentType<{ size?: number }>,
  activity: Activity as React.ComponentType<{ size?: number }>,
  "trending-down": TrendingDown as React.ComponentType<{ size?: number }>,
  "check-circle": CheckCircle as React.ComponentType<{ size?: number }>,
  layers: Layers as React.ComponentType<{ size?: number }>,
};

export default function MetricCard({ label, value, change, icon, changeLabel = "vs ayer" }: MetricCardData) {
  const Icon = (iconMap[icon] || Activity) as React.ComponentType<{ size?: number }>;
  const isPositive = (change ?? 0) > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        padding: "20px",
        background: "rgba(var(--card-rgb), 0.6)",
        border: "1px solid rgba(var(--line-rgb), 0.1)",
        borderRadius: 16,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span
          style={{
            fontSize: 11,
            color: "var(--text-muted)",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          {label}
        </span>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: "rgba(var(--accent-rgb), 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--accent-text)",
          }}
        >
          <Icon size={16} />
        </div>
      </div>

      <div>
        <span className="t-num" style={{ fontSize: 28, color: "var(--text-primary)" }}>
          {value}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, minHeight: 18 }}>
        {change === null ? (
          // Aún no hay un periodo anterior completo guardado.
          <span style={{ color: "var(--text-muted)" }}>Sin comparación todavía</span>
        ) : change === 0 ? (
          <>
            <Minus size={14} color="var(--text-muted)" />
            <span style={{ color: "var(--text-muted)", fontWeight: 500 }}>Sin cambio</span>
            <span style={{ color: "var(--text-muted)" }}>{changeLabel}</span>
          </>
        ) : (
          <>
            {isPositive ? (
              <TrendingUp size={14} color="var(--ok)" />
            ) : (
              <TrendingDownIcon size={14} color="var(--accent-red)" />
            )}
            <span style={{ color: isPositive ? "var(--ok)" : "var(--accent-red)", fontWeight: 500 }}>
              {isPositive ? "+" : ""}{change}%
            </span>
            <span style={{ color: "var(--text-muted)" }}>{changeLabel}</span>
          </>
        )}
      </div>
    </motion.div>
  );
}
