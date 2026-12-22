"use client";

import { useId, useState, type ComponentProps } from "react";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/lib/sounds";

const SIZES = {
  sm: { trackW: 52, trackH: 28, thumb: 20, trail: 15, blur: 4.5 },
  md: { trackW: 68, trackH: 36, thumb: 26, trail: 20, blur: 6 },
  lg: { trackW: 88, trackH: 46, thumb: 36, trail: 28, blur: 7.5 },
} as const;

export type LiquidToggleSize = keyof typeof SIZES;

const INSTANT: Transition = { duration: 0 };

export type LiquidToggleProps = Omit<
  ComponentProps<"button">,
  "onChange" | "children" | "type"
> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: LiquidToggleSize;
  stretch?: number;
  sound?: boolean;
};

export function LiquidToggle({
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  size = "md",
  stretch = 45,
  sound = false,
  disabled = false,
  className,
  onClick,
  ...props
}: LiquidToggleProps) {
  const reduced = useReducedMotion() ?? false;
  const rawId = useId();
  const filterId = `liquid-toggle-goo-${rawId.replace(/:/g, "")}`;

  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isOn = controlledChecked ?? internalChecked;

  const metrics = SIZES[size];
  const pad = (metrics.trackH - metrics.thumb) / 2;
  const shutX = pad;
  const openX = metrics.trackW - metrics.thumb - pad;
  const trailOffset = (metrics.thumb - metrics.trail) / 2;

  // clamp stretch into a trailing stiffness ratio so the two circles stay overlapped
  const clampedStretch = Math.min(100, Math.max(0, stretch));
  const leadSpring: Transition = reduced
    ? INSTANT
    : { type: "spring", stiffness: 420, damping: 28, mass: 0.9 };
  const trailSpring: Transition = reduced
    ? INSTANT
    : {
        type: "spring",
        stiffness: Math.round(280 - clampedStretch * 1.3),
        damping: Math.round(26 - clampedStretch * 0.05),
        mass: 1.05,
      };

  const toggle = () => {
    if (disabled) return;
    const next = !isOn;
    if (controlledChecked === undefined) setInternalChecked(next);
    onCheckedChange?.(next);
    if (sound) {
      playSound(next ? "plop" : "tick", {
        volume: 0.75,
        pitch: next ? 1.04 : 0.96,
      });
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      disabled={disabled}
      data-slot="liquid-toggle"
      data-state={isOn ? "checked" : "unchecked"}
      onClick={(event) => {
        toggle();
        onClick?.(event);
      }}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-black/[0.06] transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/30 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/[0.08] dark:focus-visible:ring-white/30",
        isOn
          ? "bg-neutral-900 dark:bg-white"
          : "bg-[#E9E9EF] dark:bg-[#2A2A2E]",
        className,
      )}
      style={{
        width: metrics.trackW,
        height: metrics.trackH,
      }}
      {...props}
    >
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="pointer-events-none absolute"
      >
        <defs>
          <filter
            id={filterId}
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={metrics.blur}
              result="blur"
            />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
            />
          </filter>
        </defs>
      </svg>

      {/* opaque blobs inside the goo filter merge into a stretched droplet mid-flight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
        style={reduced ? undefined : { filter: `url(#${filterId})` }}
      >
        <motion.span
          className={cn(
            "absolute top-1/2 left-0 block rounded-full",
            isOn ? "bg-white dark:bg-neutral-900" : "bg-white dark:bg-neutral-100",
          )}
          style={{
            width: metrics.thumb,
            height: metrics.thumb,
            y: "-50%",
          }}
          initial={false}
          animate={{ x: isOn ? openX : shutX }}
          transition={leadSpring}
        />

        {!reduced && (
          <motion.span
            className={cn(
              "absolute top-1/2 left-0 block rounded-full",
              isOn
                ? "bg-white dark:bg-neutral-900"
                : "bg-white dark:bg-neutral-100",
            )}
            style={{
              width: metrics.trail,
              height: metrics.trail,
              y: "-50%",
            }}
            initial={false}
            animate={{
              x: (isOn ? openX : shutX) + trailOffset,
            }}
            transition={trailSpring}
          />
        )}
      </span>
    </button>
  );
}

export default LiquidToggle;
