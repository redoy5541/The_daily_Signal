import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${site.name}: websites for local businesses`;

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#14213d", color: "#f4f1ea" }}>
        <div style={{ display: "flex", fontSize: 40 }}>{site.name}</div>
        <div style={{ display: "flex", fontSize: 84, lineHeight: 1.15, marginTop: 30 }}>Websites for local businesses</div>
        <div style={{ display: "flex", fontSize: 34, marginTop: 40, opacity: 0.8 }}>{site.owner}, main developer</div>
      </div>
    ),
    size,
  );
}
