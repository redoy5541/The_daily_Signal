import type { Metadata } from "next";
import { site } from "@/lib/site";

export function pageMeta(title: string, description: string, siteName: string): Metadata {
  const full = `${title} | ${siteName}`;
  // The share image carries the studio name, so demo pages go without it
  const images = siteName === site.name ? ["/opengraph-image"] : undefined;
  return {
    title: full,
    description,
    openGraph: { title: full, description, siteName, type: "website", images },
    twitter: { card: images ? "summary_large_image" : "summary", title: full, description, images },
  };
}
