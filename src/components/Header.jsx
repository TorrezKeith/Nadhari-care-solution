import {
  Search,
  Lock,
  ShoppingCart,
  UserCircle,
} from "lucide-react";

import IconButton from "./IconButton.jsx";

export default function Header({
  onHome,
  onCart,
  onAdmin,
  onProfile,
  cartCount,
  search,
  setSearch,
  isLoggedIn,
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-[#D6E2E8] bg-[#F4F8FA]">
      <div className="mx-auto flex max-w-[1080px] flex-wrap items-center gap-2.5 px-4 py-[14px] sm:gap-5 sm:px-6 sm:py-[18px]">

        <div
          onClick={onHome}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              onHome();
            }
          }}
          className="flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-[#E4EEF2]"
        >
          <img
            src="/nadhari-logo.jpeg"
            alt="Nadhari logo"
            className="h-[34px] w-[34px] rounded-full object-cover"
          />

          <span className="font-serif text-[18px] font-semibold tracking-[-0.01em] text-[#10223B] sm:text-[22px]">
            Nadhari
          </span>
        </div>

        <div className="order-3 flex basis-full items-center gap-2 rounded-md border border-[#C9D8DE] bg-white px-3 py-[9px] sm:order-none sm:max-w-[480px] sm:flex-1 sm:basis-auto">
          <Search size={16} color="#5A6B7A" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search components, e.g. wheelchair, gloves, cuff..."
            className="w-full border-0 bg-transparent text-sm text-[#10223B] outline-none placeholder:text-[#7B92A0]"
          />
        </div>

        <div className="ml-auto flex gap-2.5">
          {isLoggedIn && (
            <IconButton onClick={onProfile} aria-label="Your profile">
              <UserCircle size={16} color="#3D4E49" />
            </IconButton>
          )}

          <IconButton onClick={onAdmin}>
            <Lock size={16} color="#3D4E49" />
          </IconButton>

          <IconButton
            onClick={onCart}
            badge={cartCount}
          >
            <ShoppingCart
              size={16}
              color="#3D4E49"
            />
          </IconButton>
        </div>
      </div>
    </header>
  );
}