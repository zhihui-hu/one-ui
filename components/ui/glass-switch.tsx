"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type GlassSwitchSize = "sm" | "md" | "lg";

export type GlassSwitchProps = Omit<React.ComponentProps<"button">, "onChange"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: GlassSwitchSize;
  onTintColor?: string;
  name?: string;
  value?: string;
};

type SizeSpec = {
  trackW: number;
  trackH: number;
  pad: number;
  restW: number;
  restH: number;
  lensW: number;
  lensH: number;
  travel: number;
};

const SIZES: Record<GlassSwitchSize, SizeSpec> = {
  sm: {
    trackW: 46,
    trackH: 24,
    pad: 2,
    restW: 26,
    restH: 20,
    lensW: 34,
    lensH: 28,
    travel: 16,
  },
  md: {
    trackW: 60,
    trackH: 30,
    pad: 2.5,
    restW: 34,
    restH: 25,
    lensW: 44,
    lensH: 34,
    travel: 21,
  },
  lg: {
    trackW: 72,
    trackH: 36,
    pad: 3,
    restW: 41,
    restH: 30,
    lensW: 53,
    lensH: 40,
    travel: 25,
  },
};

const THUMB_SPRING = { type: "spring", stiffness: 500, damping: 30, mass: 0.75 } as const;
const LENS_SPRING = { type: "spring", stiffness: 460, damping: 24, mass: 0.7 } as const;
const RUBBER_SPRING = { type: "spring", stiffness: 420, damping: 26, mass: 0.65 } as const;

type DragState = {
  pointerId: number;
  startX: number;
  startProgress: number;
  lastProgress: number;
  moved: boolean;
  rtl: boolean;
};

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function rubberBand(overshoot: number) {
  if (overshoot === 0) return 0;
  return Math.sign(overshoot) * (1 - Math.exp(-Math.abs(overshoot) * 2.2));
}

