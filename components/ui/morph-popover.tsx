"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type MorphPopoverProps = Omit<ComponentProps<"div">, "children"> & {
  label: string;
  trigger: ReactNode;
  children: ReactNode | ((close: () => void) => ReactNode);
};

function positionPopover(trigger: HTMLElement, panel: HTMLElement) {
  const anchor = trigger.getBoundingClientRect();
  const gutter = 12;
  const width = Math.min(320, window.innerWidth - 2 * gutter);
  const center = anchor.left + anchor.width / 2;
  const left = Math.max(gutter, Math.min(center - width / 2, window.innerWidth - width - gutter));
  const top = Math.max(gutter, anchor.top);
  const bottom = Math.max(gutter, window.innerHeight - anchor.bottom);
  const below = window.innerHeight - top - gutter;
  const above = window.innerHeight - bottom - gutter;
  const opensUp = below < 220 && above > below;

  panel.style.width = `${width}px`;
  panel.style.left = `${left}px`;
  panel.style.top = opensUp ? "auto" : `${top}px`;
  panel.style.bottom = opensUp ? `${bottom}px` : "auto";
  panel.style.maxHeight = `${Math.max(0, opensUp ? above : below)}px`;
  panel.style.setProperty("--morph-origin", `${center - left}px ${opensUp ? "bottom" : "top"}`);
  panel.style.setProperty("--morph-scale-x", String(Math.min(1, anchor.width / width)));
}

export function MorphPopover({ label, trigger, children, className, ...props }: MorphPopoverProps) {
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<"native" | "fallback" | null>(null);

  useEffect(() => {
    const button = buttonRef.current;
    const panel = panelRef.current;
    if (!open || !button || !panel) return;

    const position = () => positionPopover(button, panel);
    panel.focus({ preventScroll: true });
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);

    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [open]);

  useEffect(() => {
    if (open !== "fallback") return;
    const dismiss = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (!buttonRef.current?.contains(event.target) && !panelRef.current?.contains(event.target)) {
        setOpen(null);
      }
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setOpen(null);
      buttonRef.current?.focus({ preventScroll: true });
    };

    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function close() {
    const panel = panelRef.current;
    if (typeof panel?.hidePopover === "function") {
      panel.hidePopover();
    } else {
      setOpen(null);
      buttonRef.current?.focus({ preventScroll: true });
    }
  }

  return (
    <div {...props} data-slot="morph-popover" className={cn("inline-flex", className)}>
      <button
        ref={buttonRef}
        type="button"
        popoverTarget={id}
        aria-label={label}
        aria-expanded={open !== null}
        aria-haspopup="dialog"
        aria-controls={id}
        data-slot="morph-popover-trigger"
        className="flex h-10 items-center gap-2 rounded-2xl border border-border bg-popover px-3 text-sm font-medium text-popover-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => {
          const panel = panelRef.current;
          const button = buttonRef.current;
          if (!panel || !button || typeof panel.showPopover === "function") return;
          positionPopover(button, panel);
          setOpen(open ? null : "fallback");
        }}
      >
        {trigger}
      </button>
      <div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-label={label}
        tabIndex={-1}
        popover="auto"
        data-fallback-open={open === "fallback" ? "" : undefined}
        data-slot="morph-popover-content"
        className={cn(
          "fixed inset-auto z-50 m-0 hidden overflow-y-auto rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-lg outline-none",
          "opacity-0 [transform:scale(var(--morph-scale-x,0.8),0.75)] [transform-origin:var(--morph-origin,top_center)]",
          "[&:popover-open]:block [&:popover-open]:opacity-100 [&:popover-open]:[transform:scale(1)]",
          "data-[fallback-open]:block data-[fallback-open]:opacity-100 data-[fallback-open]:[transform:scale(1)]",
          "motion-safe:transition-[transform,opacity,display,overlay] motion-safe:transition-discrete motion-safe:duration-200",
          "motion-safe:starting:[&:popover-open]:opacity-0 motion-safe:starting:[&:popover-open]:[transform:scale(var(--morph-scale-x,0.8),0.75)]",
        )}
        onBeforeToggle={(event) => {
          if (event.newState === "open" && buttonRef.current) {
            positionPopover(buttonRef.current, event.currentTarget);
          }
        }}
        onToggle={(event) => setOpen(event.newState === "open" ? "native" : null)}
      >
        {typeof children === "function" ? children(close) : children}
      </div>
    </div>
  );
}
