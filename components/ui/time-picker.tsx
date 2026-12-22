"use client";

import { useRef, useState, type ComponentProps } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export type TimePickerProps = Omit<ComponentProps<"div">, "children" | "defaultValue" | "lang"> & {
  value?: number;
  defaultValue?: number;
  step?: 1 | 5 | 10 | 15 | 30 | 60;
  hour12?: boolean;
  onValueChange?: (minutes: number) => void;
  lang?: "en" | "zh";
};

export function TimePicker({
  value, defaultValue = 540, step = 15, hour12 = false, onValueChange, lang = "en", className, ...props
}: TimePickerProps) {
  const [local, setLocal] = useState(defaultValue);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ origin: 0, start: 0, lastTick: -Infinity, velocity: 0, x: 0, at: 0 });
  const snap = (n: number) => Math.max(0, Math.min(1440 - step, Math.round(n / step) * step));
  const minutes = snap(value ?? local);
  const zh = lang === "zh";
  const label = zh ? "选择时间" : "Choose time";
  const time = new Date(Date.UTC(2000, 0, 1, 0, minutes)).toLocaleTimeString(zh ? "zh-CN" : "en-GB", {
    hour: "2-digit", minute: "2-digit", timeZone: "UTC", hour12,
  });
  const commit = (n: number) => {
    const next = snap(n);
    if (next === minutes) return;
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
    if (performance.now() - drag.current.lastTick > 65) {
      drag.current.lastTick = performance.now();
      playSound("notch", { volume: 0.35 });
    }
  };
  const button = "grid size-9 cursor-pointer place-items-center rounded-full bg-muted hover:bg-accent focus-visible:outline-ring disabled:cursor-default disabled:opacity-30";
  return (
    <div {...props} lang={lang} data-slot="time-picker"
      className={cn("w-full max-w-sm rounded-3xl border border-border bg-background p-4 text-foreground shadow-sm", className)}>
      <div className="flex items-center justify-between">
        <button type="button" className={button} aria-label={zh ? "提前" : "Earlier"} disabled={minutes === 0}
          onClick={() => commit(minutes - step)}><ChevronLeft aria-hidden className="size-4" /></button>
        <span className="text-3xl font-semibold tracking-tight tabular-nums">{time}</span>
        <button type="button" className={button} aria-label={zh ? "推迟" : "Later"} disabled={minutes === 1440 - step}
          onClick={() => commit(minutes + step)}><ChevronRight aria-hidden className="size-4" /></button>
      </div>
      <div role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={1440 - step}
        aria-valuenow={minutes} aria-valuetext={time}
        className="relative mt-3 h-16 touch-pan-y overflow-hidden rounded-xl outline-none select-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{ cursor: dragging ? "grabbing" : "grab" }}
        onKeyDown={(event) => {
          const moves: Record<string, number> = {
            ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageUp: 60, PageDown: -60,
            Home: -1440, End: 1440,
          };
          if (!(event.key in moves)) return;
          event.preventDefault();
          commit(minutes + moves[event.key]);
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          Object.assign(drag.current, { origin: event.clientX, x: event.clientX, at: event.timeStamp, start: minutes, velocity: 0 });
          setDragging(true);
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const state = drag.current;
          const distance = state.origin - event.clientX;
          const target = state.start + distance / 16 * step;
          state.velocity = (state.x - event.clientX) / Math.max(1, event.timeStamp - state.at);
          state.x = event.clientX;
          state.at = event.timeStamp;
          setOffset(Math.min(8, Math.max(-8, (snap(target) - target) / step * 16)));
          commit(target);
        }}
        onPointerUp={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const { velocity, at, origin, start } = drag.current;
          const inertia = event.timeStamp - at < 60 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? Math.max(-64, Math.min(64, velocity * 55)) : 0;
          commit(start + (origin - event.clientX + inertia) / 16 * step);
        }}
        onPointerCancel={() => commit(drag.current.start)}
        onLostPointerCapture={() => { setDragging(false); setOffset(0); }}>
        <div aria-hidden className={cn("absolute top-2 left-1/2", !dragging && "motion-safe:transition-transform")}
          style={{ transform: "translateX(" + offset + "px)" }}>
          {Array.from({ length: 29 }, (_, i) => {
            const n = minutes + (i - 14) * step;
            if (n < 0 || n >= 1440) return null;
            const major = n % (step * 4) === 0;
            return (
              <span key={n} style={{ left: (i - 14) * 16 }}
                className={cn("absolute top-0 grid w-px justify-items-center rounded-full bg-muted-foreground/35",
                  !dragging && "motion-safe:transition-[left] motion-safe:duration-200 motion-safe:ease-out",
                  major ? "h-7 bg-muted-foreground/80" : "h-4")}>
                {major && <span className="absolute top-8 text-[10px] text-muted-foreground tabular-nums">
                  {hour12 ? Math.floor(n / 60) % 12 || 12 : Math.floor(n / 60)}:{String(n % 60).padStart(2, "0")}
                </span>}
              </span>
            );
          })}
        </div>
        <span aria-hidden className="absolute top-1 left-1/2 h-9 w-1 -translate-x-1/2 rounded-full bg-primary" />
      </div>
    </div>
  );
}
