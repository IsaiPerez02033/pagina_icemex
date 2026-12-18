// Genera un GOOGLE_REFRESH_TOKEN nuevo para la sección SEO del panel
// (Google Search Console).
//
// Cuándo usarlo: cuando /admin/seo o /admin/diagnostics digan que la
// autorización caducó (invalid_grant).
//
// Antes de correrlo:
//   1. En Google Cloud Console → APIs y servicios → Pantalla de consentimiento
//      de OAuth, deja la app «En producción». En modo «Prueba» el token caduca
//      a los 7 días y habría que repetir esto cada semana.
//   2. Ten a la mano el Client ID y el Client Secret (son los mismos que ya
//      están en Vercel como GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET).
//
// Uso:
//   GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... node scripts/google-refresh-token.mjs
//
// Abre el enlace que imprime, entra con la cuenta de Google que tiene acceso
// a icemex.mx en Search Console y acepta. El token aparece en esta terminal:
// guárdalo en Vercel como GOOGLE_REFRESH_TOKEN y vuelve a desplegar.

import http from "node:http";
import { google } from "googleapis";

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  console.error("Faltan GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en el entorno.");
  process.exit(1);
}

const PORT = 53682;
const REDIRECT = `http://127.0.0.1:${PORT}`;
const client = new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, REDIRECT);

const url = client.generateAuthUrl({
  access_type: "offline",
  prompt: "consent", // obliga a Google a entregar un refresh token nuevo
  scope: ["https://www.googleapis.com/auth/webmasters.readonly"],
});

const server = http.createServer(async (req, res) => {
  const params = new URL(req.url ?? "/", REDIRECT).searchParams;
  const code = params.get("code");
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  if (!code) {
    res.end(params.get("error") ? `Google respondió: ${params.get("error")}` : "Esperando la autorización…");
    return;
  }
  try {
    const { tokens } = await client.getToken(code);
    if (!tokens.refresh_token) {
      res.end("Google no entregó un refresh token. Cierra esta pestaña y vuelve a intentarlo.");
      console.error("\nSin refresh token. Revoca el acceso en myaccount.google.com/permissions y reintenta.");
    } else {
      res.end("Listo. Regresa a la terminal: ahí está el token.");
      console.log("\nGOOGLE_REFRESH_TOKEN (guárdalo en Vercel, no lo compartas):\n");
      console.log(tokens.refresh_token);
    }
  } catch (e) {
    res.end("No se pudo canjear el código. Revisa la terminal.");
    console.error("\nError al canjear el código:", e?.message ?? e);
  }
  server.close();
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("Abre este enlace en tu navegador y autoriza el acceso:\n");
  console.log(url);
});
