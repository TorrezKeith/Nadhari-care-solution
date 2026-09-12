import React from "react";
import { MapPin } from "lucide-react";
import Tag from "./Tag.jsx";

const CATEGORIES = ["All", "Devices", "Consumables", "Spare Parts", "Furniture", "Lab Equipment"];

function Hero({ count }) {
  return (
    <section className="mx-auto max-w-[1080px] px-6 pb-10 pt-14">
      <div className="max-w-xl">
        <h1 className="font-serif text-4xl font-medium leading-[1.15] text-[#10223B] md:text-[44px]">
          Medical components, sourced and sold directly.
        </h1>

        <p className="mt-4 max-w-md text-base leading-7 text-[#5A6B7A]">
          Devices, consumables, and spare parts, checked and listed by us,
          shipped to you.
        </p>

        <div className="mt-6 flex items-baseline gap-2">
          <span className="font-serif text-3xl font-semibold text-[#1D4E89]">
            {count}
          </span>
          <span className="text-sm text-[#5A6B7A]">
            components currently in stock, inspected before listing.
          </span>
        </div>
      </div>
    </section>
  );
}

function FilterBar({
  activeCategory,
  setActiveCategory,
  count,
}) {
  return (
    <div className="mx-auto flex max-w-[1080px] flex-wrap items-center gap-2 border-b border-[#D6E2E8] px-6 pb-5">
      {CATEGORIES.map((cat) => {
        const active = cat === activeCategory;

        return (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={
              active
                ? "rounded-full bg-[#10223B] px-4 py-1.5 text-sm font-medium text-white transition"
                : "rounded-full border border-[#D6E2E8] bg-transparent px-4 py-1.5 text-sm font-medium text-[#3D4E49] transition hover:border-[#1D4E89] hover:text-[#1D4E89]"
            }
          >
            {cat}
          </button>
        );
      })}

      <span className="ml-auto text-sm text-[#7B92A0]">
        {count} item{count !== 1 ? "s" : ""}
      </span>
    </div>
  );
}

function ListingRow({ item, onOpen }) {
  const image = item.image;
  const isNew = item.condition?.startsWith("New");

  return (
    <article
      onClick={() => onOpen(item)}
      className="group flex cursor-pointer items-center gap-5 border-b border-[#E1EAEE] py-5 transition-colors hover:bg-[#EEF4F6]/60"
    >
      <div className="h-20 w-20 shrink-0 overflow-hidden bg-[#EEF4F6] sm:h-24 sm:w-24">
        {image ? (
          <img
            src={image}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-2xl">
            🏥
          </div>
        )}
      </div>

      <div className="min-w-0 max-w-[380px] flex-1">
        <div className="mb-1.5 flex items-center gap-2 text-xs text-[#9FB4BE]">
          <span>{item.id}</span>
        </div>

        <h2 className="truncate text-[15px] font-semibold text-[#10223B] sm:text-base">
          {item.title}
        </h2>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Tag>{item.category}</Tag>
          <Tag tone={isNew ? "accent" : "default"}>{item.condition}</Tag>
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-[13px] text-[#5A6B7A]">
          <MapPin size={13} />
          <span>{item.location}</span>
        </div>
      </div>

      <div className="ml-auto hidden shrink-0 text-right text-[13px] text-[#9FB4BE] md:block">
        Listed {item.posted}
      </div>

      <div className="shrink-0 text-right">
        <div className="font-serif text-xl font-semibold text-[#10223B] sm:text-2xl">
          ${item.price}
        </div>
        <div className="mt-1 hidden text-xs font-medium text-[#1D4E89] opacity-0 transition-opacity group-hover:opacity-100 sm:block">
          View details
        </div>
      </div>

    </article>
  );
}

export default function HomePage({
  activeCategory,
  setActiveCategory,
  filtered,
  loading,
  onOpenListing,
}) {
  return (
    <div className="min-h-screen bg-[#F4F8FA]">
      <Hero count={filtered.length} />

      <FilterBar
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        count={filtered.length}
      />

      <main className="mx-auto max-w-[1080px] px-6 pb-16">
        {loading ? (
          <div className="py-16 text-center text-sm text-[#5A6B7A]">
            Loading listings...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <h2 className="font-serif text-xl text-[#10223B]">
              No components found
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[#5A6B7A]">
              Nothing matches that search yet. Try a different term or
              category.
            </p>
          </div>
        ) : (
          <div>
            {filtered.map((item) => (
              <ListingRow
                key={item.id}
                item={item}
                onOpen={onOpenListing}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}