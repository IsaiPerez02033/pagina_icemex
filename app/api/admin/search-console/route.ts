import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getSearchConsoleData } from "@/lib/admin/google/searchConsole";

export const dynamic = "force-dynamic";

const ENV_VARS = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN"];

/** Traduce el error de Google a algo que diga qué hacer. */
function explain(error: string) {
  if (/invalid_grant/i.test(error)) {
    return {
      reason: "expired",
      message:
        "La autorización de Google caducó o fue revocada. Hay que generar un GOOGLE_REFRESH_TOKEN nuevo y guardarlo en Vercel.",
    };
  }
  if (/permission|forbidden|403/i.test(error)) {
    return {
      reason: "forbidden",
      message:
        "La cuenta de Google autorizada no tiene acceso a esta propiedad en Search Console, o SEARCH_CONSOLE_SITE_URL no coincide con la propiedad.",
    };
  }
  return { reason: "error", message: "Google Search Console no respondió." };
}

// Si no hay conexión NO se devuelven cifras de ejemplo: en el panel pasaban
// por datos reales del sitio.
export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const missing = ENV_VARS.filter((v) => !process.env[v]);
  if (missing.length > 0) {
    return NextResponse.json({
      source: "unavailable",
      reason: "not_configured",
      message: `Faltan variables en Vercel: ${missing.join(", ")}.`,
    });
  }

  try {
    const data = await getSearchConsoleData();
    if (data) return NextResponse.json({ ...data, source: "search_console" });
    return NextResponse.json({ source: "unavailable", ...explain("") });
  } catch (e: unknown) {
    const detail = e instanceof Error ? e.message : String(e);
    console.error("[SearchConsole Route]", detail);
    return NextResponse.json({ source: "unavailable", ...explain(detail), detail });
  }
}
