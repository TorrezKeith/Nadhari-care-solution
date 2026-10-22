import { Search, Lock, ShoppingCart, UserCircle, Moon, Sun } from "lucide-react";
import IconButton from "./IconButton.jsx";
import useTheme from "../lib/useTheme.js";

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
  const [theme, toggleTheme] = useTheme();
  const isDark = theme === "dark";

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2.5 px-4 py-3 sm:gap-5 sm:px-6 sm:py-4 lg:px-10">
        <div
          onClick={onHome}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onHome();
          }}
          className="flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1 hover:bg-brand-50"
        >
          <img
            src="/nadhari-logo.jpeg"
            alt="Nadhari logo"
            className="h-9 w-9 rounded-full object-cover ring-2 ring-brand-100"
          />
          <span className="font-display text-[19px] font-bold tracking-tight text-brand-900 sm:text-[22px]">
            Nadhari
          </span>
        </div>

        <div className="order-3 flex basis-full items-center gap-2 rounded-xl border border-line bg-brand-50 px-3 py-[9px] focus-within:border-brand-500 focus-within:bg-white sm:order-none sm:max-w-[480px] lg:max-w-[620px] sm:flex-1 sm:basis-auto">
          <Search size={16} className="text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search devices, gloves, test kits..."
            className="w-full border-0 bg-transparent text-sm text-ink outline-none placeholder:text-[#8A99AB]"
          />
        </div>

        <div className="ml-auto flex gap-1.5 sm:gap-2.5">
          {isLoggedIn && (
            <IconButton onClick={onProfile} aria-label="Your profile">
              <UserCircle size={17} />
              <span className="text-[13px] font-semibold">Profile</span>
            </IconButton>
          )}
          <IconButton onClick={onAdmin} aria-label="Admin">
            <Lock size={16} />
            <span className="text-[13px] font-semibold">Admin</span>
          </IconButton>
          <IconButton onClick={onCart} badge={cartCount} aria-label="Cart">
            <ShoppingCart size={17} />
            <span className="text-[13px] font-semibold">Cart</span>
          </IconButton>
          <IconButton
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            {isDark ? (
              <Sun key="sun" size={17} className="animate-theme-spin" />
            ) : (
              <Moon key="moon" size={17} className="animate-theme-spin" />
            )}
          </IconButton>
        </div>
      </div>
    </header>
  );
}