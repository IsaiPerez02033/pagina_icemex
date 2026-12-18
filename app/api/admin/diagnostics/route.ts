import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { GA_ID } from "@/lib/ga";
import { getRedis } from "@/lib/redis";
import { getSearchConsoleData } from "@/lib/admin/google/searchConsole";

export const dynamic = "force-dynamic";

type Status = "ok" | "warn" | "error" | "skipped";
interface Check {
  name: string;
  status: Status;
  message: string;
}

// Solo se informa si cada variable existe: nunca se envía su valor (ni un
// fragmento) al navegador.
const has = (...names: string[]) => names.some((n) => !!process.env[n]);
const state = (ok: boolean) => (ok ? "Configurada" : "FALTA");

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const envVars: Record<string, string> = {
    "Redis · URL (UPSTASH_REDIS_REST_URL)": state(has("UPSTASH_REDIS_REST_URL", "KV_REST_API_URL")),
    "Redis · token (UPSTASH_REDIS_REST_TOKEN)": state(has("UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_TOKEN")),
    NEXTAUTH_SECRET: state(has("NEXTAUTH_SECRET")),
    ADMIN_EMAIL: state(has("ADMIN_EMAIL")),
    ADMIN_PASSWORD: state(has("ADMIN_PASSWORD")),
    GROQ_API_KEY: state(has("GROQ_API_KEY")),
    GOOGLE_CLIENT_ID: state(has("GOOGLE_CLIENT_ID")),
    GOOGLE_CLIENT_SECRET: state(has("GOOGLE_CLIENT_SECRET")),
    GOOGLE_REFRESH_TOKEN: state(has("GOOGLE_REFRESH_TOKEN")),
    NEXT_PUBLIC_CLARITY_ID: state(has("NEXT_PUBLIC_CLARITY_ID")),
    "Google Analytics (fijo en el código)": GA_ID,
  };

  const checks: Check[] = [];

  // 1. Redis: analíticas, leads y turno de WhatsApp.
  const redis = getRedis();
  if (!redis) {
    checks.push({
      name: "Base de datos (Redis)",
      status: "error",
      message: "Sin credenciales: no se guardan visitas ni leads.",
    });
  } else {
    try {
      await redis.ping();
      checks.push({
        name: "Base de datos (Redis)",
        status: "ok",
        message: "Responde. Aquí se guardan visitas, eventos y leads.",
      });
    } catch (e: unknown) {
      checks.push({
        name: "Base de datos (Redis)",
        status: "error",
        message: (e instanceof Error ? e.message : String(e)).slice(0, 140),
      });
    }
  }

  // 2. Search Console: alimenta la sección SEO.
  if (!has("GOOGLE_CLIENT_ID") || !has("GOOGLE_CLIENT_SECRET") || !has("GOOGLE_REFRESH_TOKEN")) {
    checks.push({
      name: "Google Search Console",
      status: "skipped",
      message: "Faltan GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET o GOOGLE_REFRESH_TOKEN.",
    });
  } else {
    try {
      await getSearchConsoleData();
      checks.push({
        name: "Google Search Console",
        status: "ok",
        message: "Autorización vigente.",
      });
    } catch (e: unknown) {
      const detail = e instanceof Error ? e.message : String(e);
      checks.push({
        name: "Google Search Console",
        status: "error",
        message: /invalid_grant/i.test(detail)
          ? "La autorización caducó o fue revocada (invalid_grant). Genera un GOOGLE_REFRESH_TOKEN nuevo con scripts/google-refresh-token.mjs."
          : detail.slice(0, 160),
      });
    }
  }

  // 3. URL de autenticación: debe ser el dominio desde el que se entra.
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const configured = process.env.NEXTAUTH_URL || "";
  let configuredHost = "";
  try {
    configuredHost = new URL(configured).host;
  } catch {
    /* vacío o inválido */
  }
  checks.push(
    process.env.NODE_ENV !== "production"
      ? { name: "URL de inicio de sesión", status: "skipped", message: "Entorno local: no aplica." }
      : !configured
      ? { name: "URL de inicio de sesión", status: "ok", message: "Se detecta sola desde el dominio." }
      : configuredHost === host
      ? { name: "URL de inicio de sesión", status: "ok", message: `Coincide con ${host}.` }
      : {
          name: "URL de inicio de sesión",
          status: "warn",
          message: `NEXTAUTH_URL en Vercel apunta a ${configuredHost || "un valor inválido"} y el panel se abre en ${host}. El código ya lo compensa en producción, pero conviene corregirla en Vercel a https://${host}.`,
        }
  );

  // 4. Clarity: mapas de calor de la sección Comportamiento.
  checks.push(
    has("NEXT_PUBLIC_CLARITY_ID")
      ? { name: "Microsoft Clarity", status: "ok", message: "El script se carga en el sitio público." }
      : { name: "Microsoft Clarity", status: "skipped", message: "Falta NEXT_PUBLIC_CLARITY_ID: no se graban sesiones." }
  );

  return NextResponse.json({ envVars, checks });
}
