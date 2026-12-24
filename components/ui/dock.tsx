"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";

type DockContextValue = {
  mouseX: MotionValue<number>;
  magnification: number;
  distance: number;
  baseSize: number;
  reduced: boolean;
};

const DockContext = React.createContext<DockContextValue | null>(null);

function useDockContext() {
  const ctx = React.useContext(DockContext);
  if (!ctx) throw new Error("DockItem must be used inside Dock");
  return ctx;
}

export type DockProps = React.ComponentProps<"div"> & {
  magnification?: number;
  distance?: number;
  baseSize?: number;
};

export function Dock({
  magnification = 64,
  distance = 140,
  baseSize = 44,
  className,
  children,
  onMouseMove,
  onMouseLeave,
  ...props
}: DockProps) {
  const reduced = Boolean(useReducedMotion());
  const mouseX = useMotionValue(Infinity);

  const contextValue = React.useMemo(
    () => ({ mouseX, magnification, distance, baseSize, reduced }),
    [mouseX, magnification, distance, baseSize, reduced],
  );

  return (
    <DockContext.Provider value={contextValue}>
      <div
        {...props}
        role={props.role ?? "toolbar"}
        data-slot="dock"
        onMouseMove={(event) => {
          onMouseMove?.(event);
          if (!reduced) mouseX.set(event.clientX);
        }}
        onMouseLeave={(event) => {
          onMouseLeave?.(event);
          mouseX.set(Infinity);
        }}
        className={cn(
          "inline-flex items-end gap-2 rounded-2xl border border-border/80 bg-background/80 px-2.5 py-2 shadow-lg backdrop-blur-xl",
          className,
        )}
      >
        {children}
      </div>
    </DockContext.Provider>
  );
}

export type DockItemProps = Omit<React.ComponentProps<"button">, "children"> & {
  label: string;
  active?: boolean;
  badge?: number | string;
  children?: React.ReactNode;
};

export function DockItem({
  label,
  active = false,
  badge,
  className,
  children,
  onFocus,
  onBlur,
  onMouseEnter,
  onMouseLeave,
  ...props
}: DockItemProps) {
  const { mouseX, magnification, distance, baseSize, reduced } = useDockContext();
  const itemRef = React.useRef<HTMLDivElement>(null);
  const [showTip, setShowTip] = React.useState(false);

  const distanceFromMouse = useTransform(mouseX, (val) => {
    if (reduced || !Number.isFinite(val)) return Infinity;
    const rect = itemRef.current?.getBoundingClientRect();
    if (!rect) return Infinity;
    return val - (rect.left + rect.width / 2);
  });

  const targetSize = useTransform(
    distanceFromMouse,
    [-distance, 0, distance],
    [baseSize, magnification, baseSize],
  );

  const size = useSpring(targetSize, {
    mass: 0.12,
    stiffness: 220,
    damping: 16,
  });

  return (
    <motion.div
      ref={itemRef}
      data-slot="dock-item"
      style={reduced ? { width: baseSize, height: baseSize } : { width: size, height: size }}
      className="relative flex shrink-0 items-center justify-center"
    >
      <AnimatePresence>
        {showTip && (
          <motion.span
            role="tooltip"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.95 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.96 }}
            transition={reduced ? { duration: 0 } : { duration: 0.14 }}
            className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 rounded-lg border border-border bg-popover px-2 py-1 text-xs font-medium whitespace-nowrap text-popover-foreground shadow-md"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>

      <button
        type="button"
        aria-label={label}
        aria-pressed={active || undefined}
        onMouseEnter={(event) => {
          onMouseEnter?.(event);
          setShowTip(true);
        }}
        onMouseLeave={(event) => {
          onMouseLeave?.(event);
          setShowTip(false);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          setShowTip(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setShowTip(false);
        }}
        className={cn(
          "relative flex size-full cursor-pointer items-center justify-center rounded-xl border border-border/70 bg-muted/80 text-foreground shadow-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-95 [&_svg]:size-[46%] [&_svg]:shrink-0",
          className,
        )}
        {...props}
      >
        {children}
        {badge !== undefined && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] leading-4 font-semibold text-destructive-foreground shadow-xs"
          >
            {badge}
          </span>
        )}
      </button>

      {active && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground/70"
        />
      )}
    </motion.div>
  );
}

export type DockSeparatorProps = React.ComponentProps<"div">;

export function DockSeparator({ className, ...props }: DockSeparatorProps) {
  return (
    <div
      {...props}
      role="separator"
      aria-orientation="vertical"
      data-slot="dock-separator"
      className={cn("mx-0.5 my-auto h-7 w-px shrink-0 bg-border", className)}
    />
  );
}
