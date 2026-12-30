"use client";

import * as React from "react";
import { Slot } from "@/lib/slot";
import {
  useAnchoredOverlay,
  useOverlay,
  type AnchoredOverlay,
  type OverlayProps,
} from "@/lib/use-overlay";
import { cn } from "@/lib/utils";

const PopoverContext = React.createContext<AnchoredOverlay | null>(null);

function usePopover() {
  const ctx = React.useContext(PopoverContext);
  if (!ctx) throw new Error("Popover components must be used within <Popover>");
  return ctx;
}

function Popover({ children, ...props }: OverlayProps) {
  const overlay = useAnchoredOverlay(props);

  return (
    <PopoverContext.Provider value={overlay}>
      <div
        ref={overlay.rootRef}
        data-slot="popover"
        className="relative inline-block"
      >
        {children}
      </div>
    </PopoverContext.Provider>
  );
}

function PopoverTrigger({
  asChild = false,
  onClick,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const { open, setOpen } = usePopover();
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      type={asChild ? undefined : "button"}
      aria-expanded={open}
      data-slot="popover-trigger"
      data-state={open ? "open" : "closed"}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(!open);
      }}
      {...props}
    />
  );
}

function PopoverAnchor({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="popover-anchor" className={cn(className)} {...props} />;
}

function PopoverContent({
  className,
  align = "center",
  side = "bottom",
  ...props
}: React.ComponentProps<"div"> & {
  align?: "start" | "center" | "end";
  side?: "top" | "bottom";
}) {
  const { open, present } = usePopover();
  if (!present) return null;

  return (
    <div
      role="dialog"
      data-slot="popover-content"
      data-state={open ? "open" : "closed"}
      data-side={side}
      className={cn(
        "absolute z-50 w-72 rounded-2xl border border-black/[0.08] bg-popover p-4 text-popover-foreground shadow-[0_8px_30px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.04] outline-none dark:border-white/[0.1] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] dark:ring-white/[0.08]",
        side === "bottom" ? "top-full mt-2 origin-top" : "bottom-full mb-2 origin-bottom",
        align === "start" && "left-0",
        align === "center" && "left-1/2 -translate-x-1/2",
        align === "end" && "right-0",
        open
          ? side === "bottom"
            ? "t-popover-in"
            : "t-popover-top-in"
          : "t-popover-out pointer-events-none",
        className,
      )}
      {...props}
    />
  );
}

type HoverCardContextValue = {
  open: boolean;
  present: boolean;
  openWithDelay: () => void;
  closeWithDelay: () => void;
};

const HoverCardContext = React.createContext<HoverCardContextValue | null>(
  null,
);

type HoverCardProps = OverlayProps & {
  openDelay?: number;
  closeDelay?: number;
};

function HoverCard({
  openDelay = 200,
  closeDelay = 150,
  children,
  ...props
}: HoverCardProps) {
  const { open, present, setOpen } = useOverlay(props);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const openWithDelay = React.useCallback(() => {
    clearTimer();
    timerRef.current = setTimeout(() => setOpen(true), openDelay);
  }, [openDelay, setOpen]);

  const closeWithDelay = React.useCallback(() => {
    clearTimer();
    timerRef.current = setTimeout(() => setOpen(false), closeDelay);
  }, [closeDelay, setOpen]);

  React.useEffect(() => clearTimer, []);

  return (
    <HoverCardContext.Provider
      value={{ open, present, openWithDelay, closeWithDelay }}
    >
      <span
        data-slot="hover-card"
        className="relative inline-block"
        onMouseEnter={openWithDelay}
        onMouseLeave={closeWithDelay}
      >
        {children}
      </span>
    </HoverCardContext.Provider>
  );
}

function HoverCardTrigger({
  asChild = false,
  onFocus,
  onBlur,
  ...props
}: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const ctx = React.useContext(HoverCardContext);
  const Comp = asChild ? Slot : "a";

  return (
    <Comp
      data-slot="hover-card-trigger"
      onFocus={(e: React.FocusEvent<HTMLAnchorElement>) => {
        onFocus?.(e);
        ctx?.openWithDelay();
      }}
      onBlur={(e: React.FocusEvent<HTMLAnchorElement>) => {
        onBlur?.(e);
        ctx?.closeWithDelay();
      }}
      {...props}
    />
  );
}

function HoverCardContent({
  className,
  align = "center",
  side = "bottom",
  ...props
}: React.ComponentProps<"div"> & {
  align?: "start" | "center" | "end";
  side?: "top" | "bottom";
}) {
  const ctx = React.useContext(HoverCardContext);
  if (!ctx?.present) return null;

  return (
    <div
      data-slot="hover-card-content"
      data-state={ctx.open ? "open" : "closed"}
      data-side={side}
      className={cn(
        "absolute z-50 w-64 rounded-xl border border-border/80 bg-popover p-4 text-popover-foreground shadow-lg ring-1 ring-black/5 outline-none dark:ring-white/10",
        side === "bottom"
          ? "top-full mt-2 origin-top"
          : "bottom-full mb-2 origin-bottom",
        align === "start" && "left-0",
        align === "center" && "left-1/2 -translate-x-1/2",
        align === "end" && "right-0",
        ctx.open
          ? side === "bottom"
            ? "t-popover-in"
            : "t-popover-top-in"
          : "t-popover-out pointer-events-none",
        className,
      )}
      {...props}
    />
  );
}

export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverAnchor,
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
};
