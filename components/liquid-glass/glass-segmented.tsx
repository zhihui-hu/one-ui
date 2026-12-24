"use client";

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import { GlassLayer, type GlassMaterial, type GlassOptics } from "./glass-layer";

type SegmentedSize = "sm" | "md" | "lg";

type GlassSegmentedContextValue = {
  value: string | undefined;
  onSelect: (value: string) => void;
  layoutId: string;
  size: SegmentedSize;
  disabled: boolean;
};

const GlassSegmentedContext = createContext<GlassSegmentedContextValue | null>(null);

function useGlassSegmented() {
  const ctx = useContext(GlassSegmentedContext);
  if (!ctx) {
    throw new Error("GlassSegmentedItem must be rendered inside GlassSegmented");
  }
  return ctx;
}

const SEGMENTED_OPTICS: GlassOptics = {
  bendMode: "radial",
  borderColor: "#000000",
  borderAlpha: 0,
  borderWidth: 0.95,
  outlineColor: "#000000",
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.45,
  refraction: 0.9,
  bendDepth: 0.65,
  bendCurve: 10,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
};

const DARK = {
  tintColor: "#262626",
  tint: 0.56,
  borderColor: "#ffffff",
  borderAlpha: 0.3,
  outlineColor: "#000000",
  outlineAlpha: 0.15,
};

const fallback: Record<GlassMaterial, string> = {
  clear:
    "border border-black/8 bg-white/(--glass-seg-tint) text-neutral-900 backdrop-blur-(--glass-seg-blur) backdrop-saturate-150 dark:border-white/16 dark:bg-[#262626]/(--glass-seg-tint-dark) dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: "",
};

const itemSizes: Record<SegmentedSize, string> = {
  sm: "h-7 gap-1.5 px-3 text-xs [&_svg]:size-3.5",
  md: "h-8 gap-1.5 px-3.5 text-[13px] [&_svg]:size-4",
  lg: "h-10 gap-2 px-4 text-sm [&_svg]:size-4",
};

export type GlassSegmentedProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: SegmentedSize;
  material?: GlassMaterial;
  tint?: number;
  blur?: number;
  live?: boolean;
  disabled?: boolean;
  optics?: GlassOptics;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, "children">;

export function GlassSegmented({
  value: controlledValue,
  defaultValue,
  onValueChange,
  size = "md",
  material = "clear",
  tint = 0.55,
  blur = 5,
  live = false,
  disabled = false,
  optics,
  className,
  style,
  onKeyDown,
  children,
  ...rest
}: GlassSegmentedProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const layoutId = useId();

  const value = controlledValue ?? uncontrolledValue;

  const onSelect = useCallback(
    (next: string) => {
      if (disabled) return;
      if (controlledValue === undefined) {
        setUncontrolledValue(next);
      }
      onValueChange?.(next);
    },
    [controlledValue, disabled, onValueChange],
  );

  const look = {
    "--glass-seg-tint": `${Math.min(1, Math.max(0, tint)) * 100}%`,
    "--glass-seg-tint-dark": `${Math.min(1, Math.max(0, tint)) * 100}%`,
    "--glass-seg-blur": `${Math.max(0, blur)}px`,
  } as CSSProperties;

  const glass = useMemo<GlassOptics>(
    () => ({
      ...SEGMENTED_OPTICS,
      ...optics,
      dark: {
        tintColor: DARK.tintColor,
        tint: tint ?? DARK.tint,
        borderColor: optics?.borderColor ?? DARK.borderColor,
        borderAlpha: optics?.borderAlpha ?? DARK.borderAlpha,
        outlineColor: optics?.outlineColor ?? DARK.outlineColor,
        outlineAlpha: optics?.outlineAlpha ?? DARK.outlineAlpha,
        ...optics?.dark,
      },
    }),
    [optics, tint],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;

    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="radio"]:not([disabled])'),
    );
    const current = buttons.findIndex((button) => button === document.activeElement);
    if (current < 0 || buttons.length === 0) return;

    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = current + (rtl ? -1 : 1);
        break;
      case "ArrowLeft":
        next = current + (rtl ? 1 : -1);
        break;
      case "ArrowDown":
        next = current + 1;
        break;
      case "ArrowUp":
        next = current - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = buttons.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const target = buttons[(next + buttons.length) % buttons.length];
    target.focus();
    target.click();
  };

  return (
    <GlassSegmentedContext.Provider value={{ value, onSelect, layoutId, size, disabled }}>
      <div
        role="radiogroup"
        data-slot="glass-segmented"
        data-glass-host=""
        data-disabled={disabled ? "" : undefined}
        onKeyDown={handleKeyDown}
        style={{ ...look, ...style }}
        className={cn(
          "inline-flex max-w-full items-center gap-0.5 rounded-full p-1 shadow-[0_8px_24px_rgba(0,0,0,0.08)]",
          fallback[material],
          disabled && "opacity-50",
          className,
        )}
        {...rest}
      >
        <GlassLayer material={material} tint={tint} blur={blur} live={live} swell={false} optics={glass} />
        {children}
      </div>
    </GlassSegmentedContext.Provider>
  );
}

export type GlassSegmentedItemProps = {
  value: string;
  icon?: ReactNode;
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "value">;

export function GlassSegmentedItem({
  value,
  icon,
  disabled: itemDisabled = false,
  className,
  onClick,
  children,
  type = "button",
  ...rest
}: GlassSegmentedItemProps) {
  const { value: selectedValue, onSelect, layoutId, size, disabled: groupDisabled } =
    useGlassSegmented();
  const reduced = useReducedMotion();

  const selected = selectedValue === value;
  const disabled = groupDisabled || itemDisabled;

  return (
    <button
      type={type}
      role="radio"
      aria-checked={selected}
      data-slot="glass-segmented-item"
      data-state={selected ? "checked" : "unchecked"}
      disabled={disabled}
      tabIndex={selected || selectedValue === undefined ? 0 : -1}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || disabled) return;
        onSelect(value);
      }}
      className={cn(
        "relative inline-flex min-w-0 cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:cursor-not-allowed disabled:opacity-45 [&_svg]:shrink-0",
        itemSizes[size],
        selected
          ? "text-neutral-950 dark:text-white"
          : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white",
        className,
      )}
      {...rest}
    >
      {selected && (
        <motion.span
          layoutId={layoutId}
          aria-hidden="true"
          transition={
            reduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 480, damping: 34, mass: 0.7 }
          }
          className="pointer-events-none absolute inset-0 rounded-full bg-white/88 shadow-[0_2px_10px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-black/6 backdrop-blur-md dark:bg-white/22 dark:shadow-[0_2px_10px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.35)] dark:ring-white/15"
        />
      )}
      {icon && (
        <span aria-hidden="true" className="relative z-10 flex shrink-0">
          {icon}
        </span>
      )}
      {children != null && <span className="relative z-10 min-w-0 truncate">{children}</span>}
    </button>
  );
}
