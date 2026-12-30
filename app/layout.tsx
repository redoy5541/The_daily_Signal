import type { Metadata } from "next";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: `${site.name} | Websites for local businesses`,
  description: "New websites, redesigns and monthly updates for small local businesses.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-[#050816] text-white antialiased">{children}</body>
    </html>
  );
}
