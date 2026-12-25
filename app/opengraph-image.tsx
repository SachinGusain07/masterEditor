import { ImageResponse } from "next/og";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        background: "#364dea",
        color: "white",
        fontSize: 120,
      }}
    >
      Master Editor
    </div>,
    { width: 1200, height: 630 },
  );
}
