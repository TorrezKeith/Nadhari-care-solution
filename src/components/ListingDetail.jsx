import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Clock,
  ShoppingCart,
  Check,
  ShieldCheck,
  Truck,
  Plus,
} from "lucide-react";
import Tag from "./Tag.jsx";
import ListingImage from "./ListingImage.jsx";
import { formatPrice } from "../lib/formatPrice.js";
import { categoryStyle } from "../lib/categories.js";

export default function ListingDetail({ item, onBack, onAddToCart, onGoToCart }) {
  const [addedCount, setAddedCount] = useState(0);
  const hasAdded = addedCount > 0;
  const { icon: Icon, bg, fg } = categoryStyle(item.category);

  const add = () => {
    onAddToCart(item);
    setAddedCount((count) => count + 1);
  };

  return (
    <div className="mx-auto max-w-[860px] px-5 pb-28 pt-8 sm:px-6 sm:pb-12">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 border-0 bg-transparent p-0 text-sm font-medium text-muted hover:text-brand-900"
      >
        <ArrowLeft size={16} />
        Back to shop
      </button>

      <div className="rounded-3xl border border-line bg-white p-6 shadow-[0_2px_12px_rgba(11,37,69,0.04)] sm:p-9">
        {item.image_url && (
          <ListingImage item={item} className="mb-6 aspect-[4/3] w-full rounded-2xl" />
        )}

        <div className="flex items-start gap-4">
          {!item.image_url && (
            <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${bg} ${fg}`}>
              <Icon size={26} />
            </span>
          )}
          <div className="min-w-0">
            <div className="mb-1 text-xs font-medium text-[#8A99AB]">{item.id}</div>
            <h2 className="text-[26px] font-bold leading-tight text-brand-900 sm:text-[32px]">{item.title}</h2>
          </div>
        </div>

        <div className="mb-5 mt-5 flex flex-wrap gap-2">
          <Tag>{item.category}</Tag>
          <Tag tone={item.condition.startsWith("New") ? "accent" : "default"}>{item.condition}</Tag>
        </div>

        <div className="mb-5 font-display text-4xl font-bold text-brand-700">{formatPrice(item.price)}</div>

        <p className="mb-6 max-w-[62ch] text-[15px] leading-[1.7] text-[#33465C]">{item.description}</p>

        <div className="mb-6 grid gap-3 rounded-2xl bg-brand-50 p-4 text-[13px] text-[#33465C] sm:grid-cols-2">
          <span className="flex items-center gap-2">
            <MapPin size={15} className="text-brand-700" />
            Ships from {item.location}
          </span>
          <span className="flex items-center gap-2">
            <Clock size={15} className="text-brand-700" />
            Listed {item.posted}
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck size={15} className="text-leaf-600" />
            Checked before listing
          </span>
          <span className="flex items-center gap-2">
            <Truck size={15} className="text-leaf-600" />
            We confirm delivery on WhatsApp
          </span>
        </div>

        {hasAdded && (
          <p
            role="status"
            className="mb-4 flex items-center gap-2 rounded-xl bg-leaf-100 px-4 py-2.5 text-sm font-semibold text-leaf-600"
          >
            <Check size={16} strokeWidth={3} />
            {addedCount === 1 ? "Added to your cart" : `${addedCount} added to your cart`}
          </p>
        )}

        {/* Buttons on larger screens */}
        <div className="hidden flex-wrap items-center gap-3 sm:flex">
          {hasAdded ? (
            <>
              <button
                onClick={add}
                className="flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-6 py-3.5 text-[15px] font-bold text-brand-700 hover:border-brand-500"
              >
                <Plus size={17} />
                Add another
              </button>
              <button
                onClick={onGoToCart}
                className="flex items-center justify-center gap-2 rounded-xl bg-leaf-500 px-7 py-3.5 text-[15px] font-bold text-brand-900 hover:bg-[#9DD64A]"
              >
                Go to cart
                <ArrowRight size={17} />
              </button>
            </>
          ) : (
            <button
              onClick={add}
              className="flex items-center justify-center gap-2 rounded-xl bg-leaf-500 px-7 py-3.5 text-[15px] font-bold text-brand-900 hover:bg-[#9DD64A]"
            >
              <ShoppingCart size={17} />
              Add to cart
            </button>
          )}
        </div>
      </div>

      {/* Sticky buy bar on phones */}
      <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t border-line bg-white/95 px-5 py-3 backdrop-blur sm:hidden">
        <span className="font-display text-xl font-bold text-brand-700">{formatPrice(item.price)}</span>

        <div className="flex items-center gap-2">
          {hasAdded ? (
            <>
              <button
                onClick={add}
                aria-label="Add another"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white text-brand-700"
              >
                <Plus size={18} />
              </button>
              <button
                onClick={onGoToCart}
                className="flex items-center gap-2 rounded-xl bg-leaf-500 px-5 py-3 text-sm font-bold text-brand-900"
              >
                <ShoppingCart size={16} />
                Go to cart
              </button>
            </>
          ) : (
            <button
              onClick={add}
              className="flex items-center gap-2 rounded-xl bg-leaf-500 px-5 py-3 text-sm font-bold text-brand-900"
            >
              <ShoppingCart size={16} />
              Add to cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
}