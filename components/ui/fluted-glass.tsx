"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type FlutedGlassProps = React.ComponentProps<"div"> & {
  flutes?: number;
  orientation?: "vertical" | "horizontal";
  blur?: number;
  tint?: string;
  animate?: boolean;
};

export function FlutedGlass({
  flutes = 18,
  orientation = "vertical",
  blur = 10,
  tint = "rgba(255, 255, 255, 0.14)",
  animate = false,
  className,
  style,
  children,
  ...props
}: FlutedGlassProps) {
  const reducedMotion = useReducedMotion();
  const safeFlutes = Math.min(64, Math.max(4, Math.round(flutes)));
  const safeBlur = Math.max(0, blur);
  const isVertical = orientation === "vertical";
  const shouldAnimate = animate && !reducedMotion;

  const fluteGradient = isVertical
    ? "linear-gradient(90deg, rgba(0,0,0,0.16) 0%, rgba(255,255,255,0.44) 16%, rgba(255,255,255,0.1) 44%, rgba(0,0,0,0.08) 76%, rgba(255,255,255,0.28) 92%, rgba(0,0,0,0.18) 100%)"
    : "linear-gradient(180deg, rgba(0,0,0,0.16) 0%, rgba(255,255,255,0.44) 16%, rgba(255,255,255,0.1) 44%, rgba(0,0,0,0.08) 76%, rgba(255,255,255,0.28) 92%, rgba(0,0,0,0.18) 100%)";

  const fluteSize = isVertical
    ? `${100 / safeFlutes}% 100%`
    : `100% ${100 / safeFlutes}%`;

  const ridgeGradient = isVertical
    ? "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 14%, transparent 28%, transparent 100%)"
    : "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.5) 14%, transparent 28%, transparent 100%)";

  return (
    <div
      data-slot="fluted-glass"
      data-orientation={orientation}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_12px_36px_-12px_rgba(0,0,0,0.28)] dark:border-white/15 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_16px_40px_-12px_rgba(0,0,0,0.65)]",
        className,
      )}
      style={style}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor: tint,
          backdropFilter: `blur(${safeBlur}px) saturate(165%)`,
          WebkitBackdropFilter: `blur(${safeBlur}px) saturate(165%)`,
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-80 mix-blend-overlay dark:opacity-65"
        style={{
          backgroundImage: fluteGradient,
          backgroundSize: fluteSize,
          backgroundRepeat: "repeat",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-55 dark:opacity-35"
        style={{
          backgroundImage: ridgeGradient,
          backgroundSize: fluteSize,
          backgroundRepeat: "repeat",
        }}
      />

      {shouldAnimate ? (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: isVertical
              ? "linear-gradient(110deg, transparent 20%, rgba(255,255,255,0.34) 48%, rgba(255,255,255,0.06) 62%, transparent 80%)"
              : "linear-gradient(200deg, transparent 20%, rgba(255,255,255,0.34) 48%, rgba(255,255,255,0.06) 62%, transparent 80%)",
            backgroundSize: "200% 200%",
          }}
          animate={
            isVertical
              ? { backgroundPosition: ["140% 0%", "-40% 0%"] }
              : { backgroundPosition: ["0% 140%", "0% -40%"] }
          }
          transition={{
            duration: 5.5,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ) : null}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(145deg,rgba(255,255,255,0.28)_0%,transparent_48%,rgba(255,255,255,0.12)_100%)] dark:bg-[linear-gradient(145deg,rgba(255,255,255,0.12)_0%,transparent_48%,rgba(255,255,255,0.06)_100%)]"
      />

      <div className="relative z-10">{children}</div>
    </div>
  );
}
