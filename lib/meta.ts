import type { Metadata } from "next";

export function pageMeta(title: string, description: string, siteName: string): Metadata {
  const full = `${title} | ${siteName}`;
  return { title: full, description, openGraph: { title: full, description, siteName, type: "website" } };
}
