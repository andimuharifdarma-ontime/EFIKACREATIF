import type { Metadata } from "next";
import { Rethink_Sans } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

const rethinkSans = Rethink_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-rethink-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Efika Creative — Good Journey is By Design",
    template: "%s | Efika Creative",
  },
  description:
    "Studio desain visual profesional untuk Visual Brand Identity, Graphic Design, dan 2D Animation. Jelajahi portofolio, konsultasi 24/7 dengan Efika AI, dan pantau proyek secara transparan.",
  keywords: [
    "Efika Creative",
    "jasa desain logo",
    "visual brand identity",
    "graphic design",
    "animasi 2D",
    "creative studio Indonesia",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={rethinkSans.variable}>
      <body className="min-h-screen bg-efika-canvas text-efika-ink antialiased selection:bg-efika-coral/15 selection:text-efika-ink">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
