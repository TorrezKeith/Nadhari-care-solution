import React from "react";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

export default function WelcomePage({ onEnter }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-12 text-center">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/background.jpg')" }} />
      <div className="absolute inset-0 bg-[#172033]/75" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#172033]/30 via-transparent to-[#172033]" />
      <div className="relative z-10 flex max-w-2xl flex-col items-center">
        <div className="mb-6 flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F4EBDD] backdrop-blur"><Sparkles size={13} />Nadhari Medical</div>
        <img src="/nadhari-logo.jpeg" alt="Nadhari logo" className="mb-7 h-24 w-24 rounded-full border border-white/40 object-cover shadow-[0_14px_35px_rgba(0,0,0,0.25)]" />
        <h1 className="font-serif text-[42px] font-semibold leading-[1.02] tracking-[-0.035em] text-white sm:text-[68px]">The considered way to source medical essentials.</h1>
        <p className="mt-6 max-w-lg text-base leading-7 text-white/72 sm:text-lg">A carefully selected marketplace for dependable devices, consumables, and components—without the noise.</p>
        <button onClick={onEnter} className="mt-9 inline-flex items-center gap-2 rounded-full bg-[#D8C5A6] px-7 py-3.5 text-sm font-semibold text-[#172033] shadow-[0_12px_25px_rgba(0,0,0,0.2)] transition hover:-translate-y-0.5 hover:bg-[#E6D6BD]">Explore the collection <ArrowRight size={17} /></button>
        <div className="mt-9 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-white/60"><span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-[#D8C5A6]" />Checked before listing</span><span>Clear pricing</span><span>Ready to ship</span></div>
      </div>
    </div>
  );
}
