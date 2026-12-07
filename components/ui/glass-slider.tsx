"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";
import { drawTrack } from "@/components/liquid-glass/controls/glass/draw";
import {
  PRESS,
  pressedLens,
  saturate,
  stepSpring,
  type Spring,
} from "@/components/liquid-glass/controls/glass/physics";
import { useGlassCanvas } from "@/components/liquid-glass/controls/glass/useGlassCanvas";
import { cn } from "@/lib/utils";

const TRACK = 32;
const REST = { w: 132, h: 68 };
const LENS = { w: 245, h: 120 };
const PRESS_LEAD = 22;
const MARGIN = { x: 80, top: 80, bottom: 220 };
const UNIT = 12 / TRACK;
const AREA_HEIGHT = REST.h * UNIT + 8;

type Drag = {
  id: number;
  x: number;
  start: number;
  before: number;
  moved: boolean;
};

export type GlassSliderProps = Omit<
  ComponentProps<"input">,
  "children" | "type" | "value" | "defaultValue" | "min" | "max" | "step" | "onChange"
> & {
  value: number;
  min?: number;
  max?: number;
  step?: number | "any";
  label?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  onValueChange: (value: number) => void;
};

export function GlassSlider({
  value,
  min = 0,
  max = 100,
  step = 1,
  label,
  startIcon,
  endIcon,
  onValueChange,
  disabled,
  id,
  dir,
  className,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  ...props
}: GlassSliderProps) {
  const inputId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [{ width, rtl }, setTrackSize] = useState({ width: 0, rtl: false });
  const fraction = max > min ? saturate((value - min) / (max - min)) : 0;
  const thumbInset = Math.min(width / 2, (REST.w * UNIT) / 2);
  const thumbPosition = Math.max(
    thumbInset,
    Math.min(width - thumbInset, fraction * width),
  );
  const length = Math.max(width / UNIT, 1);
  const motion = useRef({
    value: { x: fraction, v: 0 } as Spring,
    press: { x: 0, v: 0 } as Spring,
    stretch: 0,
    pressed: false,
  });
  const dragRef = useRef<Drag | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      setTrackSize({
        width: track.clientWidth,
        rtl: getComputedStyle(track).direction === "rtl",
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [dir]);

  function glassCenter() {
    const state = motion.current;
    const lens = pressedLens(state.press.x, REST, LENS, 1);
    const press = saturate(state.press.x);
    const inset = Math.min(length / 2, lens.hx * (1 - 0.44 * press));
    const x = Math.min(
      length - inset,
      Math.max(inset, state.value.x * length - PRESS_LEAD * press),
    );
    return { lens, x };
  }

  const { canvasRef, invalidate, ready } = useGlassCanvas({
    width: width + MARGIN.x * 2 * UNIT,
    height: (MARGIN.top + MARGIN.bottom) * UNIT,
    unit: UNIT,
    cursorLight: true,
    step(dt, reduced) {
      const state = motion.current;
      const pressTarget = state.pressed && !disabled ? 1 : 0;
      if (reduced) {
        state.value = { x: fraction, v: 0 };
        state.press = { x: pressTarget, v: 0 };
        state.stretch = 0;
        return false;
      }
      const moving = stepSpring(state.value, fraction, 30, 1, dt);
      const speed = state.value.v * length;
      const stretch = Math.max(-0.04, Math.min(0.04, speed * 9e-5));
      state.stretch += (stretch - state.stretch) * Math.min(1, dt * 18);
      const pressing = stepSpring(state.press, pressTarget, PRESS.omega, PRESS.zeta, dt);
      return moving || pressing || Math.abs(state.stretch) > 1e-4;
    },
    draw(bg, _fg, tokens) {
      const state = motion.current;
      bg.save();
      if (rtl) {
        bg.translate(width + MARGIN.x * 2 * UNIT, 0);
        bg.scale(-1, 1);
      }
      drawTrack(bg, {
        x: MARGIN.x * UNIT,
        y: MARGIN.top * UNIT,
        length: width,
        height: TRACK * UNIT,
        fillEnd: (MARGIN.x + state.value.x * length) * UNIT,
        track: tokens.track,
        accent: tokens.accent,
      });
      bg.restore();
      const { lens, x } = glassCenter();
      return {
        ...lens,
        x: MARGIN.x + (rtl ? length - x : x),
        y: MARGIN.top,
        stretchX: 1 + Math.abs(state.stretch),
        stretchY: 1 - Math.abs(state.stretch) * 0.45,
        shiftX: state.stretch * (rtl ? 60 : -60),
        frostCenter: "#ffffff",
        frostEdge: "#e9ebef",
      };
    },
  });

  function setFraction(next: number) {
    const raw = min + saturate(next) * (max - min);
    const stepped = step !== "any" && step > 0
      ? min + Math.round((raw - min) / step) * step
      : raw;
    onValueChange(Math.min(max, Math.max(min, stepped)));
  }

  function localFraction(event: PointerEvent<HTMLInputElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return rtl
      ? (rect.right - event.clientX) / rect.width
      : (event.clientX - rect.left) / rect.width;
  }

  function release(event: PointerEvent<HTMLInputElement>, cancelled = false) {
    const drag = dragRef.current;
    if (drag?.id !== event.pointerId) return;
    if (cancelled && !drag.moved) onValueChange(drag.before);
    dragRef.current = null;
    motion.current.pressed = false;
    invalidate();
  }

  return (
    <div
      data-slot="glass-slider"
      dir={dir}
      className={cn("flex w-full max-w-md flex-col gap-2", disabled && "opacity-50", className)}
    >
      {label && (
        <div className="flex items-center justify-between px-1 text-[13px] font-medium">
          <label htmlFor={id ?? inputId} className="text-neutral-900 dark:text-white">
            {label}
          </label>
          <output className="text-neutral-500 tabular-nums">{Math.round(value)}</output>
        </div>
      )}
      <div className="flex items-center gap-4 text-neutral-500">
        {startIcon && <span aria-hidden className="relative z-10 flex shrink-0">{startIcon}</span>}
        <div
          ref={trackRef}
          className="relative min-w-0 flex-1 touch-pan-y rounded-full select-none"
          style={{ height: AREA_HEIGHT }}
        >
          <canvas
            ref={canvasRef}
            aria-hidden
            className="pointer-events-none absolute forced-colors:hidden"
            style={{
              left: -MARGIN.x * UNIT,
              top: AREA_HEIGHT / 2 - MARGIN.top * UNIT,
              width: width + MARGIN.x * 2 * UNIT,
              height: (MARGIN.top + MARGIN.bottom) * UNIT,
            }}
          />
          <input
            {...props}
            id={id ?? inputId}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            disabled={disabled}
            data-slot="glass-slider-input"
            onChange={(event) => onValueChange(event.currentTarget.valueAsNumber)}
            onPointerDown={(event) => {
              onPointerDown?.(event);
              if (
                event.defaultPrevented || disabled || !ready || !width ||
                event.button !== 0 || dragRef.current ||
                window.matchMedia("(forced-colors: active)").matches
              ) return;

              const at = localFraction(event);
              const { lens, x } = glassCenter();
              const onThumb = Math.abs(at * length - x) <= lens.hx + 8;
              dragRef.current = { id: event.pointerId, x: at, start: onThumb ? fraction : at, before: value, moved: false };
              event.currentTarget.focus({ preventScroll: true });
              event.currentTarget.setPointerCapture(event.pointerId);
              event.preventDefault();
              motion.current.pressed = true;
              if (!onThumb) setFraction(at);
              invalidate();
            }}
            onPointerMove={(event) => {
              onPointerMove?.(event);
              const drag = dragRef.current;
              if (event.defaultPrevented || drag?.id !== event.pointerId) return;
              const delta = localFraction(event) - drag.x;
              if (Math.abs(delta) * width > 3) drag.moved = true;
              if (delta !== 0) setFraction(drag.start + delta);
            }}
            onPointerUp={(event) => {
              onPointerUp?.(event);
              release(event);
            }}
            onPointerCancel={(event) => {
              onPointerCancel?.(event);
              release(event, true);
            }}
            onLostPointerCapture={(event) => {
              onLostPointerCapture?.(event);
              release(event);
            }}
            className={cn(
              "peer absolute inset-0 z-10 m-0 size-full cursor-grab rounded-full accent-[#3291ff] outline-none active:cursor-grabbing disabled:cursor-not-allowed",
              ready && "opacity-0 forced-colors:opacity-100",
            )}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-0 z-20 hidden h-0.5 w-3 rounded-full bg-ring/70 ltr:-translate-x-1/2 rtl:translate-x-1/2 peer-[:focus-visible:not(:active)]:block forced-colors:bg-[Highlight] forced-colors:[forced-color-adjust:none]"
            style={{ insetInlineStart: thumbPosition }}
          />
        </div>
        {endIcon && <span aria-hidden className="relative z-10 flex shrink-0">{endIcon}</span>}
      </div>
    </div>
  );
}
