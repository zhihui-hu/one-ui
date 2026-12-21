"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

type PopoverContextValue = {
  open: boolean;
  present: boolean;
  setOpen: (open: boolean) => void;
  rootRef: React.RefObject<HTMLDivElement | null>;
};

const PopoverContext = React.createContext<PopoverContextValue | null>(null);

function usePopover() {
  const ctx = React.useContext(PopoverContext);
  if (!ctx) throw new Error("Popover components must be used within <Popover>");
  return ctx;
}

type PopoverProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
};

function Popover({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: PopoverProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolled;
  const [present, setPresent] = React.useState(open);
  if (open && !present) setPresent(true);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (open) return;
    const id = setTimeout(() => setPresent(false), 160);
    return () => clearTimeout(id);
  }, [open]);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, setOpen]);

  return (
    <PopoverContext.Provider value={{ open, present, setOpen, rootRef }}>
      <div ref={rootRef} data-slot="popover" className="relative inline-block">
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
  const [present, setPresent] = React.useState(open);
  if (open && !present) setPresent(true);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    if (open) return;
    const id = setTimeout(() => setPresent(false), 160);
    return () => clearTimeout(id);
  }, [open]);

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
