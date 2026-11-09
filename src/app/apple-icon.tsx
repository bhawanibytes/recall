import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The same picture as icon.svg. Phones round the corners themselves. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 17,
        paddingLeft: 45,
        background: "#17181c",
      }}
    >
      <div style={{ width: 90, height: 17, background: "#fff" }} />
      <div
        style={{
          width: 112,
          height: 34,
          marginLeft: -11,
          background: "#ffe14d",
        }}
      />
      <div style={{ width: 62, height: 17, background: "#fff" }} />
    </div>,
    size,
  );
}
