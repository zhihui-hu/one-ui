"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { GlassCard } from "./glass-card";
import { GlassLayer, type GlassMaterial } from "./glass-layer";

type AnchorPoint = { x: number; y: number } | null;

type GlassMenuContextValue = {
  open: boolean;
  setOpen: (next: boolean) => void;
  anchorPoint: AnchorPoint;
  setAnchorPoint: (point: AnchorPoint) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  popupRef: RefObject<HTMLDivElement | null>;
  menuId: string;
  triggerId: string;
  isContext: boolean;
};

const GlassMenuContext = createContext<GlassMenuContextValue | null>(null);

function useGlassMenu() {
  const ctx = useContext(GlassMenuContext);
  if (!ctx) {
    throw new Error("GlassMenu components must be rendered inside GlassMenu or GlassContextMenu");
  }
  return ctx;
}

export type GlassMenuProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, "children">;

export function GlassMenu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...rest
}: GlassMenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [anchorPoint, setAnchorPoint] = useState<AnchorPoint>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const triggerId = useId();

  const open = controlledOpen ?? uncontrolledOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange],
  );

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, setOpen]);

  return (
    <GlassMenuContext.Provider
      value={{
        open,
        setOpen,
        anchorPoint,
        setAnchorPoint,
        triggerRef,
        popupRef,
        menuId,
        triggerId,
        isContext: false,
      }}
    >
      <div
        ref={rootRef}
        data-slot="glass-menu"
        data-state={open ? "open" : "closed"}
        className={cn("relative inline-block", className)}
        {...rest}
      >
        {children}
      </div>
    </GlassMenuContext.Provider>
  );
}

export type GlassContextMenuProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, "children">;

export function GlassContextMenu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  onContextMenu,
  children,
  ...rest
}: GlassContextMenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [anchorPoint, setAnchorPoint] = useState<AnchorPoint>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const triggerId = useId();

  const open = controlledOpen ?? uncontrolledOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange],
  );

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popupRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, setOpen]);

  const handleContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    onContextMenu?.(event);
    if (event.defaultPrevented) return;
    event.preventDefault();
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    // clamp origin inside the container so the popup stays visible near edges
    const x = Math.min(Math.max(8, event.clientX - rect.left), Math.max(8, rect.width - 220));
    const y = Math.min(Math.max(8, event.clientY - rect.top), Math.max(8, rect.height - 160));
    setAnchorPoint({ x, y });
    setOpen(true);
  };

  return (
    <GlassMenuContext.Provider
      value={{
        open,
        setOpen,
        anchorPoint,
        setAnchorPoint,
        triggerRef,
        popupRef,
        menuId,
        triggerId,
        isContext: true,
      }}
    >
      <div
        ref={rootRef}
        data-slot="glass-context-menu"
        data-state={open ? "open" : "closed"}
        onContextMenu={handleContextMenu}
        className={cn("relative", className)}
        {...rest}
      >
        {children}
      </div>
    </GlassMenuContext.Provider>
  );
}

export type GlassMenuTriggerProps = {
  material?: GlassMaterial;
  tint?: number;
  blur?: number;
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;

const triggerFallback: Record<GlassMaterial, string> = {
  clear:
    "border border-black/10 bg-white/65 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/12 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: "",
};

export function GlassMenuTrigger({
  material = "clear",
  tint = 0.6,
  blur = 4,
  className,
  onClick,
  onKeyDown,
  children,
  type = "button",
  ...rest
}: GlassMenuTriggerProps) {
  const { open, setOpen, triggerRef, menuId, triggerId } = useGlassMenu();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    setOpen(!open);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true);
    }
  };

  return (
    <button
      ref={triggerRef}
      id={triggerId}
      type={type}
      data-slot="glass-menu-trigger"
      data-glass-host=""
      data-state={open ? "open" : "closed"}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? menuId : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-medium outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45",
        triggerFallback[material],
        className,
      )}
      {...rest}
    >
      <GlassLayer material={material} tint={tint} blur={blur} />
      {children}
    </button>
  );
}

