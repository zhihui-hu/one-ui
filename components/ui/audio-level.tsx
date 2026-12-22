"use client";

import type { ComponentProps } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type AudioLevelProps = Omit<ComponentProps<"span">, "children"> & {
  level?: number;
  bars?: number;
  pulse?: boolean;
};

export function AudioLevel({
  level = 0,
  bars = 5,
  pulse = false,
  className,
  style,
  ...props
}: AudioLevelProps) {
  const reduced = useReducedMotion();
  const count = Number.isFinite(bars) ? Math.min(48, Math.max(1, Math.round(bars))) : 5;
  const value = Number.isFinite(level) ? Math.min(1, Math.max(0, level)) : 0;
  const moving = pulse && !reduced && value > 0;
  const labelled = props["aria-label"] || props["aria-labelledby"];

  return (
    <span
      data-slot="audio-level"
      role={labelled ? "meter" : undefined}
      aria-hidden={labelled ? undefined : true}
      aria-valuemin={labelled ? 0 : undefined}
      aria-valuemax={labelled ? 100 : undefined}
      aria-valuenow={labelled ? Math.round(value * 100) : undefined}
      className={cn("inline-flex h-5 w-6 items-center", className)}
      style={{ gap: `${36 / count}%`, ...style }}
      {...props}
    >
      {Array.from({ length: count }, (_, i) => {
        const peak = 0.12 + value * (0.44 + 0.44 * Math.sin(((i + 0.5) * Math.PI) / count));
        return (
          <motion.span
            key={i}
            className="h-full min-w-0 flex-1 rounded-full bg-current"
            initial={false}
            animate={{ scaleY: moving ? [peak, peak * 0.4, peak * 0.85, peak * 0.5, peak] : peak }}
            transition={moving
              ? { repeat: Infinity, duration: 0.95, delay: i * 0.085, ease: "easeInOut" }
              : { duration: reduced ? 0 : 0.08 }}
          />
        );
      })}
    </span>
  );
}

export default AudioLevel;
