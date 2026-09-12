import React from "react";

export default function WelcomePage({ onEnter }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/background.jpg')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#10223B]/70 via-[#10223B]/55 to-[#10223B]/80" />

      <div className="relative z-10 flex flex-col items-center">
        <img
          src="/nadhari-logo.jpeg"
          alt="Nadhari logo"
          className="mb-6 h-[110px] w-[110px] rounded-full border-2 border-white/40 object-cover"
        />

        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
          Nadhari Medical
        </p>

        <h1 className="mb-3 font-serif text-[40px] font-semibold tracking-[-0.01em] text-white">
          Medical components, sourced and sold directly.
        </h1>

        <p className="mb-9 max-w-[420px] text-base leading-[1.6] text-white/85">
          Devices, consumables, and spare parts, checked and listed by us,
          shipped to you.
        </p>

        <button
          onClick={onEnter}
          className="rounded-md bg-[#1D4E89] px-8 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#173F70]"
        >
          Enter shop
        </button>
      </div>
    </div>
  );
}