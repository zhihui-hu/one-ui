"use client";

import * as React from "react";

type ResolvedTheme = "light" | "dark";
type ThemeValue = ResolvedTheme | "system";

export type ThemeContextValue = {
  theme: ThemeValue;
  resolvedTheme: ResolvedTheme | undefined;
  systemTheme: ResolvedTheme | undefined;
  setTheme: (theme: string) => void;
  themes: readonly ThemeValue[];
};

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

const MEDIA_QUERY = "(prefers-color-scheme: dark)";
const DEFAULT_STORAGE_KEY = "theme";
const THEMES: readonly ThemeValue[] = ["light", "dark", "system"];

function readSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia(MEDIA_QUERY).matches ? "dark" : "light";
}

function readStoredTheme(storageKey: string, fallback: ThemeValue): ThemeValue {
  if (typeof window === "undefined") return fallback;
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored === "light" || stored === "dark" || stored === "system") {
      return stored;
    }
  } catch {
    // ignore storage errors in restricted browsing contexts
  }
  return fallback;
}

function disableTransitions() {
  const style = document.createElement("style");
  style.appendChild(
    document.createTextNode(
      "*,*::before,*::after{-webkit-transition:none!important;-moz-transition:none!important;-o-transition:none!important;-ms-transition:none!important;transition:none!important}",
    ),
  );
  document.head.appendChild(style);
  return () => {
    void window.getComputedStyle(document.body);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        style.remove();
      });
    });
  };
}

function applyThemeClass(
  resolved: ResolvedTheme,
  disableTransitionOnChange: boolean,
) {
  const restore = disableTransitionOnChange ? disableTransitions() : null;
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.style.colorScheme = resolved;
  restore?.();
}

export type ThemeProviderProps = {
  children: React.ReactNode;
  attribute?: string;
  defaultTheme?: ThemeValue;
  enableSystem?: boolean;
  disableTransitionOnChange?: boolean;
  storageKey?: string;
};

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  enableSystem = true,
  disableTransitionOnChange = false,
  storageKey = DEFAULT_STORAGE_KEY,
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<ThemeValue>(() =>
    readStoredTheme(storageKey, defaultTheme),
  );
  const [systemTheme, setSystemTheme] = React.useState<
    ResolvedTheme | undefined
  >(undefined);

  React.useEffect(() => {
    const media = window.matchMedia(MEDIA_QUERY);
    const updateSystem = () => {
      setSystemTheme(media.matches ? "dark" : "light");
    };
    updateSystem();
    media.addEventListener("change", updateSystem);
    return () => media.removeEventListener("change", updateSystem);
  }, []);

  React.useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      const next = event.newValue;
      if (next === "light" || next === "dark" || next === "system") {
        setThemeState(next);
      } else {
        setThemeState(defaultTheme);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey, defaultTheme]);

  const resolvedTheme: ResolvedTheme | undefined =
    theme === "system"
      ? enableSystem
        ? systemTheme
        : defaultTheme === "light"
          ? "light"
          : "dark"
      : theme;

  const didMountRef = React.useRef(false);

  React.useEffect(() => {
    const effective: ResolvedTheme =
      theme === "system"
        ? enableSystem
          ? readSystemTheme()
          : defaultTheme === "light"
            ? "light"
            : "dark"
        : theme;
    applyThemeClass(
      effective,
      didMountRef.current && disableTransitionOnChange,
    );
    didMountRef.current = true;
  }, [theme, systemTheme, enableSystem, defaultTheme, disableTransitionOnChange]);

  const setTheme = React.useCallback(
    (next: string) => {
      const normalized: ThemeValue =
        next === "light" || next === "dark" || next === "system"
          ? next
          : defaultTheme;
      setThemeState(normalized);
      try {
        window.localStorage.setItem(storageKey, normalized);
      } catch {
        // ignore storage errors
      }
    },
    [storageKey, defaultTheme],
  );

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      systemTheme,
      setTheme,
      themes: THEMES,
    }),
    [theme, resolvedTheme, systemTheme, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: "dark",
      resolvedTheme: undefined,
      systemTheme: undefined,
      setTheme: () => {},
      themes: THEMES,
    };
  }
  return ctx;
}
