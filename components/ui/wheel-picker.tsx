"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export type WheelPickerOption<T extends string = string> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
};

type WheelPickerContextValue = {
  itemHeight: number;
  visibleItems: number;
};

const WheelPickerContext = createContext<WheelPickerContextValue | null>(null);

export type WheelPickerColumnProps<T extends string = string> = Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> & {
  options: readonly WheelPickerOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  itemHeight?: number;
  visibleItems?: number;
  loop?: boolean;
  "aria-label"?: string;
};

export type WheelPickerProps<T extends string = string> = Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange"
> & {
  itemHeight?: number;
  visibleItems?: number;
  options?: readonly WheelPickerOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  loop?: boolean;
  columnAriaLabel?: string;
  children?: ReactNode;
};

const DEFAULT_ITEM_HEIGHT = 36;
const DEFAULT_VISIBLE_ITEMS = 5;
const STEP_ANGLE_DEG = 22;
const STEP_ANGLE_RAD = (STEP_ANGLE_DEG * Math.PI) / 180;
const COAST_DECAY = 4.2;
const SPRING_STIFFNESS = 260;
const SPRING_DAMPING = 28;
const WHEEL_THRESHOLD = 28;

function positiveMod(n: number, m: number) {
  return ((n % m) + m) % m;
}

function rubberBand(distance: number, dimension = 2.2) {
  const abs = Math.abs(distance);
  if (abs === 0) return 0;
  return Math.sign(distance) * ((abs * 0.45 * dimension) / (dimension + 0.45 * abs));
}

function findNearestEnabledIndex<T extends string>(
  options: readonly WheelPickerOption<T>[],
  index: number,
  loop: boolean,
): number {
  const n = options.length;
  if (n === 0) return 0;
  const base = loop ? Math.round(index) : Math.max(0, Math.min(n - 1, Math.round(index)));
  const isEnabled = (i: number) => {
    const resolved = loop ? positiveMod(i, n) : i;
    return resolved >= 0 && resolved < n && !options[resolved].disabled;
  };
  if (isEnabled(base)) return base;
  for (let offset = 1; offset < n; offset++) {
    if (isEnabled(base + offset)) return base + offset;
    if (isEnabled(base - offset)) return base - offset;
  }
  return base;
}

function stepEnabledIndex<T extends string>(
  options: readonly WheelPickerOption<T>[],
  fromIndex: number,
  delta: number,
  loop: boolean,
): number {
  const n = options.length;
  if (n === 0 || delta === 0) return fromIndex;
  const dir = Math.sign(delta);
  let remaining = Math.abs(delta);
  let cursor = fromIndex;
  let lastValid = fromIndex;

  for (let tries = 0; tries < n + Math.abs(delta) && remaining > 0; tries++) {
    const next = cursor + dir;
    if (!loop && (next < 0 || next >= n)) break;
    cursor = next;
    const resolved = loop ? positiveMod(cursor, n) : cursor;
    if (!options[resolved]?.disabled) {
      lastValid = cursor;
      remaining -= 1;
    }
  }
  return lastValid;
}

type PhysicsMode = "idle" | "drag" | "coast" | "spring";

type PhysicsState = {
  mode: PhysicsMode;
  pos: number;
  vel: number;
  target: number;
  lastFrame: number;
};

type DragInfo = {
  pointerId: number;
  startY: number;
  startPos: number;
  moved: boolean;
  samples: Array<{ y: number; t: number }>;
};

