import { ImageResponse } from "next/og";

export const alt = "Hi, I'm Ayyash. Android & Web Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#1a1f2e",
          color: "#e8f0f8",
          fontFamily: "monospace",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: "#3ddc84" }}>
          PORTFOLIO
        </div>
        <div style={{ display: "flex", fontSize: 120, fontWeight: 800, color: "#3ddc84", marginTop: 24 }}>
          Hi, I&apos;m Ayyash
        </div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 24 }}>
          Android &amp; Web Developer
        </div>
        <div style={{ display: "flex", fontSize: 28, marginTop: 48, color: "#9aa3b2" }}>
          Kotlin · Jetpack Compose · Next.js · Laravel
        </div>
      </div>
    ),
    { ...size },
  );
}
