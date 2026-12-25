import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "RAZY — Rishi Singh, Full Stack Developer & Designer, Ranchi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", background: "#f7f1e5", color: "#1c1917", padding: "72px 96px", border: "3px solid #1c1917" }}>
        <div style={{ display: "flex", fontSize: 44, fontWeight: 700, fontFamily: "Georgia, serif" }}>
          RAZY<span style={{ color: "#c2410c" }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 82, fontWeight: 700, fontFamily: "Georgia, serif", lineHeight: 1.1, marginTop: 48 }}>
          <span>Websites &amp; apps,</span>
          <span>built properly<span style={{ color: "#c2410c" }}>.</span></span>
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#44403c", marginTop: 44 }}>
          Rishi Singh — Full Stack Developer &amp; Designer · Ranchi, India
        </div>
        <div style={{ display: "flex", fontSize: 30, fontWeight: 700, color: "#c2410c", marginTop: 18 }}>
          Websites from ₹5,999 · Remote worldwide
        </div>
      </div>
    ),
    size,
  );
}
