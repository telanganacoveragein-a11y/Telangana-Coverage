import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};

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
          background: "#0B2545",
          borderRadius: 14,
          position: "relative",
        }}
      >
        <div
          style={{
            width: 50,
            height: 50,
            borderRadius: 999,
            background: "#D71920",
            border: "2.5px solid #FFFFFF",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="20"
            height="22"
            viewBox="0 0 24 26"
            fill="none"
            style={{ marginBottom: 1 }}
          >
            <rect x="8" y="2" width="8" height="13" rx="4" fill="#FFFFFF" />
            <path
              d="M5 12 C5 17, 19 17, 19 12"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <line
              x1="12"
              y1="17"
              x2="12"
              y2="22"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <line
              x1="8"
              y1="22"
              x2="16"
              y2="22"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span
            style={{
              color: "#FACC15",
              fontSize: 12,
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: 1,
              fontFamily: "sans-serif",
            }}
          >
            TC
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
