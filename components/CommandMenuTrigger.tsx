"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export const OPEN_EVENT = "oneui:command-menu";

export const openCommandMenu = () =>
  window.dispatchEvent(new Event(OPEN_EVENT));

export const preloadCommandMenu = () => void import("./CommandMenu");

export const SearchIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    aria-hidden
    className={className}
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export function CommandMenuTrigger({
  onClick,
  className,
}: {
  onClick?: () => void;
  className?: string;
}) {
  const { m } = useI18n();
  return (
    <button
      type="button"
      aria-keyshortcuts="Meta+K Control+K"
      onPointerEnter={preloadCommandMenu}
      onFocus={preloadCommandMenu}
      onClick={() => {
        playSound("softTap", { volume: 0.5 });
        onClick?.();
        openCommandMenu();
      }}
      className={cn(
        "nav-text flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-full border border-sidebar-border bg-sidebar-accent/50 pr-1 pl-2.5 text-left text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring motion-safe:transition-[color,background-color,transform] motion-safe:active:scale-[0.98]",
        className,
      )}
    >
      <SearchIcon className="size-3.5 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{m.common.search.label}</span>
      <kbd
        aria-hidden="true"
        className="hidden h-6 shrink-0 items-center rounded-full bg-background/85 px-2 font-sans text-[11px] leading-none text-sidebar-foreground/75 dark:bg-white/[0.09] [@media(hover:hover)]:inline-flex"
      >
        ⌘K
      </kbd>
    </button>
  );
}
