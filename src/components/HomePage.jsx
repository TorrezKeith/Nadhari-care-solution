import React from "react";
import { ArrowRight, MapPin, ShieldCheck, SlidersHorizontal, Sparkles } from "lucide-react";
import { formatPrice } from "../lib/formatPrice.js";

const CATEGORIES = ["All", "Devices", "Consumables", "Spare Parts", "Furniture", "Lab Equipment"];

function Hero({ count }) {
  return (
    <section className="mx-auto max-w-[1180px] px-5 pb-8 pt-7 sm:px-8 sm:pt-10">
      <div className="relative overflow-hidden rounded-[28px] bg-[#172033] px-7 py-10 text-white shadow-[0_24px_70px_rgba(23,32,51,0.18)] sm:px-12 sm:py-14">
        <div className="absolute -right-24 -top-28 h-72 w-72 rounded-full border border-[#D8C5A6]/20" />
        <div className="absolute -right-10 -top-14 h-48 w-48 rounded-full bg-[#D8C5A6]/10 blur-2xl" />
        <div className="absolute bottom-[-90px] left-[38%] h-56 w-56 rounded-full bg-[#7890AD]/15 blur-3xl" />
        <div className="relative grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8C5A6]">
              <Sparkles size={14} />
              The Nadhari standard
            </div>
            <h1 className="max-w-2xl font-serif text-[38px] leading-[1.05] tracking-[-0.035em] sm:text-[58px]">
              Better medical sourcing starts here.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-white/70 sm:text-base">
              Carefully selected devices, consumables, and spare parts for people who value quality, clarity, and dependable service.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#D8C5A6] px-4 py-2 text-sm font-semibold text-[#172033]">
                {count} curated item{count !== 1 ? "s" : ""} available
              </span>
              <span className="flex items-center gap-2 text-sm text-white/65">
                <ShieldCheck size={16} className="text-[#D8C5A6]" />
                Checked before listing
              </span>
            </div>
          </div>
          <div className="hidden rounded-[22px] border border-white/10 bg-white/[0.07] p-5 lg:block">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
              Why customers choose us
            </p>
            <div className="mt-6 space-y-5">
              <div>
                <p className="font-serif text-2xl text-[#F4EBDD]">Considered</p>
                <p className="mt-1 text-sm leading-6 text-white/55">
                  A focused collection, not a noisy catalogue.
                </p>
              </div>
              <div className="border-t border-white/10 pt-5">
                <p className="font-serif text-2xl text-[#F4EBDD]">Transparent</p>
                <p className="mt-1 text-sm leading-6 text-white/55">
                  Clear condition, location, and pricing on every item.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FilterBar({ activeCategory, setActiveCategory, count }) {
  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-6 sm:px-8">
      <div className="flex flex-wrap items-center gap-3 border-b border-[#E3DED6] pb-5">
        <div className="mr-2 flex items-center gap-2 text-sm font-semibold text-[#172033]">
          <SlidersHorizontal size={15} className="text-[#8A8F98]" />
          Browse collection
        </div>
        <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={
                  active
                    ? "shrink-0 rounded-full bg-[#172033] px-4 py-2 text-sm font-medium text-white shadow-[0_5px_14px_rgba(23,32,51,0.14)]"
                    : "shrink-0 rounded-full border border-[#D8D1C7] bg-[#FFFDFC] px-4 py-2 text-sm font-medium text-[#667085] hover:border-[#172033] hover:text-[#172033]"
                }
              >
                {cat}
              </button>
            );
          })}
        </div>
        <span className="ml-auto text-sm text-[#8A8F98]">
          {count} result{count !== 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
}

function ListingCard({ item, onOpen }) {
  const isNew = item.condition?.startsWith("New");
  return (
    <article
      onClick={() => onOpen(item)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-[22px] border border-[#E8E5E0] bg-[#FFFDFC] shadow-[0_10px_30px_rgba(23,32,51,0.045)] transition-all duration-300 hover:-translate-y-1 hover:border-[#CBBFAF] hover:shadow-[0_18px_40px_rgba(23,32,51,0.11)]"
    >
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-4 flex gap-2">
          <span className="rounded-full bg-[#F1ECE5] px-3 py-1 text-[11px] font-semibold text-[#172033]">
            {item.category}
          </span>
          {isNew && (
            <span className="rounded-full bg-[#D8C5A6] px-3 py-1 text-[11px] font-semibold text-[#172033]">
              New
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.12em] text-[#A6AFBA]">
          <span>{item.id}</span>
          <span>{item.posted}</span>
        </div>

        <h2 className="mt-3 min-h-[48px] text-[17px] font-semibold leading-6 text-[#172033]">
          {item.title}
        </h2>

        <div className="mt-3 flex items-center gap-1.5 text-[13px] text-[#667085]">
          <MapPin size={14} />
          <span>{item.location}</span>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-[#EEEAE4] pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#A6AFBA]">Price</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-[#172033]">
              {formatPrice(item.price)}
            </p>
          </div>
          <span className="flex items-center gap-1 text-sm font-semibold text-[#1F3A5F] transition-transform group-hover:translate-x-1">
            View details <ArrowRight size={15} />
          </span>
        </div>
      </div>
    </article>
  );
}

export default function HomePage({ activeCategory, setActiveCategory, filtered, loading, onOpenListing }) {
  return (
    <div className="min-h-screen bg-[#F7F4EE]">
      <Hero count={filtered.length} />
      <FilterBar
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        count={filtered.length}
      />
      <main className="mx-auto max-w-[1180px] px-5 pb-20 sm:px-8">
        {loading ? (
          <div className="py-20 text-center text-sm text-[#667085]">Loading the collection...</div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-[#D8D1C7] bg-[#FFFDFC] px-6 py-20 text-center">
            <h2 className="font-serif text-2xl text-[#172033]">Nothing found yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#667085]">
              Try another search or category. New pieces are added as they are checked and approved.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <ListingCard key={item.id} item={item} onOpen={onOpenListing} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}