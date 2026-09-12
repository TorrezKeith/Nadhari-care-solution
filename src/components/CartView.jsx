import {
  ArrowLeft,
  ShoppingCart,
  Trash2,
} from "lucide-react";

export default function CartView({
  cart,
  onBack,
  onRemove,
  onCheckout,
}) {
  const total = cart.reduce((sum, item) => sum + item.price, 0);

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-[480px] px-6 py-24 text-center">
        <ShoppingCart size={30} color="#9FB4BE" className="mx-auto mb-4" />
        <p className="mb-5 text-[15px] text-[#5A6B7A]">
          Your cart is empty.
        </p>
        <button
          onClick={onBack}
          className="rounded-md bg-[#1D4E89] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#173F70]"
        >
          Browse listings
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[640px] px-6 pb-16 pt-8">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 border-0 bg-transparent p-0 text-sm text-[#5A6B7A] transition-colors hover:text-[#10223B]"
      >
        <ArrowLeft size={16} />
        Continue browsing
      </button>

      <h2 className="mb-6 font-serif text-[28px] font-semibold text-[#10223B]">
        Your cart
      </h2>

      <div className="mb-2">
        {cart.map((item) => (
          <div
            key={item.cartId}
            className="flex items-center gap-4 border-b border-[#E1EAEE] py-4"
          >
            <div className="h-14 w-14 shrink-0 overflow-hidden bg-[#EEF4F6]">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-lg">
                  🏥
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-[#10223B]">
                {item.title}
              </div>
              <div className="mt-0.5 text-xs text-[#9FB4BE]">{item.id}</div>
            </div>

            <div className="shrink-0 font-serif text-base font-semibold text-[#10223B]">
              ${item.price}
            </div>

            <button
              onClick={() => onRemove(item.cartId)}
              aria-label={`Remove ${item.title}`}
              className="shrink-0 border-0 bg-transparent p-1"
            >
              <Trash2 size={16} color="#9FB4BE" />
            </button>
          </div>
        ))}
      </div>

      <div className="mb-6 flex items-center justify-between border-t border-[#D6E2E8] py-5">
        <span className="text-[15px] font-medium text-[#3D4E49]">Total</span>
        <span className="font-serif text-2xl font-semibold text-[#10223B]">
          ${total}
        </span>
      </div>

      <button
        onClick={onCheckout}
        className="w-full rounded-md bg-[#3AAA35] px-5 py-[13px] text-[15px] font-semibold text-white transition-colors hover:bg-[#318F2D]"
      >
        Checkout
      </button>
    </div>
  );
}