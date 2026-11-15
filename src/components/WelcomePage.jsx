import React from "react";
import { ArrowRight, ShieldCheck, BadgeCheck, Truck } from "lucide-react";
import Arcs from "./Arcs.jsx";
import { categoryStyle } from "../lib/categories.js";

const SHOWN_CATEGORIES = ["Devices", "Consumables", "Furniture", "Lab Equipment"];

const TRUST = [
  {
    icon: ShieldCheck,
    title: "Checked before listing",
    text: "Every item is checked, so you know its condition before you order.",
  },
  {
    icon: BadgeCheck,
    title: "Clear pricing in KSh",
    text: "Prices are shown up front in Kenya shillings. No guessing.",
  },
  {
    icon: Truck,
    title: "Ready to ship",
    text: "Order in a few taps and confirm with our team on WhatsApp.",
  },
];

// Fades and lifts its content in, one after another
function Rise({ delay = 0, className = "", children }) {
  return (
    <div className={`animate-rise ${className}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export default function WelcomePage({ onEnter }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0B2545] px-6 py-14 text-center">
      {/* Soft colour glows (cheap radial gradients, no big image to download) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 15% 0%, rgba(44,146,208,0.38) 0%, transparent 70%), radial-gradient(50% 45% at 95% 100%, rgba(140,197,56,0.2) 0%, transparent 70%)",
        }}
      />
      <Arcs className="pointer-events-none absolute -bottom-28 left-1/2 w-[720px] max-w-none -translate-x-1/2 opacity-30" />
      <Arcs className="pointer-events-none absolute -right-48 -top-40 hidden w-[460px] max-w-none rotate-180 opacity-[0.12] sm:block" />

      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center">
        <Rise>
          <div className="relative mb-7 animate-float">
            {/* Glow behind the logo */}
            <div
              aria-hidden="true"
              className="absolute -inset-8 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(15,171,219,0.45) 0%, rgba(15,171,219,0) 70%)",
              }}
            />
            <img
              src="/nadhari-logo.jpeg"
              alt="Nadhari logo"
              className="relative h-36 w-36 rounded-full border-[5px] border-white object-cover shadow-[0_0_0_10px_rgba(255,255,255,0.1),0_18px_45px_rgba(0,0,0,0.4)] sm:h-44 sm:w-44"
            />
          </div>
        </Rise>

        <Rise delay={80}>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/85">
            <span className="h-1.5 w-1.5 rounded-full bg-leaf-500" />
            Medical equipment &amp; supplies · Kenya
          </span>
        </Rise>

        <Rise delay={160}>
          <h1 className="mt-5 font-display text-[40px] font-bold leading-[1.05] text-white sm:text-[64px]">
            Medical supplies you can <span className="text-leaf-500">trust</span>, From people who care.
          </h1>
        </Rise>

        <Rise delay={240}>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
            Medical devices, consumables, furniture and lab equipment for clinics, labs and homes across Kenya.
          </p>
        </Rise>

        <Rise delay={320}>
          <button
            onClick={onEnter}
            className="group mt-9 inline-flex items-center gap-2 rounded-full bg-leaf-500 px-8 py-4 text-[15px] font-bold text-brand-900 shadow-[0_12px_25px_rgba(0,0,0,0.25)] hover:-translate-y-0.5 hover:bg-[#9DD64A]"
          >
            Browse the shop
            <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
          </button>
        </Rise>

        <Rise delay={400}>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {SHOWN_CATEGORIES.map((cat) => {
              const { icon: Icon } = categoryStyle(cat);
              return (
                <span
                  key={cat}
                  className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-[13px] font-medium text-white/85"
                >
                  <Icon size={15} className="text-leaf-500" />
                  {cat}
                </span>
              );
            })}
          </div>
        </Rise>

        <Rise delay={480} className="w-full">
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {TRUST.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-leaf-500/15 text-leaf-500">
                  <Icon size={18} />
                </span>
                <p className="mt-3 text-sm font-semibold text-white">{title}</p>
                <p className="mt-1 text-xs leading-5 text-white/65">{text}</p>
              </div>
            ))}
          </div>
        </Rise>
      </div>
    </div>
  );
}