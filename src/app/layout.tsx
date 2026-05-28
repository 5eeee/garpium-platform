import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { buildSeoMetadata } from "@/lib/seo";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  ...buildSeoMetadata({
    title: "GARPIUM - премиальные сайты и веб-сервисы",
    description:
      "GARPIUM разрабатывает премиальные сайты, CMS/CRM и веб-сервисы с фокусом на маркетинг, скорость и конверсию.",
    path: "/",
  }),
  metadataBase: new URL(baseUrl),
  title: {
    default: "GARPIUM - премиальные сайты и веб-сервисы",
    template: "%s | GARPIUM",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${inter.variable} h-full antialiased`}>
      <body className={`${inter.className} min-h-full flex flex-col`}>{children}</body>
    </html>
  );
}
