"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

import { cn } from "@/lib/utils";
import { GlassLayer, type GlassMaterial, type GlassOptics } from "./glass-layer";

type ToolbarSize = "sm" | "md" | "lg";
type ToolbarOrientation = "horizontal" | "vertical";

type GlassToolbarContextValue = {
  size: ToolbarSize;
  orientation: ToolbarOrientation;
};

const GlassToolbarContext = createContext<GlassToolbarContextValue>({
  size: "md",
  orientation: "horizontal",
});

const TOOLBAR_OPTICS: GlassOptics = {
  bendMode: "radial",
  borderColor: "#000000",
  borderAlpha: 0,
  borderWidth: 0.95,
  outlineColor: "#000000",
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
};

const SHADOW = "0 12px 30px rgba(0, 0, 0, 0.1), 0 4px 12px rgba(0, 0, 0, 0.06)";
const DARK = {
  tintColor: "#282828",
  tint: 0.6,
  borderColor: "#ffffff",
  borderAlpha: 0.35,
  outlineColor: "#000000",
  outlineAlpha: 0.16,
};

const fallback: Record<GlassMaterial, string> = {
  clear:
    "border border-black/8 bg-white/(--glass-toolbar-tint) text-neutral-900 backdrop-blur-(--glass-toolbar-blur) backdrop-saturate-150 dark:border-white/18 dark:bg-[#282828]/(--glass-toolbar-tint-dark) dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: "",
};

const containerPadding: Record<ToolbarSize, string> = {
  sm: "gap-0.5 p-1",
  md: "gap-1 p-1.5",
  lg: "gap-1.5 p-2",
};

const buttonSizes: Record<ToolbarSize, string> = {
  sm: "h-8 min-w-8 px-2.5 text-xs [&_svg]:size-3.5",
  md: "h-9 min-w-9 px-3 text-sm [&_svg]:size-4",
  lg: "h-11 min-w-11 px-3.5 text-sm [&_svg]:size-[18px]",
};

