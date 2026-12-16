import { NextRequest, NextResponse } from "next/server";
import { getRedis } from "@/lib/redis";
import { getClientIp, hashIp, isSameOrigin, rateLimit } from "@/lib/security";
import { WA_TURNO } from "@/lib/whatsapp";

// Turno global de WhatsApp: cada carga de página pide el siguiente turno y
// el contador compartido en Redis los reparte en orden (papá, mamá, papá…)
// entre todos los visitantes. Sin Redis responde 503 y el navegador usa su
// turno local (components/WhatsAppTurno.tsx).

export const dynamic = "force-dynamic";

const KEY = "icemex:wa:turno";
const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req.headers)) {
    return NextResponse.json({ ok: false }, { status: 403, headers: NO_STORE });
  }

  const redis = getRedis();
  if (!redis) return NextResponse.json({ ok: false }, { status: 503, headers: NO_STORE });

  const visitor = hashIp(getClientIp(req.headers));
  if (!(await rateLimit(`wa:${visitor}`, 40, 60))) {
    return NextResponse.json({ ok: false }, { status: 429, headers: NO_STORE });
  }

  try {
    const n = await redis.incr(KEY);
    const i = (n - 1) % WA_TURNO.length;
    return NextResponse.json({ ok: true, i }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500, headers: NO_STORE });
  }
}
