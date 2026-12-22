"use client";

import type { MouseEvent } from "react";
import { useTheme } from "@/components/theme-provider";
import { MoonIcon, SunIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/I18nProvider";
import { playSound } from "@/lib/sounds";

type ThemeName = "light" | "dark";

function getDomTheme(): ThemeName {
  return document.documentElement.classList.contains("light")
    ? "light"
    : "dark";
}

function applyThemeToRoot(theme: ThemeName) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
}

export default function ThemeToggle({
  className = "",
}: {
  className?: string;
}) {
  const { m } = useI18n();
  const { resolvedTheme, setTheme } = useTheme();

  function handleToggle(event: MouseEvent<HTMLButtonElement>) {
    const currentTheme =
      resolvedTheme === "light" || resolvedTheme === "dark"
        ? resolvedTheme
        : getDomTheme();
    const nextTheme: ThemeName = currentTheme === "dark" ? "light" : "dark";
    playSound(nextTheme === "light" ? "themeLight" : "themeDark", {
      volume: 0.75,
      echo: 0.25,
    });
    const update = () => {
      applyThemeToRoot(nextTheme);
      setTheme(nextTheme);
    };

    if (
      typeof document.startViewTransition !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      update();
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    // percentages keep the circle centered if the viewport resizes mid-transition
    const ratioX = (100 * x) / window.innerWidth;
    const ratioY = (100 * y) / window.innerHeight;
    const referenceRadius =
      Math.hypot(window.innerWidth, window.innerHeight) / Math.SQRT2;
    const ratioRadius = (100 * endRadius) / referenceRadius;
    const clipPath = [
      `circle(0% at ${ratioX}% ${ratioY}%)`,
      `circle(${ratioRadius}% at ${ratioX}% ${ratioY}%)`,
    ];

    const transition = document.startViewTransition(update);
    // going dark shrinks the old light snapshot instead, see globals.css z-index swap
    void transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: nextTheme === "dark" ? [...clipPath].reverse() : clipPath,
          },
          {
            duration: 400,
            easing: "ease-in",
            fill: "both",
            pseudoElement:
              nextTheme === "dark"
                ? "::view-transition-old(root)"
                : "::view-transition-new(root)",
          },
        );
      })
      .catch(() => undefined);
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={m.common.toggleTheme}
      title={m.common.toggleTheme}
      className={cn(
        "cursor-pointer rounded-lg bg-secondary p-2 text-foreground/80 transition-colors hover:text-foreground",
        className,
      )}
    >
      <MoonIcon aria-hidden="true" className="h-5 w-5 dark:hidden" />
      <SunIcon aria-hidden="true" className="hidden h-5 w-5 dark:block" />
    </button>
  );
}