export type GlassToolbarProps = {
  orientation?: ToolbarOrientation;
  size?: ToolbarSize;
  material?: GlassMaterial;
  tint?: number;
  blur?: number;
  live?: boolean;
  optics?: GlassOptics;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, "children">;

export function GlassToolbar({
  orientation = "horizontal",
  size = "md",
  material = "clear",
  tint = 0.68,
  blur = 6,
  live = false,
  optics,
  className,
  style,
  children,
  ...rest
}: GlassToolbarProps) {
  const look = {
    "--glass-toolbar-tint": `${Math.min(1, Math.max(0, tint)) * 100}%`,
    "--glass-toolbar-tint-dark": `${Math.min(1, Math.max(0, tint)) * 100}%`,
    "--glass-toolbar-blur": `${Math.max(0, blur)}px`,
  } as CSSProperties;

  const glass = useMemo<GlassOptics>(
    () => ({
      ...TOOLBAR_OPTICS,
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

  return (
    <GlassToolbarContext.Provider value={{ size, orientation }}>
      <div
        role="toolbar"
        aria-orientation={orientation}
        data-slot="glass-toolbar"
        data-glass-host=""
        style={{ ...look, ...style }}
        className={cn(
          "inline-flex items-center",
          orientation === "vertical" ? "flex-col rounded-[28px]" : "flex-row rounded-full",
          containerPadding[size],
          fallback[material],
          className,
        )}
        {...rest}
      >
        <GlassLayer material={material} tint={tint} blur={blur} live={live} swell={false} optics={glass} />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ zIndex: -2, boxShadow: SHADOW }}
        />
        {children}
      </div>
    </GlassToolbarContext.Provider>
  );
}

export type GlassToolbarButtonProps = {
  active?: boolean;
  badge?: ReactNode | number | boolean;
  tooltip?: string;
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;

export function GlassToolbarButton({
  active = false,
  badge,
  tooltip,
  disabled = false,
  className,
  children,
  type = "button",
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...rest
}: GlassToolbarButtonProps) {
  const { size, orientation } = useContext(GlassToolbarContext);
  const [showTooltip, setShowTooltip] = useState(false);
  const reduced = useReducedMotion();

  const motionProps: HTMLMotionProps<"button"> = {
    whileHover: disabled || reduced ? undefined : { scale: 1.04 },
    whileTap: disabled || reduced ? undefined : { scale: 0.92 },
    transition: { type: "spring", stiffness: 520, damping: 28, mass: 0.6 },
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <motion.button
        type={type}
        data-slot="glass-toolbar-button"
        data-state={active ? "active" : "inactive"}
        aria-pressed={active}
        aria-label={rest["aria-label"] ?? tooltip}
        disabled={disabled}
        onMouseEnter={(event) => {
          onMouseEnter?.(event);
          if (tooltip) setShowTooltip(true);
        }}
        onMouseLeave={(event) => {
          onMouseLeave?.(event);
          if (tooltip) setShowTooltip(false);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          if (tooltip) setShowTooltip(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (tooltip) setShowTooltip(false);
        }}
        className={cn(
          "relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:shrink-0",
          buttonSizes[size],
          active
            ? "bg-black/10 text-neutral-950 shadow-[inset_0_0.5px_0_rgba(255,255,255,0.5)] dark:bg-white/18 dark:text-white"
            : "text-neutral-700 hover:bg-black/6 hover:text-neutral-950 dark:text-neutral-200 dark:hover:bg-white/10 dark:hover:text-white",
          className,
        )}
        {...motionProps}
        {...(rest as Omit<HTMLMotionProps<"button">, keyof typeof motionProps | "children">)}
      >
        {children}
        {badge !== undefined && badge !== false && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute flex items-center justify-center rounded-full bg-[#FF3B30] font-semibold text-white ring-2 ring-white/80 dark:ring-neutral-900/80",
              badge === true
                ? "top-1.5 right-1.5 size-2"
                : "-top-0.5 -right-0.5 h-4 min-w-4 px-1 text-[10px] leading-none",
            )}
          >
            {badge === true ? null : badge}
          </span>
        )}
      </motion.button>

      <AnimatePresence>
        {tooltip && showTooltip && !disabled && (
          <motion.span
            role="tooltip"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: orientation === "vertical" ? 0 : 4 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: orientation === "vertical" ? 0 : 2 }}
            transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 540, damping: 32 }}
            className={cn(
              "pointer-events-none absolute z-50 rounded-full bg-neutral-900/90 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-white shadow-md backdrop-blur-md dark:bg-white/92 dark:text-neutral-900",
              orientation === "vertical"
                ? "left-full ml-2.5"
                : "bottom-full mb-2.5 left-1/2 -translate-x-1/2",
            )}
          >
            {tooltip}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

export type GlassToolbarSeparatorProps = HTMLAttributes<HTMLDivElement>;

export function GlassToolbarSeparator({ className, ...rest }: GlassToolbarSeparatorProps) {
  const { orientation } = useContext(GlassToolbarContext);
  return (
    <div
      role="separator"
      aria-orientation={orientation === "vertical" ? "horizontal" : "vertical"}
      data-slot="glass-toolbar-separator"
      className={cn(
        "shrink-0 bg-black/12 dark:bg-white/18",
        orientation === "vertical" ? "my-1 h-px w-5" : "mx-1 h-5 w-px",
        className,
      )}
      {...rest}
    />
  );
}

export type GlassToolbarSpacerProps = HTMLAttributes<HTMLDivElement>;

export function GlassToolbarSpacer({ className, ...rest }: GlassToolbarSpacerProps) {
  const { orientation } = useContext(GlassToolbarContext);
  return (
    <div
      aria-hidden="true"
      data-slot="glass-toolbar-spacer"
      className={cn("flex-1", orientation === "vertical" ? "min-h-2" : "min-w-2", className)}
      {...rest}
    />
  );
}