export function WheelPickerColumn<T extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  itemHeight: itemHeightProp,
  visibleItems: visibleItemsProp,
  loop = false,
  className,
  style,
  "aria-label": ariaLabel,
  ...props
}: WheelPickerColumnProps<T>) {
  const ctx = useContext(WheelPickerContext);
  const itemHeight = itemHeightProp ?? ctx?.itemHeight ?? DEFAULT_ITEM_HEIGHT;
  const visibleItems = visibleItemsProp ?? ctx?.visibleItems ?? DEFAULT_VISIBLE_ITEMS;
  const shouldReduceMotion = useReducedMotion();
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  const initialIndex = useMemo(() => {
    const targetVal = value ?? defaultValue;
    if (targetVal !== undefined) {
      const idx = options.findIndex((o) => o.value === targetVal);
      if (idx >= 0) return idx;
    }
    return findNearestEnabledIndex(options, 0, false);
    // only compute once for initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [scrollIndex, setScrollIndex] = useState(initialIndex);
  const [internalValue, setInternalValue] = useState<T | undefined>(() => {
    return value ?? defaultValue ?? options[initialIndex]?.value;
  });

  const activeValue = value !== undefined ? value : internalValue;

  const physicsRef = useRef<PhysicsState>({
    mode: "idle",
    pos: initialIndex,
    vel: 0,
    target: initialIndex,
    lastFrame: 0,
  });
  const rafRef = useRef<number | null>(null);
  const dragRef = useRef<DragInfo | null>(null);
  const wheelAccumRef = useRef(0);
  const lastEmittedRef = useRef<T | undefined>(activeValue);
  const optionsRef = useRef(options);
  const onValueChangeRef = useRef(onValueChange);

  useEffect(() => {
    optionsRef.current = options;
    onValueChangeRef.current = onValueChange;
  }, [options, onValueChange]);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const emitIndex = useCallback(
    (virtualIndex: number) => {
      const list = optionsRef.current;
      if (list.length === 0) return;
      const resolved = loop
        ? positiveMod(Math.round(virtualIndex), list.length)
        : Math.max(0, Math.min(list.length - 1, Math.round(virtualIndex)));
      const option = list[resolved];
      if (!option || option.disabled) return;
      if (lastEmittedRef.current !== option.value) {
        lastEmittedRef.current = option.value;
        setInternalValue(option.value);
        onValueChangeRef.current?.(option.value);
      }
    },
    [loop],
  );

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    physicsRef.current.lastFrame = performance.now();

    const tick = (now: number) => {
      const state = physicsRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - state.lastFrame) / 1000));
      state.lastFrame = now;
      const n = optionsRef.current.length;

      if (state.mode === "coast") {
        state.pos += state.vel * dt;
        state.vel *= Math.exp(-COAST_DECAY * dt);

        if (!loop && (state.pos < 0 || state.pos > n - 1)) {
          state.mode = "spring";
          state.target = findNearestEnabledIndex(optionsRef.current, state.pos, false);
        } else if (Math.abs(state.vel) < 3.2) {
          state.mode = "spring";
          state.target = findNearestEnabledIndex(
            optionsRef.current,
            state.pos + state.vel * 0.08,
            loop,
          );
        }
        setScrollIndex(state.pos);
        emitIndex(state.pos);
      } else if (state.mode === "spring") {
        if (shouldReduceMotion) {
          state.pos = state.target;
          state.vel = 0;
          state.mode = "idle";
          setScrollIndex(state.pos);
          emitIndex(state.pos);
          rafRef.current = null;
          return;
        }
        const displacement = state.pos - state.target;
        const accel = -SPRING_STIFFNESS * displacement - SPRING_DAMPING * state.vel;
        state.vel += accel * dt;
        state.pos += state.vel * dt;

        if (Math.abs(state.pos - state.target) < 0.002 && Math.abs(state.vel) < 0.01) {
          state.pos = state.target;
          state.vel = 0;
          state.mode = "idle";
          setScrollIndex(state.pos);
          emitIndex(state.pos);
          rafRef.current = null;
          return;
        }
        setScrollIndex(state.pos);
        emitIndex(state.pos);
      } else {
        rafRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [emitIndex, loop, shouldReduceMotion]);

  const springTo = useCallback(
    (targetIndex: number, initialVelocity = 0) => {
      const validTarget = findNearestEnabledIndex(optionsRef.current, targetIndex, loop);
      const state = physicsRef.current;
      state.mode = "spring";
      state.target = validTarget;
      state.vel = shouldReduceMotion ? 0 : initialVelocity;
      startLoop();
    },
    [loop, shouldReduceMotion, startLoop],
  );

  // sync external controlled value changes without fighting active drags
  useEffect(() => {
    if (value === undefined || value === lastEmittedRef.current) return;
    const idx = options.findIndex((o) => o.value === value);
    if (idx < 0) return;

    lastEmittedRef.current = value;

    const state = physicsRef.current;
    let target = idx;
    if (loop && options.length > 0) {
      const currentMod = positiveMod(Math.round(state.pos), options.length);
      let diff = idx - currentMod;
      if (diff > options.length / 2) diff -= options.length;
      if (diff < -options.length / 2) diff += options.length;
      target = Math.round(state.pos) + diff;
    }
    springTo(target);
  }, [loop, options, springTo, value]);

  // non-passive wheel handler so page does not scroll while spinning
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const handleWheel = (event: WheelEvent) => {
      if (optionsRef.current.length === 0) return;
      event.preventDefault();
      const deltaPx =
        event.deltaMode === 1
          ? event.deltaY * 16
          : event.deltaMode === 2
            ? event.deltaY * itemHeight * visibleItems
            : event.deltaY;

      wheelAccumRef.current += deltaPx;
      if (Math.abs(wheelAccumRef.current) < WHEEL_THRESHOLD) return;

      const steps = Math.trunc(wheelAccumRef.current / WHEEL_THRESHOLD);
      wheelAccumRef.current -= steps * WHEEL_THRESHOLD;

      const state = physicsRef.current;
      const base = state.mode === "spring" ? state.target : Math.round(state.pos);
      const next = stepEnabledIndex(optionsRef.current, base, steps, loop);
      springTo(next);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [itemHeight, loop, springTo, visibleItems]);

  useEffect(() => {
    return () => stopRaf();
  }, [stopRaf]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || options.length === 0) return;
    stopRaf();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);

    const state = physicsRef.current;
    state.mode = "drag";
    state.vel = 0;

    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startPos: state.pos,
      moved: false,
      samples: [{ y: event.clientY, t: performance.now() }],
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const dy = event.clientY - drag.startY;
    if (Math.abs(dy) > 4) {
      drag.moved = true;
    }

    const now = performance.now();
    drag.samples.push({ y: event.clientY, t: now });
    while (drag.samples.length > 1 && now - drag.samples[0].t > 90) {
      drag.samples.shift();
    }

    const rawPos = drag.startPos - dy / itemHeight;
    let nextPos = rawPos;
    if (!loop) {
      const max = Math.max(0, options.length - 1);
      if (rawPos < 0) nextPos = rubberBand(rawPos);
      else if (rawPos > max) nextPos = max + rubberBand(rawPos - max);
    }

    physicsRef.current.pos = nextPos;
    setScrollIndex(nextPos);
    emitIndex(nextPos);
  };

  const finishPointer = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const state = physicsRef.current;
    if (cancelled) {
      springTo(state.pos);
      return;
    }

    if (!drag.moved) {
      const rect = event.currentTarget.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;
      const clickedOffset = Math.round((event.clientY - centerY) / itemHeight);
      if (clickedOffset !== 0) {
        const target = Math.round(state.pos) + clickedOffset;
        const resolved = loop
          ? positiveMod(target, options.length)
          : Math.max(0, Math.min(options.length - 1, target));
        if (!options[resolved]?.disabled) {
          springTo(loop ? target : resolved);
          return;
        }
      }
      springTo(state.pos);
      return;
    }

    let velocity = 0;
    const samples = drag.samples;
    if (samples.length >= 2) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = (last.t - first.t) / 1000;
      if (dt > 0.005) {
        velocity = (first.y - last.y) / itemHeight / dt;
      }
    }

    if (shouldReduceMotion || Math.abs(velocity) < 2.2) {
      springTo(state.pos + velocity * 0.06, shouldReduceMotion ? 0 : velocity);
      return;
    }

    state.mode = "coast";
    state.vel = Math.max(-42, Math.min(42, velocity));
    startLoop();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (options.length === 0) return;
    const state = physicsRef.current;
    const base = state.mode === "spring" ? state.target : Math.round(state.pos);
    let next: number | null = null;

    switch (event.key) {
      case "ArrowDown":
        next = stepEnabledIndex(options, base, 1, loop);
        break;
      case "ArrowUp":
        next = stepEnabledIndex(options, base, -1, loop);
        break;
      case "PageDown":
        next = stepEnabledIndex(options, base, 5, loop);
        break;
      case "PageUp":
        next = stepEnabledIndex(options, base, -5, loop);
        break;
      case "Home":
        next = findNearestEnabledIndex(options, 0, false);
        break;
      case "End":
        next = findNearestEnabledIndex(options, options.length - 1, false);
        break;
      default:
        return;
    }

    event.preventDefault();
    springTo(next);
  };

  const containerHeight = visibleItems * itemHeight;
  const halfVisible = Math.ceil(visibleItems / 2) + 1;
  const centerVirtual = Math.round(scrollIndex);
  const cylinderRadius = itemHeight / Math.sin(STEP_ANGLE_RAD);

  const activeResolvedIndex = useMemo(() => {
    if (options.length === 0) return -1;
    const idx = options.findIndex((o) => o.value === activeValue);
    return idx >= 0 ? idx : 0;
  }, [activeValue, options]);

  const renderedItems: ReactNode[] = [];
  if (options.length > 0) {
    for (let k = centerVirtual - halfVisible; k <= centerVirtual + halfVisible; k++) {
      if (!loop && (k < 0 || k >= options.length)) continue;
      const resolved = loop ? positiveMod(k, options.length) : k;
      const option = options[resolved];
      if (!option) continue;

      const delta = k - scrollIndex;
      const absDelta = Math.abs(delta);
      const isSelected = resolved === activeResolvedIndex && absDelta < 0.5;
      const opacity = Math.max(0, 1 - absDelta * 0.28);

      let transform: string;
      if (shouldReduceMotion) {
        transform = `translate3d(0, ${delta * itemHeight}px, 0)`;
      } else {
        const clampedDelta = Math.max(-3.2, Math.min(3.2, delta));
        const angleRad = clampedDelta * STEP_ANGLE_RAD;
        const y = cylinderRadius * Math.sin(angleRad);
        const rotateX = -clampedDelta * STEP_ANGLE_DEG;
        const scale = Math.max(0.84, 1 - absDelta * 0.05);
        transform = `translate3d(0, ${y}px, 0) rotateX(${rotateX}deg) scale(${scale})`;
      }

      renderedItems.push(
        <div
          key={k}
          id={isSelected ? `${baseId}-opt-${resolved}` : undefined}
          role="option"
          aria-selected={isSelected}
          aria-disabled={option.disabled || undefined}
          style={{
            height: itemHeight,
            transform,
            opacity: option.disabled ? opacity * 0.4 : opacity,
          }}
          className={cn(
            "pointer-events-none absolute inset-x-0 top-1/2 -mt-[var(--wheel-half-h)] flex items-center justify-center px-2 text-center text-[17px] leading-none tabular-nums [backface-visibility:hidden]",
            isSelected
              ? "font-semibold text-neutral-950 dark:text-white"
              : "font-normal text-neutral-600 dark:text-neutral-300",
          )}
        >
          <span className="truncate">{option.label}</span>
        </div>,
      );
    }
  }

  return (
    <div
      ref={rootRef}
      data-slot="wheel-picker-column"
      role="listbox"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-activedescendant={
        activeResolvedIndex >= 0 ? `${baseId}-opt-${activeResolvedIndex}` : undefined
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishPointer(event, false)}
      onPointerCancel={(event) => finishPointer(event, true)}
      onKeyDown={handleKeyDown}
      style={
        {
          height: containerHeight,
          perspective: shouldReduceMotion ? undefined : 900,
          "--wheel-half-h": `${itemHeight / 2}px`,
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "relative min-w-0 flex-1 touch-none select-none overflow-hidden rounded-xl outline-none cursor-grab active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-ring/60",
        className,
      )}
      {...props}
    >
      <div className="relative size-full [transform-style:preserve-3d]">
        {renderedItems}
      </div>
    </div>
  );
}

