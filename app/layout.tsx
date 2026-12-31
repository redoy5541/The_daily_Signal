import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";
import "./globals.css";

const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const head = Fraunces({ subsets: ["latin"], variable: "--font-head" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  ...pageMeta(
    "Websites for businesses",
    "I build and redesign websites for businesses, with hosting and monthly updates.",
    site.name,
  ),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${body.variable} ${head.variable}`}>
      <body>{children}</body>
    </html>
  );
}
