import type { Metadata } from "next";
import Script from "next/script";
import { cuerpo, titulos } from "@/lib/fonts";
import "./globals.css";

// Mismo Google Tag que el resto de gexplo.com, para que el blog y el sitio
// reporten a una unica propiedad de GA4 (G-TH5D494YJD) en vez de medirse aparte.
const GOOGLE_TAG = 'GT-NBJMN4RR';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://blog.gexplo.com';
// Las imágenes OG se generan siempre en el subdominio (app en Vercel).
const OG_ORIGIN = 'https://blog.gexplo.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'GEXPLO · Laboratorio Editorial',
    template: '%s · GEXPLO',
  },
  description:
    'Bitácora del CEO de GEXPLO. Documentación semanal de la transformación de una consultora ambiental a empresa tecnológica basada en datos, trazabilidad e inteligencia.',
  keywords: ['geociencia', 'ambiente', 'hidrogeología', 'datos', 'trazabilidad', 'monitoreo', 'IA', 'blockchain', 'GEXPLO'],
  authors: [{ name: 'GEXPLO', url: SITE_URL }],
  creator: 'GEXPLO',
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    url: SITE_URL,
    siteName: 'GEXPLO · Laboratorio Editorial',
    title: 'GEXPLO · Laboratorio Editorial',
    description:
      'Bitácora del CEO. Documentación semanal de decisiones, aprendizajes y evolución real de GEXPLO.',
    images: [
      {
        url: `${OG_ORIGIN}/api/og`,
        width: 1200,
        height: 630,
        alt: 'GEXPLO · Laboratorio Editorial',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GEXPLO · Laboratorio Editorial',
    description: 'Bitácora del CEO de GEXPLO. De consultora ambiental a empresa tecnológica basada en datos.',
    images: [`${OG_ORIGIN}/api/og`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${titulos.variable} ${cuerpo.variable}`} style={{ height: '100%' }}>
      <body style={{ minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
        {children}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_TAG}`}
          strategy="afterInteractive"
        />
        <Script id="gexplo-gtag" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GOOGLE_TAG}');`}
        </Script>
      </body>
    </html>
  );
}
