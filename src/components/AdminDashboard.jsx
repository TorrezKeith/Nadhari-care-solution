import {
  ArrowLeft,
  Plus,
  Trash2,
} from "lucide-react";

import Tag from "./Tag.jsx";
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
        className="mb-5 flex items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] text-[#5A6B7A] transition-colors hover:text-[#10223B]"
      >
        <ArrowLeft size={15} />

        Back to shop
      </button>

      <div className="mb-5 flex items-center justify-between gap-4">

        <h2 className="font-serif text-2xl font-semibold text-[#10223B]">
          Manage inventory
        </h2>

        <button
          onClick={onAddNew}
          className="flex shrink-0 items-center gap-1.5 rounded-md border-0 bg-[#1D4E89] px-3.5 py-[9px] text-[13px] font-medium text-[#F4F8FA] transition-colors hover:bg-[#173F70]"
        >
          <Plus size={15} />

          Add item
        </button>

      </div>

      <div>

        {listings.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center gap-3.5 border-b border-[#E1EAEE] px-1 py-3.5"
          >

            <div className="w-[62px] shrink-0 text-[11px] text-[#7B92A0]">
              {item.id}
            </div>

            <div className="min-w-0 flex-1">

              <div className="truncate text-sm font-medium text-[#10223B]">
                {item.title}
              </div>

              <div className="mt-1 flex gap-1.5">
                <Tag>{item.category}</Tag>
                <Tag>{item.condition}</Tag>
              </div>

            </div>

            <div className="min-w-[90px] shrink-0 text-right font-serif text-base font-semibold text-[#10223B]">
              {formatPrice(item.price)}
            </div>

            <button
              onClick={() => onDelete(item.id)}
              aria-label={`Delete ${item.title}`}
              className="cursor-pointer border-0 bg-transparent p-1"
            >
              <Trash2
                size={16}
                color="#7B92A0"
              />
            </button>

          </div>
        ))}

      </div>
    </div>
  );
}