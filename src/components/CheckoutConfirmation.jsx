import { Check, MessageCircle } from "lucide-react";
import { formatPrice } from "../lib/formatPrice.js";

export default function CheckoutConfirmation({ order, whatsappNumber, onBackToShop }) {
  let whatsappUrl = null;

  if (order && order.items.length > 0) {
    const lines = order.items.map(
      (item, i) => `${i + 1}. ${item.title} (${item.id}) - ${formatPrice(item.price)}`
    );
    const text = `New order:\n${lines.join("\n")}\nTotal: ${formatPrice(order.total)}`;
    whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="mx-auto max-w-[460px] px-6 py-20 text-center">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-leaf-500 text-brand-900 shadow-[0_10px_24px_rgba(140,197,56,0.4)]">
        <Check size={30} strokeWidth={3} />
      </div>

      <h2 className="mb-2 text-[28px] font-bold text-brand-900">Order placed</h2>

      <p className="mb-7 text-sm leading-relaxed text-muted">
        This is a prototype, so no real payment was processed. Tap the button below to send your
        order to us on WhatsApp so we can get in touch.
      </p>

      <div className="flex flex-col items-center gap-3">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-bold text-white hover:bg-[#1EB958]"
          >
            <MessageCircle size={17} />
            Send order on WhatsApp
          </a>
        )}

        <button
          onClick={onBackToShop}
          className="rounded-xl border border-line bg-white px-6 py-3 text-sm font-semibold text-brand-800 hover:border-brand-500"
        >
          Back to shop
        </button>
      </div>
    </div>
  );
}