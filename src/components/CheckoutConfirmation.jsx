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
    <div className="mx-auto max-w-[440px] px-6 py-24 text-center">
      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#3AAA35]">
        <Check size={22} color="#FFFFFF" />
      </div>

      <h2 className="mb-2 font-serif text-2xl font-semibold text-[#10223B]">
        Order placed
      </h2>

      <p className="mb-7 text-sm leading-relaxed text-[#5A6B7A]">
        This is a prototype, so no real payment was processed. Tap the button
        below to send your order to us on WhatsApp so we can get in touch.
      </p>

      <div className="flex flex-col items-center gap-3">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-md bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1EB958]"
          >
            <MessageCircle size={16} />
            Send order on WhatsApp
          </a>
        )}

        <button
          onClick={onBackToShop}
          className="rounded-md bg-[#1D4E89] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#173F70]"
        >
          Back to shop
        </button>
      </div>
    </div>
  );
}