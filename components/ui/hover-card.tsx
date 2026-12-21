"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

type HoverCardContextValue = {
  open: boolean;
  openWithDelay: () => void;
  closeWithDelay: () => void;
};

const HoverCardContext = React.createContext<HoverCardContextValue | null>(
  null,
);

type HoverCardProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
  children: React.ReactNode;
};

function HoverCard({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  openDelay = 200,
  closeDelay = 150,
  children,
}: HoverCardProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolled;
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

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
      value={{ open, openWithDelay, closeWithDelay }}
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
  if (!ctx?.open) return null;

  return (
    <div
      data-slot="hover-card-content"
      data-state="open"
      data-side={side}
      className={cn(
        "absolute z-50 w-64 rounded-md border border-border bg-popover p-4 text-popover-foreground shadow-md outline-none",
        side === "bottom" ? "top-full mt-2" : "bottom-full mb-2",
        align === "start" && "left-0",
        align === "center" && "left-1/2 -translate-x-1/2",
        align === "end" && "right-0",
        className,
      )}
      {...props}
    />
  );
}

export { HoverCard, HoverCardTrigger, HoverCardContent };
