import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Inti Tech Coleccionables | Miraflores & Lince",
    template: "%s | Inti Tech Coleccionables",
  },
  description:
    "Catálogo TCG, torneos y custodia con QR en sedes Miraflores y Lince.",
  applicationName: "Inti Tech Coleccionables",
  openGraph: {
    title: "Inti Tech Coleccionables | Miraflores & Lince",
    description:
      "Catálogo TCG, torneos y custodia con QR en sedes Miraflores y Lince.",
    type: "website",
    locale: "es_PE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#0c0d10] text-[#e8eef5]`}
      >
        {children}
      </body>
    </html>
  );
}
