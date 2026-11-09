import { ImageResponse } from "next/og";

export const alt = "Recall: ask your files, see the proof";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture that messengers and social networks show for a link. */
export default function PreviewImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "space-between",
        padding: "80px 90px 0",
        background: "#d8e4fd",
        color: "#17181c",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: 560 }}>
        <div style={{ fontSize: 40 }}>Recall</div>
        <div
          style={{
            marginTop: 110,
            fontSize: 92,
            lineHeight: 1.02,
            letterSpacing: -4,
          }}
        >
          Ask your files, see the proof
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 22,
          width: 400,
          height: 560,
          padding: "50px 44px",
          background: "#fff",
          fontSize: 27,
          lineHeight: 1.4,
        }}
      >
        <div style={{ fontSize: 36 }}>5. Moving out</div>
        <div>Either side may end this agreement.</div>
        <div style={{ background: "#ffe14d" }}>
          The tenant gives notice in writing at least two months before moving
          out.
        </div>
        <div>An email is enough.</div>
        <div>The flat is returned empty and clean.</div>
      </div>
    </div>,
    size,
  );
}
