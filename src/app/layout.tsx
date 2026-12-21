import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, IBM_Plex_Sans_Condensed } from "next/font/google";
import { copy } from "@/content/copy";
import "./globals.css";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const plexCondensed = IBM_Plex_Sans_Condensed({
  variable: "--font-plex-condensed",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: copy.meta.title,
  description: copy.meta.description,
};

export const viewport: Viewport = {
  themeColor: "#201512",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className={`${bodoni.variable} ${plexCondensed.variable} antialiased`}>
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