export type GlassMenuPopupProps = {
  align?: "start" | "center" | "end";
  side?: "bottom" | "top";
  sideOffset?: number;
  material?: GlassMaterial;
  tint?: number;
  blur?: number;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, "children">;

export function GlassMenuPopup({
  align = "start",
  side = "bottom",
  sideOffset = 8,
  material = "clear",
  tint = 0.72,
  blur = 8,
  className,
  onKeyDown,
  style,
  children,
  ...rest
}: GlassMenuPopupProps) {
  const { open, setOpen, anchorPoint, popupRef, triggerRef, menuId, triggerId, isContext } =
    useGlassMenu();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      const first = popupRef.current?.querySelector<HTMLButtonElement>(
        '[role="menuitem"]:not([disabled]), [role="menuitemcheckbox"]:not([disabled])',
      );
      first?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, popupRef]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]:not([disabled]), [role="menuitemcheckbox"]:not([disabled])',
      ),
    );
    if (items.length === 0) return;

    const current = items.findIndex((item) => item === document.activeElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(current + 1) % items.length].focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(current - 1 + items.length) % items.length].focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0].focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1].focus();
    } else if (event.key === "Tab") {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const alignClass =
    align === "end"
      ? "right-0"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-0";

  const originClass =
    isContext
      ? "origin-top-left"
      : side === "top"
        ? align === "end"
          ? "origin-bottom-right"
          : align === "center"
            ? "origin-bottom"
            : "origin-bottom-left"
        : align === "end"
          ? "origin-top-right"
          : align === "center"
            ? "origin-top"
            : "origin-top-left";

  const positionStyle = isContext
    ? { left: anchorPoint?.x ?? 0, top: anchorPoint?.y ?? 0 }
    : side === "top"
      ? { bottom: `calc(100% + ${sideOffset}px)` }
      : { top: `calc(100% + ${sideOffset}px)` };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={popupRef}
          id={menuId}
          role="menu"
          aria-labelledby={isContext ? undefined : triggerId}
          data-slot="glass-menu-popup"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: side === "top" ? 6 : -6 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: side === "top" ? 4 : -4 }}
          transition={
            reduced
              ? { duration: 0.12 }
              : { type: "spring", stiffness: 520, damping: 32, mass: 0.7 }
          }
          onKeyDown={handleKeyDown}
          style={{ ...positionStyle, ...style }}
          className={cn(
            "absolute z-50",
            !isContext && alignClass,
            originClass,
          )}
        >
          <GlassCard
            material={material}
            tint={tint}
            blur={blur}
            className={cn(
              "min-w-52 rounded-[22px] p-1.5 ring-1 ring-black/8 dark:ring-white/14",
              className,
            )}
            {...rest}
          >
            {children}
          </GlassCard>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export type GlassMenuItemProps = {
  icon?: ReactNode;
  detail?: ReactNode;
  checked?: boolean;
  destructive?: boolean;
  closeOnSelect?: boolean;
  onSelect?: () => void;
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onSelect">;

export function GlassMenuItem({
  icon,
  detail,
  checked,
  destructive = false,
  closeOnSelect = true,
  onSelect,
  onClick,
  disabled = false,
  className,
  children,
  type = "button",
  ...rest
}: GlassMenuItemProps) {
  const { setOpen, triggerRef, isContext } = useGlassMenu();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    onSelect?.();
    if (closeOnSelect) {
      setOpen(false);
      if (!isContext) triggerRef.current?.focus();
    }
  };

  return (
    <button
      type={type}
      role={checked !== undefined ? "menuitemcheckbox" : "menuitem"}
      aria-checked={checked}
      data-slot="glass-menu-item"
      data-destructive={destructive ? "" : undefined}
      disabled={disabled}
      onClick={handleClick}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] px-3 py-2 text-left text-sm transition-colors outline-none select-none disabled:cursor-not-allowed disabled:opacity-40",
        destructive
          ? "text-red-600 hover:bg-red-500/12 focus-visible:bg-red-500/12 dark:text-red-400"
          : "text-neutral-900 hover:bg-black/7 focus-visible:bg-black/7 dark:text-white dark:hover:bg-white/12 dark:focus-visible:bg-white/12",
        className,
      )}
      {...rest}
    >
      {icon && (
        <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center opacity-80 [&_svg]:size-4">
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium leading-tight">{children}</span>
        {detail != null && (
          <span
            className={cn(
              "mt-0.5 truncate text-xs leading-tight",
              destructive
                ? "text-red-600/75 dark:text-red-400/75"
                : "text-neutral-500 dark:text-neutral-400",
            )}
          >
            {detail}
          </span>
        )}
      </span>
      {checked !== undefined && (
        <span
          aria-hidden="true"
          className={cn(
            "flex size-4 shrink-0 items-center justify-center transition-opacity",
            checked ? "opacity-100" : "opacity-0",
          )}
        >
          <Check className="size-3.5 stroke-[2.5]" />
        </span>
      )}
    </button>
  );
}

export type GlassMenuSeparatorProps = HTMLAttributes<HTMLDivElement>;

export function GlassMenuSeparator({ className, ...rest }: GlassMenuSeparatorProps) {
  return (
    <div
      role="separator"
      data-slot="glass-menu-separator"
      className={cn("my-1.5 h-px bg-black/10 dark:bg-white/15", className)}
      {...rest}
    />
  );
}

export type GlassMenuHeadingProps = HTMLAttributes<HTMLDivElement>;

export function GlassMenuHeading({ className, ...rest }: GlassMenuHeadingProps) {
  return (
    <div
      data-slot="glass-menu-heading"
      className={cn(
        "px-3 py-1.5 text-[11px] font-semibold tracking-wide text-neutral-500 uppercase select-none dark:text-neutral-400",
        className,
      )}
      {...rest}
    />
  );
}
