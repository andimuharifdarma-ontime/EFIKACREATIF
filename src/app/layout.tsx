import type { Metadata } from "next";
import { Instrument_Serif, Rethink_Sans } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { appEnv } from "@/lib/env";

const rethinkSans = Rethink_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-rethink-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const siteUrl = appEnv.siteUrl.replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Efika Creative — Studio Desain Brand Identity, Kemasan & Animasi 2D",
    template: "%s | Efika Creative",
  },
  description:
    "Efika Creative adalah studio desain visual di Bandung. Spesialis Visual Brand Identity, desain logo, kemasan retail siap cetak, dan animasi 2D untuk bisnis bertumbuh di Indonesia.",
  applicationName: "Efika Creative",
  keywords: [
    "Efika Creative",
    "Efika Creative Studio",
    "Efika Kreatif",
    "studio desain Bandung",
    "jasa desain logo profesional",
    "visual brand identity",
    "jasa desain kemasan retail",
    "animasi 2D explainer",
    "branding UMKM Indonesia",
  ],
  authors: [{ name: "Efika Creative Studio", url: siteUrl }],
  creator: "Efika Creative Studio",
  publisher: "Efika Creative Studio",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "Efika Creative",
    title: "Efika Creative — Good Journey is By Design",
    description:
      "Studio desain independen di Bandung untuk Visual Brand Identity, Kemasan Retail, dan Animasi 2D. Jelajahi karya dan mulai diskusi proyek Anda.",
    images: [
      {
        url: "/images/figma/hero-showreel-kopi-senja.png",
        width: 1200,
        height: 630,
        alt: "Efika Creative Studio — Visual Brand Identity & Packaging Showcase",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Efika Creative — Good Journey is By Design",
    description:
      "Studio desain visual di Bandung untuk identitas merek, kemasan retail, dan animasi 2D.",
    images: ["/images/figma/hero-showreel-kopi-senja.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${rethinkSans.variable} ${instrumentSerif.variable}`}>
      <body className="min-h-screen bg-efika-canvas text-efika-ink antialiased selection:bg-efika-coral/15 selection:text-efika-ink">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
