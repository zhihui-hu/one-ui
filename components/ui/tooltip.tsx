"use client";

import * as React from "react";
import { Slot } from "@/lib/slot";
import { cn } from "@/lib/utils";

type Group = {
  active?: { id: string; close: () => void };
  previous?: { id: string; bounds: DOMRect; at: number };
};

type GroupContext = {
  delay: number;
  skip: number;
  group: React.RefObject<Group>;
};

const TooltipGroup = React.createContext<GroupContext | null>(null);
const TooltipContext = React.createContext<{
  open: boolean;
  show: (immediate?: boolean) => void;
  hide: (immediate?: boolean) => void;
  id: string;
} | null>(null);

export type TooltipProviderProps = {
  delayDuration?: number;
  skipDelayDuration?: number;
  children: React.ReactNode;
};

function TooltipProvider({
  delayDuration = 150,
  skipDelayDuration = 300,
  children,
}: TooltipProviderProps) {
  const group = React.useRef<Group>({});
  const context = React.useMemo(() => ({
    delay: delayDuration,
    skip: Math.max(0, skipDelayDuration),
    group,
  }), [delayDuration, skipDelayDuration]);
  return <TooltipGroup.Provider value={context}>{children}</TooltipGroup.Provider>;
}

type TooltipProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delayDuration?: number;
  children: React.ReactNode;
};

function Tooltip({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  delayDuration,
  children,
}: TooltipProps) {
  const provider = React.useContext(TooltipGroup);
  const delay = delayDuration ?? provider?.delay ?? 150;
  const [local, setLocal] = React.useState(defaultOpen);
  const open = controlledOpen ?? local;
  const timer = React.useRef<number | undefined>(undefined);
  const id = React.useId();

  const setOpen = React.useCallback((next: boolean) => {
    if (controlledOpen === undefined) setLocal(next);
    onOpenChange?.(next);
  }, [controlledOpen, onOpenChange]);

  const hide = React.useCallback((immediate = false) => {
    window.clearTimeout(timer.current);
    if (!open) return;
    if (!immediate && provider?.skip) {
      timer.current = window.setTimeout(() => setOpen(false), Math.min(75, provider.skip));
    } else {
      setOpen(false);
    }
  }, [open, provider, setOpen]);

  const show = (immediate = false) => {
    window.clearTimeout(timer.current);
    if (open) return;
    const group = provider?.group.current;
    const recent = provider?.skip && (group?.active || (
      group?.previous && performance.now() - group.previous.at < provider.skip
    ));
    const reveal = () => {
      if (group?.active && group.active.id !== id) group.active.close();
      setOpen(true);
    };
    if (immediate || recent || delay <= 0) reveal();
    else timer.current = window.setTimeout(reveal, delay);
  };

  React.useLayoutEffect(() => {
    if (!provider || !open) return;
    const group = provider.group.current;
    group.active = { id, close: () => hide(true) };
    return () => {
      if (group.active?.id === id) group.active = undefined;
    };
  }, [provider, id, open, hide]);

  React.useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide(true);
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open, hide]);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <TooltipContext.Provider value={{ open, show, hide, id }}>
      <span data-slot="tooltip" className="relative inline-flex">
        {children}
      </span>
    </TooltipContext.Provider>
  );
}

function TooltipTrigger({
  asChild = false,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  "aria-describedby": describedBy,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const ctx = React.useContext(TooltipContext);
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      type={asChild ? undefined : "button"}
      aria-describedby={ctx?.open ? [describedBy, ctx.id].filter(Boolean).join(" ") : describedBy}
      data-slot="tooltip-trigger"
      onMouseEnter={(event: React.MouseEvent<HTMLButtonElement>) => {
        onMouseEnter?.(event);
        if (!event.defaultPrevented) ctx?.show();
      }}
      onMouseLeave={(event: React.MouseEvent<HTMLButtonElement>) => {
        onMouseLeave?.(event);
        if (!event.currentTarget.matches(":focus-visible")) ctx?.hide();
      }}
      onFocus={(event: React.FocusEvent<HTMLButtonElement>) => {
        onFocus?.(event);
        if (!event.defaultPrevented) ctx?.show(true);
      }}
      onBlur={(event: React.FocusEvent<HTMLButtonElement>) => {
        onBlur?.(event);
        ctx?.hide(true);
      }}
      {...props}
    />
  );
}

type TooltipContentProps = React.ComponentProps<"div"> & {
  side?: "top" | "bottom" | "left" | "right";
};

function TooltipBubble({
  className,
  side = "top",
  children,
  ref,
  id,
  ...props
}: TooltipContentProps & { id: string }) {
  const provider = React.useContext(TooltipGroup);
  const bubble = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => bubble.current!, []);

  React.useLayoutEffect(() => {
    const node = bubble.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !node.animate) return;
    const group = provider?.group.current;
    const previous = group?.previous;
    const bounds = node.getBoundingClientRect();
    const from = provider?.skip && previous && previous.id !== id && performance.now() - previous.at < provider.skip
      ? previous.bounds
      : null;
    const x = from ? from.left + from.width / 2 - bounds.left - bounds.width / 2 : 0;
    const y = from ? from.top + from.height / 2 - bounds.top - bounds.height / 2 : 0;
    const scale = from && bounds.width ? Math.max(0.75, Math.min(1.25, from.width / bounds.width)) : 1;
    const animation = node.animate([
      from
        ? { transform: `translate(${x}px, ${y}px) scaleX(${scale})` }
        : { opacity: 0, transform: "scale(0.96)" },
      { opacity: 1, transform: "translate(0, 0) scale(1)" },
    ], { duration: from ? 180 : 120, easing: "cubic-bezier(0.22,1,0.36,1)" });
    return () => {
      if (group) group.previous = { id, bounds: node.getBoundingClientRect(), at: performance.now() };
      animation.cancel();
    };
  }, [provider, id]);

  return (
    <div
      id={id}
      ref={bubble}
      role="tooltip"
      data-slot="tooltip-content"
      data-side={side}
      className={cn(
        "pointer-events-none absolute z-50 w-max max-w-xs rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background shadow-md",
        side === "top" && "bottom-full left-1/2 mb-2 -translate-x-1/2",
        side === "bottom" && "top-full left-1/2 mt-2 -translate-x-1/2",
        side === "left" && "top-1/2 right-full mr-2 -translate-y-1/2",
        side === "right" && "top-1/2 left-full ml-2 -translate-y-1/2",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function TooltipContent(props: TooltipContentProps) {
  const ctx = React.useContext(TooltipContext);
  return ctx?.open ? <TooltipBubble {...props} id={ctx.id} /> : null;
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
