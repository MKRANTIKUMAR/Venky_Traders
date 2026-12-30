import type { Metadata } from "next";
import localFont from "next/font/local";
import { connection } from "next/server";
import "./globals.css";

const display = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2",
      weight: "300 700",
      style: "italic",
    },
  ],
  variable: "--font-display",
  adjustFontFallback: "Times New Roman",
});
const sans = localFont({
  src: "../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-body",
});

const title = "Venky Traders | Growing Better. Naturally.";
const description =
  "Venky Traders in Kumelsingha, Bargarh, Odisha sells fertilizer and agricultural supplies to everyone, from home gardeners to farmers.";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const site = siteUrl && URL.canParse(siteUrl) ? new URL(siteUrl) : null;

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    siteName: "Venky Traders",
    locale: "en_IN",
    ...(site?.protocol === "https:" && {
      images: [new URL("/images/paddy.webp", site.origin).href],
    }),
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // All HTML, including 404 responses, needs the current request's CSP nonce.
  await connection();
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