export function WheelPicker<T extends string = string>({
  itemHeight = DEFAULT_ITEM_HEIGHT,
  visibleItems = DEFAULT_VISIBLE_ITEMS,
  options,
  value,
  defaultValue,
  onValueChange,
  loop,
  columnAriaLabel,
  className,
  style,
  children,
  ...props
}: WheelPickerProps<T>) {
  const ctxValue = useMemo(
    () => ({ itemHeight, visibleItems }),
    [itemHeight, visibleItems],
  );

  return (
    <WheelPickerContext.Provider value={ctxValue}>
      <div
        data-slot="wheel-picker"
        role="group"
        style={{ height: visibleItems * itemHeight, ...style }}
        className={cn(
          "relative flex w-full items-center justify-center overflow-hidden rounded-2xl px-2",
          className,
        )}
        {...props}
      >
        <div
          aria-hidden
          data-slot="wheel-picker-highlight"
          style={{ height: itemHeight }}
          className="pointer-events-none absolute inset-x-2 top-1/2 -translate-y-1/2 rounded-xl border border-black/[0.06] bg-black/[0.055] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-md dark:border-white/[0.09] dark:bg-white/[0.09] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
        />

        <div
          className="relative z-10 flex size-full items-center"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 16%, #000 32%, #000 68%, rgba(0,0,0,0.45) 84%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 16%, #000 32%, #000 68%, rgba(0,0,0,0.45) 84%, transparent 100%)",
          }}
        >
          {children ??
            (options ? (
              <WheelPickerColumn
                options={options}
                value={value}
                defaultValue={defaultValue}
                onValueChange={onValueChange}
                loop={loop}
                aria-label={columnAriaLabel}
              />
            ) : null)}
        </div>
      </div>
    </WheelPickerContext.Provider>
  );
}

export default WheelPicker;
