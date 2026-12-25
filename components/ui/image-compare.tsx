"use client";

import * as React from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export type ImageCompareProps = Omit<React.ComponentProps<"div">, "children" | "defaultValue"> & {
  before: React.ReactNode;
  after: React.ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (percent: number) => void;
  sound?: boolean;
};

const clamp = (n: number) => Math.min(100, Math.max(0, n));

export function ImageCompare({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  value,
  defaultValue = 50,
  onValueChange,
  sound = true,
  className,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onLostPointerCapture,
  onPointerCancel,
  onKeyDown,
  ...props
}: ImageCompareProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const [local, setLocal] = React.useState(defaultValue);
  const percent = clamp(value ?? local);
  const drag = React.useRef<{ id: number; last: number; at: number; speed: number } | null>(null);
  const entered = React.useRef(false);
  const position = useMotionValue(reduced ? percent : Math.max(16, percent - 32));
  const tail = useSpring(position, { stiffness: 620, damping: 44 });
  const left = useMotionTemplate`${position}%`;
  const curve = useTransform(() => {
    const center = position.get() / 100;
    const bend = reduced ? 0 : Math.min(0.033, Math.max(-0.033, (center - tail.get() / 100) / 2));
    return `M ${center - bend} 0 Q ${center + bend} 0.5 ${center - bend} 1`;
  });
  const mask = useMotionTemplate`${curve} L 0 1 L 0 0 Z`;

  React.useLayoutEffect(() => {
    if (drag.current || reduced) {
      entered.current = true;
      position.jump(percent);
      return;
    }
    const isIntro = !entered.current;
    entered.current = true;
    const tween = animate(
      position,
      percent,
      isIntro
        ? { type: "spring", stiffness: 170, damping: 24, delay: 0.14 }
        : { type: "spring", stiffness: 320, damping: 32 },
    );
    return () => tween.stop();
  }, [position, percent, reduced]);

  function set(next: number) {
    const v = clamp(next);
    if (v === percent) return;
    if (value === undefined) setLocal(v);
    onValueChange?.(v);
  }

  function at(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return rect.width ? clamp((event.clientX - rect.left) * 100 / rect.width) : percent;
  }

  function release(event: React.PointerEvent<HTMLDivElement>, cancelled = false) {
    const d = drag.current;
    if (d?.id !== event.pointerId) return;
    drag.current = null;
    if (!cancelled && !reduced && event.timeStamp - d.at < 70 && Math.abs(d.speed) > 0.25) {
      if (sound) playSound("dragSnap", { volume: 0.45 });
      set(d.speed > 0 ? 100 : 0);
    }
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={beforeLabel + " / " + afterLabel}
      {...props}
      data-slot="image-compare"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={cn("group relative isolate aspect-[4/3] w-full cursor-ew-resize touch-pan-y overflow-hidden rounded-3xl bg-muted outline-none select-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || !event.isPrimary || event.button !== 0) return;
        const next = at(event);
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { id: event.pointerId, last: next, at: event.timeStamp, speed: 0 };
        if (sound) playSound("dragStart", { volume: 0.4 });
        set(next);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const d = drag.current;
        if (event.defaultPrevented || d?.id !== event.pointerId) return;
        const next = at(event);
        d.speed = (next - d.last) / Math.max(1, event.timeStamp - d.at);
        d.last = next;
        d.at = event.timeStamp;
        set(next);
      }}
      onPointerUp={(event) => { onPointerUp?.(event); release(event, event.defaultPrevented); }}
      onPointerCancel={(event) => { onPointerCancel?.(event); release(event, true); }}
      onLostPointerCapture={(event) => { onLostPointerCapture?.(event); release(event, true); }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const keys: Record<string, number> = {
          ArrowLeft: percent - 5, ArrowRight: percent + 5,
          ArrowDown: percent - 5, ArrowUp: percent + 5,
          Home: 0, End: 100,
        };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        set(keys[event.key]);
      }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 [&>img]:size-full [&>img]:object-cover">{after}</div>
      <div aria-hidden className="pointer-events-none absolute inset-0 [&>img]:size-full [&>img]:object-cover" style={{ clipPath: `url(#${id})` }}>{before}</div>
      <svg aria-hidden viewBox="0 0 1 1" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full">
        <defs>
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            <motion.path d={mask} />
          </clipPath>
        </defs>
        <motion.path d={curve} fill="none" stroke="white" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
      {[beforeLabel, afterLabel].map((text, index) => text && (
        <span
          key={index}
          className={cn(
            "pointer-events-none absolute top-3 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur-md motion-safe:transition-opacity",
            index ? "right-3" : "left-3",
            (index ? percent > 70 : percent < 30) && "opacity-0",
          )}
        >{text}</span>
      ))}
      <motion.span
        aria-hidden
        initial={reduced ? false : { scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 340, damping: 24, delay: 0.08 }}
        className="pointer-events-none absolute top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-neutral-900 shadow-md motion-safe:transition-transform motion-safe:group-hover:scale-105 motion-safe:group-active:scale-90"
        style={{ left }}
      >
        <svg width="16" height="10" viewBox="0 0 16 10">
          <path d="M5 1 1 5l4 4M11 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.span>
    </div>
  );
}
