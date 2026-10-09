import React, { useState } from "react";
import { ArrowLeft, MapPin, Clock, ShoppingCart, Check, ShieldCheck, Truck } from "lucide-react";
import Tag from "./Tag.jsx";
import { formatPrice } from "../lib/formatPrice.js";
import { categoryStyle } from "../lib/categories.js";

export default function ListingDetail({ item, onBack, onAddToCart }) {
  const [added, setAdded] = useState(false);
  const { icon: Icon, bg, fg } = categoryStyle(item.category);

  const add = () => {
    onAddToCart(item);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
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
        <div className="flex items-start gap-4">
          <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${bg} ${fg}`}>
            <Icon size={26} />
          </span>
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

        <button
          onClick={add}
          className={`hidden items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-[15px] font-bold sm:flex ${
            added ? "bg-brand-700 text-white" : "bg-leaf-500 text-brand-900 hover:bg-[#9DD64A]"
          }`}
        >
          {added ? (<><Check size={17} />Added to cart</>) : (<><ShoppingCart size={17} />Add to cart</>)}
        </button>
      </div>

      {/* Sticky buy bar on phones */}
      <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-4 border-t border-line bg-white/95 px-5 py-3 backdrop-blur sm:hidden">
        <span className="font-display text-xl font-bold text-brand-700">{formatPrice(item.price)}</span>
        <button
          onClick={add}
          className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold ${
            added ? "bg-brand-700 text-white" : "bg-leaf-500 text-brand-900"
          }`}
        >
          {added ? (<><Check size={16} />Added</>) : (<><ShoppingCart size={16} />Add to cart</>)}
        </button>
      </div>
    </div>
  );
}