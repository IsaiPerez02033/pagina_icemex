import type { Metadata, Viewport } from "next";
import { Archivo, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import { GA_ID } from "@/lib/ga";


const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
});

// Archivo con eje de ancho: los títulos usan Archivo Expanded (wdth 125),
// ExtraBold y Black, como marca el manual de identidad.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://icemex.mx"),
  title: {
    default: "ICEMEX — Iluminación pública, postes y material eléctrico en México",
    template: "%s · ICEMEX",
  },
  description:
    "Más de 20 años fabricando y distribuyendo luminarias LED, postes, herrajes y material eléctrico. Alumbrado público, solar e instalación de cámaras en México.",
  keywords: [
    "ICEMEX",
    "iluminación pública",
    "luminarias LED",
    "postes cónicos",
    "postes rectos",
    "postes circulares",
    "herrajes",
    "bases de concreto",
    "brazos",
    "material eléctrico",
    "alumbrado público",
    "iluminación solar",
    "reflectores LED",
    "luminarias urbanas",
    "bolardos",
    "fabricación de postes",
    "cámaras de seguridad",
    "instalación de cámaras",
    "venta de cámaras",
    "cámaras de vigilancia",
    "CCTV",
    "videovigilancia",
    "sistemas de seguridad",
    "cámaras IP",
    "seguridad",
    "México",
    "Huehuetoca",
    "Estado de México",
  ],
  authors: [{ name: "ICEMEX S.A. de C.V." }],
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: "https://icemex.mx",
    siteName: "ICEMEX",
    title: "ICEMEX — Iluminando el futuro de México",
    description:
      "Fabricación, distribución y comercialización de material eléctrico, herrajes, postería y luminarias LED. +20 años iluminando México.",
    images: [
      {
        url: "/opengraph-image.png?v=2",
        width: 1200,
        height: 630,
        alt: "ICEMEX — Iluminación pública y material eléctrico",
      },
    ],
  },
  // Solo el tipo de tarjeta: título, descripción e imagen salen de cada página.
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
  verification: {
    google: "4mP768N3j_ujGtXneggK335WwUEprNw3ubCJN5m1-Fk",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#1d1d1b",
};

const themeBootstrap = `
(function() {
  try {
    var stored = localStorage.getItem('icemex-theme');
    var theme = stored;
    if (theme !== 'light' && theme !== 'dark') {
      theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark';
    }
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning className={`${inter.variable} ${archivo.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              name: "ICEMEX S.A. de C.V.",
              alternateName: "ICEMEX",
              description:
                "Fabricación, distribución y comercialización de material eléctrico, herrajes, postería y luminarias LED, e instalación de cámaras de seguridad (CCTV). Alumbrado público, iluminación solar, postes, reflectores, brazos y videovigilancia en México desde 2004.",
              url: "https://icemex.mx",
              telephone: "+52 593 916 3264",
              email: "icemexjorobas@gmail.com",
              address: {
                "@type": "PostalAddress",
                streetAddress: "Jorobas, Local 23D",
                addressLocality: "Huehuetoca",
                addressRegion: "Estado de México",
                addressCountry: "MX",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: 19.8489,
                longitude: -99.2052,
              },
              openingHoursSpecification: {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                opens: "09:00",
                closes: "18:00",
              },
              sameAs: [
                "https://www.facebook.com/icemex3",
                "https://www.instagram.com/icemex",
                "https://www.tiktok.com/@icemex3",
                "https://www.linkedin.com/in/icemex-sa-de-cv-08784113a",
              ],
              knowsAbout: [
                "Alumbrado público",
                "Iluminación LED",
                "Iluminación solar",
                "Postes cónicos",
                "Postes rectos circulares",
                "Reflectores LED",
                "Brazos y herrajes",
                "Bases de concreto",
                "Material eléctrico",
                "Luminarias urbanas",
                "Cámaras de seguridad",
                "Videovigilancia CCTV",
                "Instalación de cámaras",
              ],
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Catálogo ICEMEX 2026",
                itemListElement: [
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Alumbrado público" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Iluminación solar" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Luminarios urbanos" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Reflectores" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Luminarios comerciales" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Postes y postería" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Brazos y herrajes" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Instalación de cámaras de seguridad (CCTV)" } },
                ],
              },
            }),
          }}
        />
        {process.env.NEXT_PUBLIC_CLARITY_ID && (
          <script
            dangerouslySetInnerHTML={{
              // Clarity se carga en la primera interacción o 4 s después de
              // `load`: no compite con la carga inicial ni con la hidratación.
              __html: `(function(){var done=false;function go(){if(done)return;done=true;(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${process.env.NEXT_PUBLIC_CLARITY_ID}");}["pointerdown","keydown","touchstart","scroll"].forEach(function(e){addEventListener(e,go,{once:true,passive:true})});addEventListener("load",function(){setTimeout(go,4000)});})();`,
            }}
          />
        )}
        <script
          dangerouslySetInnerHTML={{
            // gtag() se define y configura de inmediato (los eventos se encolan
            // en dataLayer), pero gtag.js (~150 KB) se descarga hasta que la
            // página terminó de cargar: no compite con el hero en celular.
            // El panel /admin no se mide.
            __html: `if(location.pathname.indexOf('/admin')!==0){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${GA_ID}');(function(){function go(){var s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';document.head.appendChild(s)}if(document.readyState==='complete')go();else addEventListener('load',function(){(window.requestIdleCallback||setTimeout)(go,{timeout:1500})})})()}`,
          }}
        />
      </head>
      <body>

        {children}
        <Analytics />
      </body>
    </html>
  );
}
