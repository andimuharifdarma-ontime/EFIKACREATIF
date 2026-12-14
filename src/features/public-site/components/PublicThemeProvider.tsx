"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type PublicThemeMode = "light" | "dark";

interface PublicThemeContextValue {
  theme: PublicThemeMode;
  toggleTheme: () => void;
}

const STORAGE_KEY = "efika_public_theme_v1";

const PublicThemeContext = createContext<PublicThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

export function PublicThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<PublicThemeMode>("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: PublicThemeMode = prev === "light" ? "dark" : "light";
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <PublicThemeContext.Provider value={{ theme, toggleTheme }}>
      <div
        data-public-theme={theme}
        className="min-h-screen flex flex-col bg-[var(--pub-bg)] text-[var(--pub-ink)] transition-colors duration-300"
      >
        {children}
      </div>
    </PublicThemeContext.Provider>
  );
}

export function usePublicTheme() {
  return useContext(PublicThemeContext);
}
