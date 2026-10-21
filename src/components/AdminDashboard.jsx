import {
  ArrowLeft,
  Plus,
  Trash2,
} from "lucide-react";

import Tag from "./Tag.jsx";
import ListingImage from "./ListingImage.jsx";
import { formatPrice } from "../lib/formatPrice.js";

export default function AdminDashboard({
  listings,
  onBack,
  onAddNew,
  onDelete,
}) {
  return (
    <div className="mx-auto max-w-[800px] px-6 pb-[60px] pt-8">

      <button
        onClick={onBack}
        className="mb-5 flex items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] text-muted transition-colors hover:text-brand-900"
      >
        <ArrowLeft size={15} />

        Back to shop
      </button>

      <div className="mb-5 flex items-center justify-between gap-4">

        <h2 className="font-display text-2xl font-bold text-brand-900">
          Manage inventory
        </h2>

        <button
          onClick={onAddNew}
          className="flex shrink-0 items-center gap-1.5 rounded-xl border-0 bg-brand-700 px-3.5 py-[9px] text-[13px] font-medium text-white transition-colors hover:bg-brand-800"
        >
          <Plus size={15} />

          Add item
        </button>

      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">

        {listings.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center gap-3.5 border-b border-line px-4 py-3.5 last:border-b-0"
          >

            <ListingImage item={item} iconSize={20} className="h-12 w-12 shrink-0 rounded-xl" />

            <div className="w-[62px] shrink-0 text-[11px] text-[#8A99AB]">
              {item.id}
            </div>

            <div className="min-w-0 flex-1">

              <div className="truncate text-sm font-medium text-brand-900">
                {item.title}
              </div>

              <div className="mt-1 flex gap-1.5">
                <Tag>{item.category}</Tag>
                <Tag>{item.condition}</Tag>
              </div>

            </div>

            <div className="min-w-[90px] shrink-0 text-right font-display text-base font-bold text-brand-700">
              {formatPrice(item.price)}
            </div>

            <button
              onClick={() => onDelete(item.id)}
              aria-label={`Delete ${item.title}`}
              className="cursor-pointer border-0 bg-transparent p-1"
            >
              <Trash2
                size={16}
                color="#8A99AB"
              />
            </button>

          </div>
        ))}

      </div>
    </div>
  );
}