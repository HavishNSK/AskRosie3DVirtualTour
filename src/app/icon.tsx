import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1f3d32",
          color: "#c4a574",
          fontSize: 18,
          fontFamily: "Georgia, 'Times New Roman', serif",
          letterSpacing: "0.04em",
        }}
      >
        R
      </div>
    ),
    { ...size },
  );
}
