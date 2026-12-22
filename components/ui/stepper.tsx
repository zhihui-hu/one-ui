"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type StepperVariant = "default" | "glass";
type StepperSize = "sm" | "md" | "lg";

type StepperProps = Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue"
> & {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  autorepeat?: boolean;
  wraps?: boolean;
  variant?: StepperVariant;
  size?: StepperSize;
  disabled?: boolean;
  labels?: {
    decrement?: string;
    increment?: string;
  };
};

const AUTOREPEAT_DELAY = 420;
const AUTOREPEAT_START_INTERVAL = 180;
const AUTOREPEAT_MIN_INTERVAL = 65;
const AUTOREPEAT_DECAY = 0.86;

const FLEX_SPRING = {
  type: "spring",
  stiffness: 520,
  damping: 30,
  mass: 0.65,
} as const;

const SIZE_CLASSES: Record<
  StepperSize,
  { root: string; icon: string }
> = {
  sm: { root: "h-7 w-[74px]", icon: "size-3.5" },
  md: { root: "h-9 w-[94px]", icon: "size-4" },
  lg: { root: "h-11 w-[114px]", icon: "size-[18px]" },
};

function decimalPlaces(n: number) {
  const str = String(n);
  const dot = str.indexOf(".");
  return dot === -1 ? 0 : str.length - dot - 1;
}

function roundToPrecision(n: number, precision: number) {
  if (precision <= 0) return Math.round(n);
  const factor = 10 ** precision;
  return Math.round(n * factor) / factor;
}

