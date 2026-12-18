// Google Search Console API — OAuth 2.0 con cuenta Gmail
// Requiere: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, SEARCH_CONSOLE_SITE_URL
//
// Setup:
// 1. Crear OAuth Client ID tipo Desktop en Google Cloud Console
// 2. Generar refresh token con: node scripts/google-refresh-token.mjs
// 3. Agregar las 3 vars en Vercel

import { google } from "googleapis";

export interface KeywordResult {
  query: string;
  impressions: number;
  clicks: number;
  ctr: number;
  position: number;
}

export async function getSearchConsoleData(): Promise<{
  keywords: KeywordResult[];
  totalImpressions: number;
  totalClicks: number;
  avgCtr: number;
  avgPosition: number;
} | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
  const siteUrl = process.env.SEARCH_CONSOLE_SITE_URL || "https://icemex.mx";

  if (!clientId || !clientSecret || !refreshToken) {
    console.warn("[SearchConsole] Falta GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET o GOOGLE_REFRESH_TOKEN");
    return null;
  }

  try {
    const auth = new google.auth.OAuth2(clientId, clientSecret, "http://localhost");
    auth.setCredentials({ refresh_token: refreshToken });
    await auth.getAccessToken();

    const searchConsole = google.webmasters({ version: "v3", auth });

    const range = {
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      endDate: new Date().toISOString().split("T")[0],
    };

    // Dos consultas: las búsquedas principales y, sin dimensiones, el total
    // del sitio. Sumar solo las búsquedas listadas se queda corto, y promediar
    // sus CTR no da el CTR real.
    const [response, totals] = await Promise.all([
      searchConsole.searchanalytics.query({
        siteUrl,
        requestBody: { ...range, dimensions: ["query"], rowLimit: 25 },
      }),
      searchConsole.searchanalytics
        .query({ siteUrl, requestBody: range })
        .catch(() => null),
    ]);

    const rows = response.data.rows || [];
    const keywords: KeywordResult[] = rows.map((r) => ({
      query: r.keys?.[0] || "unknown",
      impressions: r.impressions || 0,
      clicks: r.clicks || 0,
      ctr: Math.round((r.ctr || 0) * 100 * 10) / 10,
      position: Math.round((r.position || 0) * 10) / 10,
    }));

    const total = totals?.data.rows?.[0];
    if (total) {
      return {
        keywords,
        totalImpressions: total.impressions || 0,
        totalClicks: total.clicks || 0,
        avgCtr: (total.ctr || 0) * 100,
        avgPosition: total.position || 0,
      };
    }

    // Respaldo si la consulta de totales falla: calcular con lo listado.
    const totalImpressions = keywords.reduce((s, k) => s + k.impressions, 0);
    const totalClicks = keywords.reduce((s, k) => s + k.clicks, 0);
    const avgCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
    const avgPosition =
      totalImpressions > 0
        ? keywords.reduce((s, k) => s + k.position * k.impressions, 0) / totalImpressions
        : 0;

    return { keywords, totalImpressions, totalClicks, avgCtr, avgPosition };
  } catch (e: any) {
    const msg = e?.errors?.[0]?.message || e?.message || String(e);
    console.error("[SearchConsole] API error:", msg);
    throw new Error(`Google Search Console: ${msg}`);
  }
}
