"use client";

import { useI18n } from "@/components/i18n/I18nProvider";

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
}: {
  onClick?: () => void;
}) {
  const { m } = useI18n();
  return (
    <button
      type="button"
      aria-keyshortcuts="Meta+K Control+K"
      onPointerEnter={preloadCommandMenu}
      onFocus={preloadCommandMenu}
      onClick={() => {
        onClick?.();
        openCommandMenu();
      }}
      className="nav-text flex h-8 w-full cursor-pointer items-center gap-2 rounded-full border border-sidebar-border bg-sidebar-accent/50 px-2.5 text-left text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring"
    >
      <SearchIcon className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{m.common.search.label}</span>
      <kbd
        aria-hidden="true"
        className="hidden rounded-md border border-sidebar-border px-1.5 font-sans text-xs [@media(hover:hover)]:inline"
      >
        ⌘K
      </kbd>
    </button>
  );
}
