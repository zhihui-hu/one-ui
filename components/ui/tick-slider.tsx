"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { createTickFeedback } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export type TickSliderProps = Omit<React.ComponentProps<"div">, "children" | "defaultValue"> & {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  ticks?: number;
  disabled?: boolean;
  name?: string;
  sound?: boolean;
  onValueChange?: (value: number) => void;
};

function useTickWake(count: number, paused: boolean) {
  const input = React.useRef<HTMLInputElement>(null);
  const marks = React.useRef<(HTMLSpanElement | null)[]>([]);

  React.useLayoutEffect(() => {
    const track = input.current;
    if (!track || paused) return;
    const nodes = marks.current.slice(0, count);
    const heights = new Float32Array(count);
    let frame = 0;
    let lastFrame = 0;
    let lastSample = 0;
    let velocity = 0;
    let target = 0;
    let cursor = 0;
    let inside = false;
    let pressed = false;
    let introDone = false;
    const introStart = performance.now();
    const INTRO_DURATION = 420;

    function render(now: number) {
      frame = 0;
      const dt = lastFrame ? Math.min(32, Math.max(1, now - lastFrame)) : 16;
      lastFrame = now;
      const previous = cursor;
      cursor += (target - cursor) * (1 - Math.exp(-dt / 18));
      if (now - lastSample > 22) velocity *= Math.exp(-dt / 62);
      const speed = Math.min(1, Math.abs(velocity) / 1.5);
      const height = (pressed ? 17 : 10) + speed * 6;
      let introActive = false;
      let introPos = 0;
      if (!introDone && !inside) {
        const elapsed = now - introStart;
        if (elapsed <= INTRO_DURATION) {
          introActive = true;
          introPos = (elapsed / INTRO_DURATION) * (count - 1);
        } else {
          introDone = true;
        }
      }
      let moving = introActive || (inside && (Math.abs(target - cursor) > 0.01 || speed > 0.005));

      for (let i = 0; i < count; i++) {
        const offset = (cursor - i) * Math.sign(velocity);
        const trailing = offset > 0 ? speed : 0;
        const spread = (pressed ? 2.4 : 1.9) + 3.2 * trailing;
        // cover every crossed tick even when the pointer skips a frame
        const distance = Math.max(0, Math.min(previous, cursor) - i, i - Math.max(previous, cursor));
        const lift = inside
          ? height * Math.exp(-0.5 * (distance / spread) ** 2)
          : introActive
            ? 11 * Math.exp(-0.5 * ((i - introPos) / 2.6) ** 2)
            : 0;
        const tau = lift > heights[i] ? 24 - speed * 9 : 54 + 92 * trailing;
        const next = heights[i] + (lift - heights[i]) * (1 - Math.exp(-dt / tau));
        if (Math.abs(lift - next) > 0.025) moving = true;
        heights[i] = Math.abs(lift - next) > 0.025 ? next : lift;
        const node = nodes[i];
        if (node) node.style.transform = heights[i] > 0.01
          ? `translateY(${-heights[i] * 0.23}px) scaleY(${1 + heights[i] / 22})`
          : "";
      }
      if (moving) frame = requestAnimationFrame(render);
      else lastFrame = 0;
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const move = (event: PointerEvent) => {
      if (!event.isPrimary || (event.pointerType === "touch" && !pressed)) return;
      const rect = track.getBoundingClientRect();
      if (!rect.width) return;
      const rtl = getComputedStyle(track).direction === "rtl";
      const x = rtl ? rect.right - event.clientX : event.clientX - rect.left;
      const next = Math.max(0, Math.min(1, x / rect.width)) * (count - 1);
      if (inside) {
        const elapsed = Math.max(1, event.timeStamp - lastSample);
        const speed = (next - target) * rect.width / (count - 1) / elapsed;
        velocity += (Math.max(-3, Math.min(3, speed)) - velocity) * (1 - Math.exp(-elapsed / 22));
      } else {
        velocity = 0;
        cursor = next;
      }
      introDone = true;
      inside = true;
      target = next;
      lastSample = event.timeStamp;
      schedule();
    };
    const start = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      pressed = true;
      move(event);
    };
    const stop = () => {
      pressed = false;
      inside = false;
      schedule();
    };

    track.addEventListener("pointerdown", start);
    track.addEventListener("pointermove", move);
    track.addEventListener("pointerleave", stop);
    track.addEventListener("pointerup", stop);
    track.addEventListener("pointercancel", stop);
    track.addEventListener("lostpointercapture", stop);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("pointerdown", start);
      track.removeEventListener("pointermove", move);
      track.removeEventListener("pointerleave", stop);
      track.removeEventListener("pointerup", stop);
      track.removeEventListener("pointercancel", stop);
      track.removeEventListener("lostpointercapture", stop);
      for (const node of nodes) if (node) node.style.transform = "";
    };
  }, [count, paused]);

  return { input, marks };
}

export function TickSlider({
  value,
  defaultValue,
  min = 0,
  max = 100,
  step = 1,
  ticks = 36,
  disabled,
  name,
  sound = true,
  onValueChange,
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  "aria-valuetext": valueText,
  ...props
}: TickSliderProps) {
  const reduced = useReducedMotion();
  const [local, setLocal] = React.useState(defaultValue ?? min);
  const [tick] = React.useState(() => createTickFeedback());
  const count = Math.max(2, Math.min(160, Math.round(ticks)));
  const current = Math.max(min, Math.min(value ?? local, max));
  const ratio = max > min ? (current - min) / (max - min) : 0;
  const { input, marks } = useTickWake(count, !!reduced || !!disabled || max <= min);

  return (
    <div
      {...props}
      data-slot="tick-slider"
      className={cn(
        "relative flex h-16 w-full items-end justify-between rounded-xl px-1 py-2 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
        disabled && "opacity-50",
        className,
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          ref={(node) => { marks.current[index] = node; }}
          aria-hidden
          className={cn(
            "h-[22px] w-[3px] origin-bottom rounded-full motion-safe:transition-colors",
            index < Math.round(ratio * count) ? "bg-foreground" : "bg-foreground/15",
          )}
          style={{ maxWidth: `${65 / count}%` }}
        />
      ))}
      <input
        ref={input}
        type="range"
        name={name}
        aria-label={label ?? (labelledBy ? undefined : "Value")}
        aria-labelledby={labelledBy}
        aria-valuetext={valueText}
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled || max <= min}
        className="absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y opacity-0 disabled:cursor-not-allowed forced-colors:opacity-100"
        onChange={(event) => {
          const next = event.currentTarget.valueAsNumber;
          if (next === current || max <= min) return;
          const fraction = (next - min) / (max - min);
          if (sound) tick(Math.round(fraction * (count - 1)), 0.85 + 0.55 * fraction, 0.35);
          if (value === undefined) setLocal(next);
          onValueChange?.(next);
        }}
      />
    </div>
  );
}
