
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Órdenes de Movilización",
  description:
    "Sistema institucional de gestión de órdenes de movilización",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
