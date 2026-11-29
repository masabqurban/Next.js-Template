import { ImageResponse } from "next/og";

/** Renders the square brand app icon PNG at the requested pixel dimension. */
export function renderAppIcon(dimension: number) {
  const svgSize = Math.round((dimension * 2) / 3);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#2546eb",
      }}
    >
      <svg width={svgSize} height={svgSize} viewBox="0 0 32 32">
        <path
          d="M10 22 16 9l6 13M12.5 17h7"
          fill="none"
          stroke="#fff"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>,
    { width: dimension, height: dimension },
  );
}
