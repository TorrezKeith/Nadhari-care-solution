import { useState } from "react";
import { ArrowLeft, MapPin, ShoppingCart, Check } from "lucide-react";
import ListingImage from "./ListingImage.jsx";
import { formatPrice } from "../lib/formatPrice.js";

export default function ListingDetail({ item, onBack, onAddToCart, onGoToCart }) {
  const [added, setAdded] = useState(false);
  const isNew = item.condition?.startsWith("New");

  const handleAdd = () => {
    onAddToCart(item);
    setAdded(true);
  };

  return (
    <div className="mx-auto max-w-[960px] px-5 pb-16 pt-8 sm:px-6">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 border-0 bg-transparent p-0 text-sm font-medium text-muted hover:text-brand-900"
      >
        <ArrowLeft size={16} /> Back to shop
      </button>

      <div className="grid gap-8 md:grid-cols-2">
        <ListingImage
          item={item}
          iconSize={72}
          className="aspect-[4/3] w-full rounded-2xl border border-line"
        />

        <div className="flex flex-col">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-800">
              {item.category}
            </span>
            {isNew && (
              <span className="rounded-full bg-leaf-100 px-2.5 py-1 text-[11px] font-bold text-leaf-600">
                New
              </span>
            )}
            {item.condition && !isNew && (
              <span className="rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
                {item.condition}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-2xl font-bold leading-8 text-brand-900">{item.title}</h1>

          <div className="mt-2 flex items-center gap-1.5 text-[13px] text-muted">
            <MapPin size={14} />
            <span>{item.location}</span>
            <span className="text-[#B6C2D0]">•</span>
            <span>{item.posted}</span>
          </div>

          <p className="mt-5 font-display text-3xl font-bold text-brand-700">
            {formatPrice(item.price)}
          </p>

          <p className="mt-5 whitespace-pre-line text-sm leading-6 text-muted">
            {item.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-bold text-white hover:bg-brand-800"
            >
              {added ? <Check size={16} /> : <ShoppingCart size={16} />}
              {added ? "Added to cart" : "Add to cart"}
            </button>
            {added && (
              <button
                onClick={onGoToCart}
                className="rounded-xl border border-line bg-white px-6 py-3 text-sm font-bold text-brand-800 hover:border-brand-500 hover:bg-brand-50"
              >
                Go to cart
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}