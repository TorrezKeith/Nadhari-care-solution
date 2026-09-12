import React from "react";

export default function Tag({ children, tone = "default" }) {
  const tones = {
    default: { background: "#E4EEF2", color: "#1D4E89" },
    accent: { background: "#1D4E89", color: "#F4F8FA" },
    warm: { background: "#D9F0F7", color: "#0D5C73" },
  };
  return (
    <span
      style={{
        ...tones[tone],
        fontFamily: "'IBM Plex Sans', sans-serif",
        fontSize: "12px",
        letterSpacing: "0.02em",
        padding: "3px 9px",
        borderRadius: "3px",
        fontWeight: 500,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}