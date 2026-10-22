import React, { useState } from "react";
import { ArrowRight, MapPin, ShieldCheck, RotateCcw } from "lucide-react";
import { formatPrice } from "../lib/formatPrice.js";
import { categoryStyle } from "../lib/categories.js";
import Arcs from "./Arcs.jsx";
import Spinner from "./Spinner.jsx";
import ListingImage from "./ListingImage.jsx";

const CATEGORIES = ["All", "Devices", "Consumables", "Furniture", "Lab Equipment"];

const DEFAULT_FILTERS = { condition: "all", min: "", max: "", sort: "newest" };

// Remembered while the page is open, so filters survive going into an item and back
let savedFilters = DEFAULT_FILTERS;

const CONDITION_OPTIONS = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "used", label: "Used" },
];

const SORT_OPTIONS = [
  { id: "newest", label: "Newest first" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];

function filtersAreActive(f) {
  return (
    f.condition !== DEFAULT_FILTERS.condition ||
    f.min !== DEFAULT_FILTERS.min ||
    f.max !== DEFAULT_FILTERS.max ||
    f.sort !== DEFAULT_FILTERS.sort
  );
}

function FilterLabel({ children }) {
  return (
    <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-muted">
      {children}
    </span>
  );
}

function FilterBar({ filters, onChange, onReset, active }) {
  const numberInput =
    "w-[92px] rounded-lg border border-line bg-brand-50 px-3 py-2 text-sm text-brand-900 placeholder:text-[#8A99AB]";

  return (
    <div className="mx-auto max-w-[1120px] px-5 pb-5 sm:px-8">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4 rounded-2xl border border-line bg-white p-4">
        <div>
          <FilterLabel>Condition</FilterLabel>
          <div role="group" aria-label="Condition" className="inline-flex rounded-xl bg-brand-100 p-1">
            {CONDITION_OPTIONS.map((opt) => {
              const selected = filters.condition === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChange({ condition: opt.id })}
                  className={`rounded-lg px-3.5 py-1.5 text-[13px] font-semibold ${
                    selected
                      ? "bg-white text-brand-900 shadow-[0_1px_4px_rgba(11,37,69,0.12)]"
                      : "text-muted hover:text-brand-900"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <FilterLabel>Price (KSh)</FilterLabel>
          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              aria-label="Minimum price"
              placeholder="Min"
              value={filters.min}
              onChange={(e) => onChange({ min: e.target.value.replace(/\D/g, "") })}
              className={numberInput}
            />
            <span className="text-muted">–</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Maximum price"
              placeholder="Max"
              value={filters.max}
              onChange={(e) => onChange({ max: e.target.value.replace(/\D/g, "") })}
              className={numberInput}
            />
          </div>
        </div>

        <label className="block">
          <FilterLabel>Sort by</FilterLabel>
          <select
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value })}
            className="cursor-pointer rounded-lg border border-line bg-brand-50 px-3 py-2 text-sm font-medium text-brand-900"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        {active && (
          <button
            type="button"
            onClick={onReset}
            className="ml-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-brand-700 hover:bg-brand-50"
          >
            <RotateCcw size={14} />
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}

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
    <div className="overflow-hidden rounded-2xl border border-line bg-white" aria-hidden="true">
      <div className="skeleton aspect-[4/3] w-full" />
      <div className="p-5">
        <div className="skeleton h-6 w-20 rounded-full" />
        <div className="skeleton mt-4 h-4 w-4/5" />
        <div className="skeleton mt-2 h-4 w-3/5" />
        <div className="skeleton mt-4 h-3 w-2/5" />
        <div className="mt-5 flex items-end justify-between border-t border-line pt-4">
          <div className="skeleton h-7 w-28" />
          <div className="skeleton h-4 w-12" />
        </div>
      </div>
    </div>
  );
}

function ListingCard({ item, onOpen }) {
  const isNew = item.condition?.startsWith("New");
  return (
    <article
      onClick={() => onOpen(item)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_2px_10px_rgba(11,37,69,0.04)] transition-[transform,box-shadow,border-color] duration-200 ease-out active:translate-y-0 active:scale-[0.99] hover:-translate-y-1 hover:border-brand-500 hover:shadow-[0_16px_36px_rgba(28,90,167,0.14)]"
    >
      <ListingImage item={item} iconSize={44} className="aspect-[4/3] w-full" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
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
  const [filters, setFilters] = useState(savedFilters);

  const updateFilters = (patch) => {
    const next = { ...filters, ...patch };
    savedFilters = next;
    setFilters(next);
  };

  const resetFilters = () => {
    savedFilters = DEFAULT_FILTERS;
    setFilters(DEFAULT_FILTERS);
  };

  const resetEverything = () => {
    resetFilters();
    setActiveCategory("All");
  };

  const filtersActive = filtersAreActive(filters);

  // Apply condition + price filters, then sort
  const min = filters.min === "" ? null : Number(filters.min);
  const max = filters.max === "" ? null : Number(filters.max);

  const visible = filtered.filter((item) => {
    const isNew = item.condition?.startsWith("New");
    if (filters.condition === "new" && !isNew) return false;
    if (filters.condition === "used" && isNew) return false;
    const price = Number(item.price) || 0;
    if (min !== null && price < min) return false;
    if (max !== null && price > max) return false;
    return true;
  });

  if (filters.sort === "price-asc") visible.sort((a, b) => a.price - b.price);
  if (filters.sort === "price-desc") visible.sort((a, b) => b.price - a.price);

  return (
    <div className="min-h-screen bg-brand-50">
      <Hero count={visible.length} loading={loading} />
      <CategoryStrip activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
      <FilterBar
        filters={filters}
        onChange={updateFilters}
        onReset={resetFilters}
        active={filtersActive}
      />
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
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#BFD0E0] bg-white px-6 py-16 text-center">
            <h2 className="text-2xl font-bold text-brand-900">No items match these filters</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
              Try a wider price range or a different condition.
            </p>
            <button
              onClick={resetEverything}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
            >
              <RotateCcw size={15} />
              Reset filters
            </button>
          </div>
        ) : (
          <>
            <p className="mb-4 text-[13px] text-muted" aria-live="polite">
              {filtersActive
                ? `Showing ${visible.length} of ${filtered.length} item${filtered.length !== 1 ? "s" : ""}`
                : `${visible.length} item${visible.length !== 1 ? "s" : ""}`}
            </p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((item) => (
                <ListingCard key={item.id} item={item} onOpen={onOpenListing} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}