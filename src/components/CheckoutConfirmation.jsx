import { Check } from "lucide-react";

export default function CheckoutConfirmation({ onBackToShop }) {
  return (
    <div className="mx-auto max-w-[440px] px-6 py-24 text-center">
      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#3AAA35]">
        <Check size={22} color="#FFFFFF" />
      </div>

      <h2 className="mb-2 font-serif text-2xl font-semibold text-[#10223B]">
        Order placed
      </h2>

      <p className="mb-7 text-sm leading-relaxed text-[#5A6B7A]">
        This is a prototype, so no real payment was processed. In the real
        site, you'd get an order confirmation and tracking here.
      </p>

      <button
        onClick={onBackToShop}
        className="rounded-md bg-[#1D4E89] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#173F70]"
      >
        Back to shop
      </button>
    </div>
  );
}