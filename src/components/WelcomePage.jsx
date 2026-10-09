import React from "react";
import { ArrowRight, ShieldCheck, Truck, BadgeCheck } from "lucide-react";
import Arcs from "./Arcs.jsx";

export default function WelcomePage({ onEnter }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-12 text-center">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/background.jpg')" }}
      />
      <div className="absolute inset-0 bg-brand-900/80" />
      <div className="absolute inset-0 bg-gradient-to-b from-brand-900/20 via-transparent to-brand-900" />
      <Arcs className="pointer-events-none absolute -bottom-24 left-1/2 w-[620px] max-w-none -translate-x-1/2 opacity-25" />

      <div className="relative z-10 flex max-w-2xl flex-col items-center">
        <img
          src="/nadhari-logo.jpeg"
          alt="Nadhari logo"
          className="mb-7 h-24 w-24 rounded-full border-4 border-white/90 object-cover shadow-[0_14px_35px_rgba(0,0,0,0.3)]"
        />
        <h1 className="font-display text-[40px] font-bold leading-[1.05] text-white sm:text-[64px]">
          Medical supplies you can trust, from people who care.
        </h1>
        <p className="mt-6 max-w-lg text-base leading-7 text-white/75 sm:text-lg">
          Devices, consumables and spare parts for clinics, labs and homes across Kenya, checked before they are listed.
        </p>
        <button
          onClick={onEnter}
          className="mt-9 inline-flex items-center gap-2 rounded-full bg-leaf-500 px-7 py-3.5 text-sm font-bold text-brand-900 shadow-[0_12px_25px_rgba(0,0,0,0.25)] hover:-translate-y-0.5 hover:bg-[#9DD64A]"
        >
          Browse the shop <ArrowRight size={17} />
        </button>
        <div className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-white/70">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-leaf-500" /> Checked before listing
          </span>
          <span className="flex items-center gap-1.5">
            <BadgeCheck size={14} className="text-leaf-500" /> Clear pricing in KSh
          </span>
          <span className="flex items-center gap-1.5">
            <Truck size={14} className="text-leaf-500" /> Ready to ship
          </span>
        </div>
      </div>
    </div>
  );
}