import React from "react";
import { ArrowRight, MapPin, ShieldCheck } from "lucide-react";
import { formatPrice } from "../lib/formatPrice.js";
import { categoryStyle } from "../lib/categories.js";
import Arcs from "./Arcs.jsx";
import Spinner from "./Spinner.jsx";

const CATEGORIES = ["All", "Devices", "Consumables", "Spare Parts", "Furniture", "Lab Equipment"];

function Hero({ count, loading }) {
  return (
    <section className="mx-auto max-w-[1120px] px-5 pb-6 pt-6 sm:px-8 sm:pt-8">
      <div className="relative overflow-hidden rounded-3xl bg-brand-900 px-7 py-10 text-white sm:px-12 sm:py-14">
        <Arcs className="pointer-events-none absolute -right-16 -top-10 w-[360px] max-w-none opacity-80 sm:w-[440px]" />
        <div className="relative max-w-xl">
          <h1 className="font-display text-[34px] font-bold leading-[1.06] sm:text-[52px]">
            Quality medical supplies, priced in shillings.
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-7 text-white/75 sm:text-base">
            Every item is checked before it is listed, so you know the condition and the price before you order.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-leaf-500 px-4 py-2 text-sm font-bold text-brand-900">
              {loading ? "Loading items..." : `${count} item${count !== 1 ? "s" : ""} available`}
            </span>
            <span className="flex items-center gap-2 text-sm text-white/75">
              <ShieldCheck size={16} className="text-leaf-500" />
              Checked before listing
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function CategoryStrip({ activeCategory, setActiveCategory }) {
  return (
    <div className="mx-auto max-w-[1120px] px-5 pb-4 sm:px-8">
      <div className="flex gap-3 overflow-x-auto pb-2">
        {CATEGORIES.map((cat) => {
          const { icon: Icon, bg, fg } = categoryStyle(cat);
          const active = cat === activeCategory;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              aria-pressed={active}
              className={`flex shrink-0 items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-sm font-semibold ${
                active
                  ? "border-brand-700 bg-brand-700 text-white shadow-[0_8px_20px_rgba(28,90,167,0.25)]"
                  : "border-line bg-white text-brand-900 hover:border-brand-500"
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                  active ? "bg-white/20 text-white" : `${bg} ${fg}`
                }`}
              >
                <Icon size={16} />
              </span>
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-line bg-white p-5" aria-hidden="true">
      <div className="flex items-start justify-between">
        <div className="skeleton h-12 w-12 rounded-2xl" />
        <div className="skeleton h-6 w-20 rounded-full" />
      </div>
      <div className="skeleton mt-4 h-4 w-4/5" />
      <div className="skeleton mt-2 h-4 w-3/5" />
      <div className="skeleton mt-4 h-3 w-2/5" />
      <div className="mt-5 flex items-end justify-between border-t border-line pt-4">
        <div className="skeleton h-7 w-28" />
        <div className="skeleton h-4 w-12" />
      </div>
    </div>
  );
}

function ListingCard({ item, onOpen }) {
  const isNew = item.condition?.startsWith("New");
  const { icon: Icon, bg, fg } = categoryStyle(item.category);
  return (
    <article
      onClick={() => onOpen(item)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_2px_10px_rgba(11,37,69,0.04)] hover:-translate-y-1 hover:border-brand-500 hover:shadow-[0_16px_36px_rgba(28,90,167,0.14)]"
    >
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${bg} ${fg}`}>
            <Icon size={22} />
          </span>
          <div className="flex flex-wrap justify-end gap-1.5">
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-800">
              {item.category}
            </span>
            {isNew && (
              <span className="rounded-full bg-leaf-100 px-2.5 py-1 text-[11px] font-bold text-leaf-600">
                New
              </span>
            )}
          </div>
        </div>

        <h2 className="mt-4 min-h-[48px] text-[17px] font-bold leading-6 text-brand-900">
          {item.title}
        </h2>

        <div className="mt-2 flex items-center gap-1.5 text-[13px] text-muted">
          <MapPin size={14} />
          <span>{item.location}</span>
          <span className="text-[#B6C2D0]">•</span>
          <span>{item.posted}</span>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
          <p className="font-display text-2xl font-bold text-brand-700">{formatPrice(item.price)}</p>
          <span className="flex items-center gap-1 text-sm font-semibold text-brand-700 transition-transform group-hover:translate-x-1">
            View <ArrowRight size={15} />
          </span>
        </div>
      </div>
    </article>
  );
}

export default function HomePage({ activeCategory, setActiveCategory, filtered, loading, onOpenListing }) {
  return (
    <div className="min-h-screen bg-brand-50">
      <Hero count={filtered.length} loading={loading} />
      <CategoryStrip activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
      <main className="mx-auto max-w-[1120px] px-5 pb-20 pt-2 sm:px-8">
        {loading ? (
          <div>
            <div className="mb-8 mt-2 flex flex-col items-center gap-3">
              <Spinner size={44} />
              <p className="text-sm font-medium text-muted">Stocking the shelves...</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#BFD0E0] bg-white px-6 py-20 text-center">
            <h2 className="text-2xl font-bold text-brand-900">Nothing found yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
              Try another search or category. New items are added as soon as they are checked.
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