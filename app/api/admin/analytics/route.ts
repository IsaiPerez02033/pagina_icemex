import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getRedis } from "@/lib/redis";
import { getDashboardData } from "@/lib/admin/kv-store";
import {
  getDashboardMetrics,
  getTrafficData,
  getDeviceData,
  getTopPages,
  getCountries,
  getEvents,
  getRealtimeUsers,
} from "@/lib/admin/mock-data";

export const dynamic = "force-dynamic";

function mockResponse(source: "mock" | "kv_error") {
  return NextResponse.json({
    metrics: getDashboardMetrics(),
    traffic: getTrafficData(30),
    devices: getDeviceData(),
    topPages: getTopPages(),
    countries: getCountries(),
    events: getEvents(),
    realtime: getRealtimeUsers(),
    source,
    kvConnected: false,
  });
}

const RANGES: Record<string, { days: number; compare: string }> = {
  today: { days: 1, compare: "vs ayer" },
  "7d": { days: 7, compare: "vs 7 días previos" },
  "30d": { days: 30, compare: "vs 30 días previos" },
};

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const redis = getRedis();
  if (!redis) return mockResponse("mock");

  const rangeKey = req.nextUrl.searchParams.get("range") || "30d";
  const { days, compare } = RANGES[rangeKey] ?? RANGES["30d"];

  try {
    const d = await getDashboardData(redis, days);
    const fmt = (n: number) => n.toLocaleString("es-MX");

    return NextResponse.json({
      metrics: [
        { label: "Visitantes", value: fmt(d.visitors), change: d.visitorsChange, icon: "users" },
        { label: "Páginas vistas", value: fmt(d.pageViews), change: d.pageViewsChange, icon: "activity" },
        {
          label: "Páginas por visita",
          value: d.pagesPerVisit.toFixed(1),
          change: d.pagesPerVisitChange,
          icon: "layers",
        },
        {
          label: "Contactos (WhatsApp + formulario)",
          value: fmt(d.contacts),
          change: d.contactsChange,
          icon: "check-circle",
        },
      ].map((m) => ({ ...m, changeLabel: compare })),
      traffic: d.traffic,
      devices: d.devices.map((x) => ({ name: x.device, value: x.percentage })),
      topPages: d.topPages.map((p) => ({ page: p.path, views: p.views })),
      countries: d.countries,
      events: d.events,
      realtime: d.realtime,
      range: rangeKey in RANGES ? rangeKey : "30d",
      source: "kv",
      kvConnected: true,
    });
  } catch (e) {
    console.error("[analytics]", e);
    return mockResponse("kv_error");
  }
}