function GlassSwitch({
  className,
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  size = "md",
  onTintColor,
  name,
  value = "on",
  dir,
  style,
  onClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  ...props
}: GlassSwitchProps) {
  const reduced = useReducedMotion() ?? false;
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const dragRef = React.useRef<DragState | null>(null);
  const suppressClickRef = React.useRef(false);

  const [uncontrolled, setUncontrolled] = React.useState(defaultChecked);
  const [pressed, setPressed] = React.useState(false);
  const [dragProgress, setDragProgress] = React.useState<number | null>(null);
  const [overshoot, setOvershoot] = React.useState(0);
  const [rtl, setRtl] = React.useState(false);

  const isControlled = controlledChecked !== undefined;
  const checked = isControlled ? controlledChecked : uncontrolled;
  const state = checked ? "checked" : "unchecked";
  const spec = SIZES[size];

  React.useEffect(() => {
    const el = buttonRef.current;
    if (!el) return;
    setRtl(getComputedStyle(el).direction === "rtl");
  }, [dir]);

  const commit = React.useCallback(
    (next: boolean) => {
      if (disabled) return;
      if (!isControlled) setUncontrolled(next);
      if (next !== checked) onCheckedChange?.(next);
    },
    [disabled, isControlled, checked, onCheckedChange],
  );

  const progress = dragProgress ?? (checked ? 1 : 0);
  const isLens = pressed && !disabled;
  const thumbW = isLens ? spec.lensW : spec.restW;
  const thumbH = isLens ? spec.lensH : spec.restH;

  // center the thumb along the track so swelling expands evenly in both axes
  const ltrCenterX = spec.pad + spec.restW / 2 + progress * spec.travel;
  const centerX = rtl ? spec.trackW - ltrCenterX : ltrCenterX;
  const thumbLeft = centerX - thumbW / 2;

  const damped = reduced ? 0 : rubberBand(overshoot);
  const trackShiftX = damped * 4.5 * (rtl ? -1 : 1);
  const trackScaleX = 1 + Math.abs(damped) * 0.05;
  const trackScaleY = 1 - Math.abs(damped) * 0.05;

  const endInteraction = (pointerId: number, commitDrag: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== pointerId) return;
    if (commitDrag && drag.moved) {
      suppressClickRef.current = true;
      commit(drag.lastProgress >= 0.5);
    }
    dragRef.current = null;
    setPressed(false);
    setDragProgress(null);
    setOvershoot(0);
  };

  return (
    <>
      <motion.button
        ref={buttonRef}
        type="button"
        role="switch"
        aria-checked={checked}
        data-slot="glass-switch"
        data-state={state}
        data-size={size}
        data-pressed={isLens ? "" : undefined}
        disabled={disabled}
        dir={dir}
        animate={
          reduced
            ? { x: 0, scaleX: 1, scaleY: 1 }
            : { x: trackShiftX, scaleX: trackScaleX, scaleY: trackScaleY }
        }
        transition={reduced ? { duration: 0 } : overshoot !== 0 ? { duration: 0.04 } : RUBBER_SPRING}
        style={{
          width: spec.trackW,
          height: spec.trackH,
          ...style,
        }}
        onPointerDown={(e) => {
          onPointerDown?.(e);
          if (e.defaultPrevented || disabled || e.button !== 0) return;
          const isRtl = getComputedStyle(e.currentTarget).direction === "rtl";
          setRtl(isRtl);
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = {
            pointerId: e.pointerId,
            startX: e.clientX,
            startProgress: checked ? 1 : 0,
            lastProgress: checked ? 1 : 0,
            moved: false,
            rtl: isRtl,
          };
          setPressed(true);
        }}
        onPointerMove={(e) => {
          onPointerMove?.(e);
          const drag = dragRef.current;
          if (e.defaultPrevented || !drag || drag.pointerId !== e.pointerId) return;
          const dx = (e.clientX - drag.startX) * (drag.rtl ? -1 : 1);
          if (Math.abs(dx) > 3) drag.moved = true;
          if (!drag.moved) return;

          const raw = drag.startProgress + dx / spec.travel;
          const clamped = clamp01(raw);
          drag.lastProgress = clamped;
          setDragProgress(clamped);
          setOvershoot(raw < 0 ? raw : raw > 1 ? raw - 1 : 0);
        }}
        onPointerUp={(e) => {
          onPointerUp?.(e);
          endInteraction(e.pointerId, true);
        }}
        onPointerCancel={(e) => {
          onPointerCancel?.(e);
          endInteraction(e.pointerId, false);
        }}
        onLostPointerCapture={(e) => {
          onLostPointerCapture?.(e);
          endInteraction(e.pointerId, false);
        }}
        onClick={(e) => {
          onClick?.(e);
          if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
          }
          if (!e.defaultPrevented) commit(!checked);
        }}
        className={cn(
          "peer relative inline-flex shrink-0 cursor-pointer touch-pan-y items-center overflow-visible rounded-full select-none outline-none focus-visible:ring-[3px] focus-visible:ring-ring/45 disabled:cursor-not-allowed disabled:opacity-50",
          "bg-black/[0.12] shadow-[inset_0_1px_2.5px_rgba(0,0,0,0.12)] dark:bg-white/[0.16] dark:shadow-[inset_0_1px_2.5px_rgba(0,0,0,0.4)]",
          className,
        )}
        {...(props as React.ComponentProps<typeof motion.button>)}
      >
        {/* active track tint smoothly follows drag progress */}
        <motion.span
          aria-hidden="true"
          data-slot="glass-switch-track"
          animate={{ opacity: progress }}
          transition={reduced ? { duration: 0 } : dragProgress !== null ? { duration: 0.05 } : { duration: 0.2 }}
          style={onTintColor ? { backgroundColor: onTintColor } : undefined}
          className={cn(
            "pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)]",
            !onTintColor && "bg-[#34C759] dark:bg-[#30D158]",
          )}
        />

        {/* liquid glass thumb that swells into a translucent refractive lens when pressed */}
        <motion.span
          aria-hidden="true"
          data-slot="glass-switch-thumb"
          data-state={state}
          initial={false}
          animate={{
            x: thumbLeft,
            width: thumbW,
            height: thumbH,
          }}
          transition={
            reduced
              ? { duration: 0 }
              : {
                  x: dragProgress !== null ? { duration: 0.04 } : THUMB_SPRING,
                  width: LENS_SPRING,
                  height: LENS_SPRING,
                }
          }
          className={cn(
            "pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 rounded-full",
            isLens
              ? "bg-white/28 backdrop-blur-[6px] backdrop-saturate-150 shadow-[0_6px_18px_rgba(0,0,0,0.18),0_2px_6px_rgba(0,0,0,0.10),inset_0_1px_1.5px_rgba(255,255,255,0.88),inset_0_-1px_1.5px_rgba(255,255,255,0.35),inset_0_0_0_1px_rgba(255,255,255,0.52)] dark:bg-white/18 dark:shadow-[0_6px_20px_rgba(0,0,0,0.45),inset_0_1px_1.5px_rgba(255,255,255,0.72),inset_0_-1px_1.5px_rgba(255,255,255,0.22),inset_0_0_0_1px_rgba(255,255,255,0.38)]"
              : "bg-white shadow-[0_2px_5px_rgba(0,0,0,0.18),0_0.5px_1.5px_rgba(0,0,0,0.1),inset_0_1px_0.5px_rgba(255,255,255,0.9)]",
          )}
        >
          {/* specular top rim sheen visible during lens press */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-[1px] rounded-full bg-gradient-to-b from-white/55 via-white/10 to-transparent transition-opacity duration-150",
              isLens ? "opacity-100" : "opacity-0",
            )}
          />
        </motion.span>
      </motion.button>

      {name ? (
        <input
          type="checkbox"
          aria-hidden="true"
          tabIndex={-1}
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={() => {}}
          className="sr-only"
        />
      ) : null}
    </>
  );
}

export { GlassSwitch };
