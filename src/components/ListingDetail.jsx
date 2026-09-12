import React, { useState } from "react";
import {
  ArrowLeft,
  MapPin,
  Clock,
  ShoppingCart,
  Check,
} from "lucide-react";
import Tag from "./Tag.jsx";

export default function ListingDetail({
  item,
  onBack,
  onAddToCart,
}) {
  const [added, setAdded] = useState(false);

  return (
    <div className="mx-auto max-w-[820px] px-6 py-8">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 border-0 bg-transparent p-0 text-sm text-[#5A6B7A] transition-colors hover:text-[#10223B]"
      >
        <ArrowLeft size={16} />
        Back to listings
      </button>

      <div className="grid gap-8 sm:grid-cols-[280px_1fr]">
        <div className="h-[280px] w-full overflow-hidden bg-[#EEF4F6] sm:h-[320px]">
          {item.image ? (
            <img
              src={item.image}
              alt={item.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-5xl">
              🏥
            </div>
          )}
        </div>

        <div>
          <div className="mb-1 text-xs text-[#9FB4BE]">{item.id}</div>

          <h2 className="mb-3 font-serif text-[26px] font-semibold leading-tight text-[#10223B]">
            {item.title}
          </h2>

          <div className="mb-4 flex flex-wrap gap-2">
            <Tag>{item.category}</Tag>
            <Tag tone={item.condition.startsWith("New") ? "accent" : "default"}>
              {item.condition}
            </Tag>
          </div>

          <div className="mb-5 font-serif text-3xl font-semibold text-[#10223B]">
            ${item.price}
          </div>

          <p className="mb-6 text-[15px] leading-[1.65] text-[#3D4E49]">
            {item.description}
          </p>

          <div className="mb-6 flex flex-wrap gap-x-6 gap-y-2 border-y border-[#E1EAEE] py-4 text-[13px] text-[#5A6B7A]">
            <span className="flex items-center gap-[6px]">
              <MapPin size={14} />
              Ships from {item.location}
            </span>
            <span className="flex items-center gap-[6px]">
              <Clock size={14} />
              Listed {item.posted}
            </span>
          </div>

          <button
            onClick={() => {
              onAddToCart(item);
              setAdded(true);
              setTimeout(() => setAdded(false), 1500);
            }}
            className={`flex w-full items-center justify-center gap-2 rounded-md px-5 py-[13px] text-[15px] font-semibold transition-colors sm:w-auto ${
              added
                ? "bg-[#1D4E89] text-white"
                : "bg-[#3AAA35] text-white hover:bg-[#318F2D]"
            }`}
          >
            {added ? (
              <>
                <Check size={16} />
                Added to cart
              </>
            ) : (
              <>
                <ShoppingCart size={16} />
                Add to cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}