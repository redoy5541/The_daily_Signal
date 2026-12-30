import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const head = Manrope({ subsets: ["latin"], variable: "--font-head" });

export const metadata: Metadata = {
  title: `${site.name} | Websites for businesses`,
  description: "We build and redesign websites for businesses, with hosting and monthly updates.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${body.variable} ${head.variable}`}>
      <body>{children}</body>
    </html>
  );
}
