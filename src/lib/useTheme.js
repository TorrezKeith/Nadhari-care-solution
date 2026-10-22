import { useState, useCallback } from "react";

const STORAGE_KEY = "nadhari-theme";

// Light/dark theme. The "dark" class lives on <html> (set before first paint by
// the small script in index.html), so this just reads it and lets you flip it.
export default function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light"
  );

  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage blocked (private mode): theme still switches for this visit
    }
    setTheme(next);
  }, [theme]);

  return [theme, toggleTheme];
}