function clampValue(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function Stepper({
  value: controlledValue,
  defaultValue = 0,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  autorepeat = true,
  wraps = false,
  variant = "default",
  size = "md",
  disabled = false,
  labels,
  className,
  ...props
}: StepperProps) {
  const reduced = useReducedMotion() ?? false;
  const [uncontrolled, setUncontrolled] = React.useState(() =>
    clampValue(defaultValue, min, max),
  );
  const [pressedSide, setPressedSide] = React.useState<
    "decrement" | "increment" | null
  >(null);

  const isControlled = controlledValue !== undefined;
  const currentValue = clampValue(
    isControlled ? controlledValue : uncontrolled,
    min,
    max,
  );

  const precision = Math.max(
    decimalPlaces(step),
    decimalPlaces(min),
    decimalPlaces(max),
  );

  const valueRef = React.useRef(currentValue);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerHandledRef = React.useRef(false);

  React.useEffect(() => {
    valueRef.current = currentValue;
  }, [currentValue]);

  const clearTimer = React.useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopAutorepeat = React.useCallback(() => {
    clearTimer();
    setPressedSide(null);
  }, [clearTimer]);

  React.useEffect(() => {
    if (disabled) clearTimer();
  }, [disabled, clearTimer]);

  React.useEffect(() => clearTimer, [clearTimer]);

  const applyStep = React.useCallback(
    (direction: -1 | 1): boolean => {
      const current = valueRef.current;
      const raw = roundToPrecision(current + direction * step, precision);
      let next: number;

      if (raw > max) {
        next = wraps ? min : max;
      } else if (raw < min) {
        next = wraps ? max : min;
      } else {
        next = raw;
      }

      if (next === current) return false;
      playSound(direction > 0 ? "stepUp" : "stepDown", { volume: 0.65 });
      valueRef.current = next;
      if (!isControlled) setUncontrolled(next);
      onValueChange?.(next);
      return true;
    },
    [isControlled, max, min, onValueChange, precision, step, wraps],
  );

  const startPress = React.useCallback(
    (side: "decrement" | "increment", event: React.PointerEvent<HTMLButtonElement>) => {
      if (disabled || event.button !== 0) return;
      const direction: -1 | 1 = side === "decrement" ? -1 : 1;
      if (!wraps && ((direction === -1 && currentValue <= min) || (direction === 1 && currentValue >= max))) {
        return;
      }

      pointerHandledRef.current = true;
      setPressedSide(side);
      event.currentTarget.setPointerCapture(event.pointerId);
      applyStep(direction);

      if (!autorepeat) return;

      // wait before repeating, then smoothly accelerate down to the minimum interval
      const scheduleRepeat = (interval: number) => {
        timerRef.current = setTimeout(() => {
          const changed = applyStep(direction);
          if (!changed) {
            stopAutorepeat();
            return;
          }
          const nextInterval = Math.max(
            AUTOREPEAT_MIN_INTERVAL,
            Math.round(interval * AUTOREPEAT_DECAY),
          );
          scheduleRepeat(nextInterval);
        }, interval);
      };

      timerRef.current = setTimeout(() => {
        const changed = applyStep(direction);
        if (!changed) {
          stopAutorepeat();
          return;
        }
        scheduleRepeat(AUTOREPEAT_START_INTERVAL);
      }, AUTOREPEAT_DELAY);
    },
    [applyStep, autorepeat, currentValue, disabled, max, min, stopAutorepeat, wraps],
  );

  const canDecrement = !disabled && (wraps || currentValue > min);
  const canIncrement = !disabled && (wraps || currentValue < max);
  const activeSide = disabled ? null : pressedSide;
  const { root: sizeRoot, icon: sizeIcon } = SIZE_CLASSES[size];

  const tiltY =
    activeSide === "decrement" ? -5 : activeSide === "increment" ? 5 : 0;
  const shiftX =
    activeSide === "decrement" ? -1 : activeSide === "increment" ? 1 : 0;
  const pressScale = activeSide
    ? variant === "glass"
      ? 0.975
      : 0.985
    : 1;

  return (
    <div
      role="group"
      aria-label={props["aria-label"] ?? "Stepper"}
      data-slot="stepper"
      data-variant={variant}
      data-size={size}
      data-disabled={disabled ? "" : undefined}
      className={cn("inline-flex shrink-0 select-none", className)}
      {...props}
    >
      <motion.div
        animate={
          reduced
            ? undefined
            : {
                scale: pressScale,
                x: shiftX,
                rotateY: tiltY,
              }
        }
        transition={reduced ? { duration: 0 } : FLEX_SPRING}
        style={reduced ? undefined : { transformPerspective: 420 }}
        className={cn(
          "relative inline-flex shrink-0 items-center overflow-hidden rounded-full",
          sizeRoot,
          variant === "default" &&
            "bg-[#eeeeef] text-foreground shadow-[inset_0_0.5px_0_rgba(255,255,255,0.7),0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#2c2c2e] dark:shadow-[inset_0_0.5px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.32)]",
          variant === "glass" &&
            "border border-white/60 bg-white/55 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_16px_rgba(0,0,0,0.08)] backdrop-blur-xl dark:border-white/[0.16] dark:bg-white/[0.1] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_16px_rgba(0,0,0,0.35)]",
          disabled && "opacity-45",
        )}
      >
        <button
          type="button"
          data-slot="stepper-decrement"
          data-pressed={activeSide === "decrement" ? "" : undefined}
          aria-label={labels?.decrement ?? "Decrement"}
          disabled={!canDecrement}
          onPointerDown={(event) => startPress("decrement", event)}
          onPointerUp={stopAutorepeat}
          onPointerCancel={stopAutorepeat}
          onLostPointerCapture={stopAutorepeat}
          onClick={() => {
            if (pointerHandledRef.current) {
              pointerHandledRef.current = false;
              return;
            }
            applyStep(-1);
          }}
          className={cn(
            "relative flex h-full flex-1 cursor-pointer items-center justify-center rounded-l-full outline-none motion-safe:transition-colors motion-safe:duration-150 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-35",
            activeSide === "decrement"
              ? "bg-black/[0.08] dark:bg-white/[0.14]"
              : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]",
          )}
        >
          <motion.span
            aria-hidden="true"
            animate={
              reduced
                ? undefined
                : { scale: activeSide === "decrement" ? 0.86 : 1 }
            }
            transition={reduced ? { duration: 0 } : FLEX_SPRING}
            className="flex items-center justify-center"
          >
            <Minus className={sizeIcon} strokeWidth={2.2} />
          </motion.span>
        </button>

        <span
          aria-hidden="true"
          data-slot="stepper-divider"
          className={cn(
            "pointer-events-none h-1/2 w-px shrink-0 bg-foreground/15 motion-safe:transition-opacity motion-safe:duration-150",
            activeSide !== null ? "opacity-0" : "opacity-100",
          )}
        />

        <button
          type="button"
          data-slot="stepper-increment"
          data-pressed={activeSide === "increment" ? "" : undefined}
          aria-label={labels?.increment ?? "Increment"}
          disabled={!canIncrement}
          onPointerDown={(event) => startPress("increment", event)}
          onPointerUp={stopAutorepeat}
          onPointerCancel={stopAutorepeat}
          onLostPointerCapture={stopAutorepeat}
          onClick={() => {
            if (pointerHandledRef.current) {
              pointerHandledRef.current = false;
              return;
            }
            applyStep(1);
          }}
          className={cn(
            "relative flex h-full flex-1 cursor-pointer items-center justify-center rounded-r-full outline-none motion-safe:transition-colors motion-safe:duration-150 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-35",
            activeSide === "increment"
              ? "bg-black/[0.08] dark:bg-white/[0.14]"
              : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]",
          )}
        >
          <motion.span
            aria-hidden="true"
            animate={
              reduced
                ? undefined
                : { scale: activeSide === "increment" ? 0.86 : 1 }
            }
            transition={reduced ? { duration: 0 } : FLEX_SPRING}
            className="flex items-center justify-center"
          >
            <Plus className={sizeIcon} strokeWidth={2.2} />
          </motion.span>
        </button>
      </motion.div>
    </div>
  );
}

export { Stepper };
export type { StepperProps, StepperVariant, StepperSize };
