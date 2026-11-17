import { useState } from "react";
import { ArrowLeft, ShoppingCart, Trash2, Minus, Plus } from "lucide-react";
import Spinner from "./Spinner.jsx";
import ListingImage from "./ListingImage.jsx";
import { formatPrice } from "../lib/formatPrice.js";

const MAX_QTY = 99;

export default function CartView({
  cart,
  onBack,
  onRemove,
  onUpdateQuantity,
  onCheckout,
}) {
  const [placing, setPlacing] = useState(false);
  const total = cart.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0
  );

  const handleCheckout = async () => {
    if (placing) return;
    setPlacing(true);
    try {
      await onCheckout();
    } finally {
      setPlacing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-[480px] px-6 py-24 text-center">
        <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <ShoppingCart size={28} />
        </span>
        <h2 className="mb-1.5 text-2xl font-bold text-brand-900">Your cart is empty</h2>
        <p className="mb-6 text-sm text-muted">Add a few items and they will show up here.</p>
        <button
          onClick={onBack}
          className="rounded-xl bg-brand-700 px-6 py-3 text-sm font-bold text-white hover:bg-brand-800"
        >
          Browse the shop
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[680px] px-5 pb-16 pt-8 sm:px-6">
      {placing && (
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-white/85 backdrop-blur-sm">
          <Spinner size={64} />
          <p className="font-display text-lg font-bold text-brand-900">Placing your order...</p>
        </div>
      )}

      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 border-0 bg-transparent p-0 text-sm font-medium text-muted hover:text-brand-900"
      >
        <ArrowLeft size={16} />
        Continue browsing
      </button>

      <h2 className="mb-6 text-[30px] font-bold text-brand-900">Your cart</h2>

      <div className="mb-5 overflow-hidden rounded-2xl border border-line bg-white">
        {cart.map((item) => {
          const qty = item.quantity || 1;
          return (
            <div
              key={item.cartId}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-4 py-4 last:border-b-0"
            >
              <ListingImage item={item} iconSize={20} className="h-11 w-11 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 basis-40">
                <div className="truncate text-sm font-semibold text-brand-900">{item.title}</div>
                <div className="mt-0.5 text-xs text-[#8A99AB]">
                  {item.id}
                  {qty > 1 && <> · {formatPrice(item.price)} each</>}
                </div>
              </div>

              <div className="inline-flex shrink-0 items-center rounded-lg border border-line bg-white">
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(item.cartId, qty - 1)}
                  disabled={qty <= 1}
                  aria-label={`Decrease quantity of ${item.title}`}
                  className="flex h-8 w-8 items-center justify-center rounded-l-lg border-0 bg-transparent text-brand-800 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={14} />
                </button>
                <span className="w-8 text-center text-sm font-bold text-brand-900">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(item.cartId, qty + 1)}
                  disabled={qty >= MAX_QTY}
                  aria-label={`Increase quantity of ${item.title}`}
                  className="flex h-8 w-8 items-center justify-center rounded-r-lg border-0 bg-transparent text-brand-800 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={14} />
                </button>
              </div>

              <div className="w-24 shrink-0 text-right font-display text-base font-bold text-brand-900">
                {formatPrice(item.price * qty)}
              </div>
              <button
                onClick={() => onRemove(item.cartId)}
                aria-label={`Remove ${item.title}`}
                className="shrink-0 rounded-lg border-0 bg-transparent p-1.5 text-[#8A99AB] hover:bg-brand-50 hover:text-[#C0392B]"
              >
                <Trash2 size={16} />
              </button>
            </div>
          );
        })}
      </div>

      <div className="mb-5 flex items-center justify-between rounded-2xl bg-brand-900 px-5 py-5 text-white">
        <span className="text-[15px] font-medium text-white/75">Total</span>
        <span className="font-display text-2xl font-bold">{formatPrice(total)}</span>
      </div>

      <button
        onClick={handleCheckout}
        disabled={placing}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-leaf-500 px-5 py-[14px] text-[15px] font-bold text-brand-900 hover:bg-[#9DD64A] disabled:cursor-wait disabled:opacity-80"
      >
        {placing ? (
          <>
            <Spinner size={16} />
            Placing your order...
          </>
        ) : (
          "Checkout"
        )}
      </button>
    </div>
  );
}