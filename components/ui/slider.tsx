"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type SliderProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange"
> & {
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
};

function clampStep(val: number, min: number, max: number, step: number) {
  const stepped = Math.round((val - min) / step) * step + min;
  return Math.min(max, Math.max(min, Number(stepped.toFixed(6))));
}

function Slider({
  className,
  value: controlledValue,
  defaultValue = [0],
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  orientation = "horizontal",
  ...props
}: SliderProps) {
  const [uncontrolled, setUncontrolled] = React.useState<number[]>(defaultValue);
  const isControlled = controlledValue !== undefined;
  const values = React.useMemo(
    () => (isControlled ? controlledValue : uncontrolled),
    [isControlled, controlledValue, uncontrolled],
  );
  const trackRef = React.useRef<HTMLDivElement>(null);
  const activeThumbRef = React.useRef<number>(0);

  const commit = React.useCallback(
    (next: number[]) => {
      if (!isControlled) setUncontrolled(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  const valueFromPointer = (clientX: number, clientY: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return min;
    const ratio =
      orientation === "horizontal"
        ? (clientX - rect.left) / rect.width
        : 1 - (clientY - rect.top) / rect.height;
    return clampStep(min + Math.min(1, Math.max(0, ratio)) * (max - min), min, max, step);
  };

  const updateAtIndex = (index: number, nextVal: number) => {
    const next = [...values];
    next[index] = nextVal;
    next.sort((a, b) => a - b);
    commit(next);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const val = valueFromPointer(e.clientX, e.clientY);
    let closest = 0;
    let bestDist = Infinity;
    values.forEach((v, i) => {
      const dist = Math.abs(v - val);
      if (dist < bestDist) {
        bestDist = dist;
        closest = i;
      }
    });
    activeThumbRef.current = closest;
    updateAtIndex(closest, val);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const val = valueFromPointer(e.clientX, e.clientY);
    updateAtIndex(activeThumbRef.current, val);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (disabled) return;
    const current = values[index];
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = current + step;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = current - step;
    else if (e.key === "Home") next = min;
    else if (e.key === "End") next = max;
    else if (e.key === "PageUp") next = current + step * 10;
    else if (e.key === "PageDown") next = current - step * 10;
    if (next === null) return;
    e.preventDefault();
    updateAtIndex(index, clampStep(next, min, max, step));
  };

  const percent = (v: number) => ((v - min) / Math.max(max - min, 1)) * 100;
  const startPct = values.length > 1 ? percent(values[0]) : 0;
  const endPct = percent(values[values.length - 1] ?? min);

  return (
    <div
      data-slot="slider"
      data-orientation={orientation}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      <div
        ref={trackRef}
        data-slot="slider-track"
        data-orientation={orientation}
        onPointerDown={handleTrackPointerDown}
        onPointerMove={handleTrackPointerMove}
        className="relative grow overflow-hidden rounded-full bg-muted data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
      >
        <div
          data-slot="slider-range"
          data-orientation={orientation}
          style={
            orientation === "horizontal"
              ? { left: `${startPct}%`, right: `${100 - endPct}%` }
              : { bottom: `${startPct}%`, top: `${100 - endPct}%` }
          }
          className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
        />
      </div>
      {values.map((v, i) => (
        <div
          key={i}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={v}
          aria-orientation={orientation}
          aria-disabled={disabled}
          data-slot="slider-thumb"
          onKeyDown={(e) => handleKeyDown(i, e)}
          style={
            orientation === "horizontal"
              ? { left: `calc(${percent(v)}% - 0.5rem)` }
              : { bottom: `calc(${percent(v)}% - 0.5rem)` }
          }
          className="absolute block size-4 shrink-0 rounded-full border border-primary bg-background shadow-sm ring-ring/50 outline-none motion-safe:transition-[color,box-shadow,transform] motion-safe:duration-150 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:ring-4 focus-visible:scale-110 focus-visible:ring-4 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
        />
      ))}
    </div>
  );
}

export { Slider };
export type { SliderProps };
