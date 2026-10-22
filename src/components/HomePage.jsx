import React, { useState } from "react";
import { ArrowRight, MapPin, ShieldCheck, RotateCcw, SlidersHorizontal, ChevronDown } from "lucide-react";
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
    <span className="mb-2.5 block text-[11px] font-semibold uppercase tracking-wide text-muted">
      {children}
    </span>
  );
}

// Left-hand filter column on desktop; a collapsible "Filters" button on phones
function FilterPanel({ filters, onChange, onReset, active, activeCount, counts, open, onToggle }) {
  const numberInput =
    "w-full min-w-0 rounded-lg border border-line bg-brand-50 px-3 py-2 text-sm text-brand-900 placeholder:text-[#8A99AB]";

  return (
    <aside className="mb-5 lg:mb-0">
      {/* Phone: toggle button */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-sm font-semibold text-brand-900 lg:hidden"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal size={16} />
          Filters
          {activeCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-700 px-1.5 text-[11px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </span>
        <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <div
        className={`${
          open ? "mt-3 block" : "hidden"
        } rounded-2xl border border-line bg-white p-5 lg:mt-0 lg:block`}
      >
        <div className="mb-5 hidden items-center justify-between lg:flex">
          <h2 className="font-display text-lg font-bold text-brand-900">Filters</h2>
          {active && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-semibold text-brand-700 hover:bg-brand-50"
            >
              <RotateCcw size={13} />
              Reset
            </button>
          )}
        </div>

        <div>
          <FilterLabel>Sort by</FilterLabel>
          <select
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value })}
            aria-label="Sort by"
            className="w-full cursor-pointer rounded-lg border border-line bg-brand-50 px-3 py-2 text-sm font-medium text-brand-900"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 border-t border-line pt-5">
          <FilterLabel>Condition</FilterLabel>
          <div role="radiogroup" aria-label="Condition" className="flex flex-col gap-1">
            {CONDITION_OPTIONS.map((opt) => {
              const selected = filters.condition === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChange({ condition: opt.id })}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${
                    selected
                      ? "bg-brand-100 font-semibold text-brand-900"
                      : "text-muted hover:bg-brand-50 hover:text-brand-900"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                        selected ? "border-brand-700" : "border-[#B6C2D0]"
                      }`}
                    >
                      {selected && <span className="h-2 w-2 rounded-full bg-brand-700" />}
                    </span>
                    {opt.label}
                  </span>
                  <span className="text-xs text-muted">{counts[opt.id]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 border-t border-line pt-5">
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

        {active && (
          <button
            type="button"
            onClick={onReset}
            className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[13px] font-semibold text-brand-700 hover:bg-brand-50 lg:hidden"
          >
            <RotateCcw size={14} />
            Reset filters
          </button>
        )}
      </div>
    </aside>
  );
}

function Hero({ count, loading }) {
  return (
    <section className="mx-auto max-w-[1440px] px-5 pb-6 pt-6 sm:px-8 sm:pt-8 lg:px-10">
      <div className="relative overflow-hidden rounded-3xl bg-brand-900 px-7 py-10 text-white sm:px-12 sm:py-14 lg:px-16 lg:py-20">
        <Arcs className="pointer-events-none absolute -right-16 -top-10 w-[360px] max-w-none opacity-80 sm:w-[440px] lg:w-[560px] xl:w-[680px]" />
        <div className="relative max-w-xl lg:max-w-2xl">
          <h1 className="font-display text-[clamp(32px,4.4vw,68px)] font-bold leading-[1.06]">
            Quality medical supplies, priced in shillings.
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-7 text-white/75 sm:text-base lg:max-w-lg lg:text-lg">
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
    <div className="mx-auto max-w-[1440px] px-5 pb-4 sm:px-8 lg:px-10">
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
  const [filtersOpen, setFiltersOpen] = useState(false);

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
  const activeCount =
    (filters.condition !== "all" ? 1 : 0) +
    (filters.min !== "" || filters.max !== "" ? 1 : 0) +
    (filters.sort !== "newest" ? 1 : 0);

  // How many items in each condition (for the numbers beside the options)
  const newCount = filtered.filter((i) => i.condition?.startsWith("New")).length;
  const counts = { all: filtered.length, new: newCount, used: filtered.length - newCount };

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

      <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-2 sm:px-8 lg:px-10 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[272px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <FilterPanel
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
          active={filtersActive}
          activeCount={activeCount}
          counts={counts}
          open={filtersOpen}
          onToggle={() => setFiltersOpen((o) => !o)}
        />

        <main>
          {loading ? (
            <div>
              <div className="mb-8 mt-2 flex flex-col items-center gap-3">
                <Spinner size={44} />
                <p className="text-sm font-medium text-muted">Stocking the shelves...</p>
              </div>
              <div className="grid gap-5 grid-cols-[repeat(auto-fill,minmax(250px,1fr))]" aria-hidden="true">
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
              <div className="grid gap-5 grid-cols-[repeat(auto-fill,minmax(250px,1fr))]">
                {visible.map((item) => (
                  <ListingCard key={item.id} item={item} onOpen={onOpenListing} />
                ))}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}