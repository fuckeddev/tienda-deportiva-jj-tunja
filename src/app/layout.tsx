import type { Metadata, Viewport } from "next";
import StoreAnalytics from "@/components/public/StoreAnalytics";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tienda Deportiva JJ — Catálogo Digital Tunja",
  description:
    "Catálogo digital de ropa deportiva y urbana en Tunja, Boyacá. Consulta prendas, ofertas y disponibilidad directa por WhatsApp.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="font-sans bg-white text-black antialiased">
        {children}
        <StoreAnalytics />
      </body>
    </html>
  );
}

