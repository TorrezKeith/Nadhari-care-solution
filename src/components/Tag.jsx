import React from "react";

const TONES = {
  default: "bg-brand-100 text-brand-700",
  accent: "bg-leaf-100 text-leaf-600",
  warm: "bg-[#D6F1FA] text-[#0B7FA3]",
};

export default function Tag({ children, tone = "default" }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-2.5 py-[3px] text-xs font-semibold ${TONES[tone] || TONES.default}`}
    >
      {children}
    </span>
  );
}