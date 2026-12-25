"use client";

import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export type ThemeMode = "system" | "light" | "dark";

export type ThemeOption<T extends string = ThemeMode> = {
  value: T;
  label: string;
  icon: ReactNode;
};

export const DEFAULT_THEMES: ThemeOption[] = [
  { value: "system", label: "System", icon: <Monitor /> },
  { value: "light", label: "Light", icon: <Sun /> },
  { value: "dark", label: "Dark", icon: <Moon /> },
];

type ResolvedTheme = "light" | "dark";

function getDomTheme(): ResolvedTheme {
  return document.documentElement.classList.contains("light")
    ? "light"
    : "dark";
}

function resolveMode(mode: string): ResolvedTheme {
  if (mode === "light" || mode === "dark") return mode;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyThemeToRoot(theme: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
}

function runThemeTransition(
  nextResolved: ResolvedTheme,
  update: () => void,
  origin: Element | null,
) {
  if (
    typeof document.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !origin
  ) {
    update();
    return;
  }

  const rect = origin.getBoundingClientRect();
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
  // going dark shrinks the old light snapshot instead, matching globals.css z-index swap
  void transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: nextResolved === "dark" ? [...clipPath].reverse() : clipPath,
        },
        {
          duration: 400,
          easing: "ease-in",
          fill: "both",
          pseudoElement:
            nextResolved === "dark"
              ? "::view-transition-old(root)"
              : "::view-transition-new(root)",
        },
      );
    })
    .catch(() => undefined);
}

export type ThemeSelectorProps = Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> & {
  themes?: ThemeOption<string>[];
  value?: string | null;
  defaultValue?: string;
  onChange?: (value: string) => void;
  size?: "sm" | "md" | "lg";
  sound?: boolean;
  transition?: boolean;
  disabled?: boolean;
};

export function ThemeSelector({
  themes = DEFAULT_THEMES,
  value,
  defaultValue = "system",
  onChange,
  size = "md",
  sound = true,
  transition = true,
  disabled,
  className,
  "aria-label": ariaLabel = "Theme",
  ...props
}: ThemeSelectorProps) {
  const [uncontrolled, setUncontrolled] = useState(
    defaultValue ?? themes[0]?.value ?? "system",
  );
  const hostRef = useRef<HTMLDivElement>(null);

  // null keeps it controlled with nothing picked, like before the theme is known on the client
  const selected = value === undefined ? uncontrolled : value;

  const handleSelect = (next: string) => {
    if (next === selected) return;
    const commit = () => {
      if (value === undefined) setUncontrolled(next);
      onChange?.(next);
    };

    if (!transition || typeof document === "undefined") {
      if (sound) playSound("tab", { volume: 0.65 });
      commit();
      return;
    }

    const currentResolved = getDomTheme();
    const nextResolved = resolveMode(next);
    if (nextResolved === currentResolved) {
      if (sound) playSound("tab", { volume: 0.65 });
      commit();
      return;
    }

    if (sound) {
      playSound(nextResolved === "light" ? "themeLight" : "themeDark", {
        volume: 0.75,
        echo: 0.25,
      });
    }

    const index = themes.findIndex((item) => item.value === next);
    const buttons = hostRef.current?.querySelectorAll<HTMLButtonElement>(
      'button[role="radio"]',
    );
    const origin = (index >= 0 ? buttons?.[index] : null) ?? hostRef.current;

    runThemeTransition(
      nextResolved,
      () => {
        applyThemeToRoot(nextResolved);
        commit();
      },
      origin,
    );
  };

  return (
    <div
      ref={hostRef}
      data-slot="theme-selector"
      aria-disabled={disabled || undefined}
      {...props}
      className={cn(
        "inline-flex",
        disabled && "pointer-events-none opacity-50",
        className,
      )}
    >
      <GlassTabs
        aria-label={ariaLabel}
        size={size}
        sound={false}
        value={selected}
        onValueChange={handleSelect}
        options={themes.map((theme) => ({
          value: theme.value,
          label: null,
          icon: theme.icon,
          "aria-label": theme.label,
        }))}
        className="border border-black/[0.08] bg-black/[0.03] dark:border-white/[0.1] dark:bg-white/[0.06] [&>button]:aspect-square [&>button]:px-0 [&_[data-glass-highlight]]:shadow-xs"
      />
    </div>
  );
}

export default ThemeSelector;
