"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";

import { cn } from "@/lib/utils";

export type SwipeActionTone =
  | "default"
  | "primary"
  | "destructive"
  | "success"
  | "warning";

export type SwipeAction = {
  id: string;
  label: string;
  icon?: ReactNode;
  tone?: SwipeActionTone;
  onAction: () => void;
};

export type SwipeActionsProps = ComponentProps<"div"> & {
  leadingActions?: readonly SwipeAction[];
  trailingActions?: readonly SwipeAction[];
  performsFirstActionWithFullSwipe?: boolean;
  actionWidth?: number;
  disabled?: boolean;
  onOpenChange?: (side: "leading" | "trailing" | null) => void;
  children: ReactNode;
};

type SwipeSide = "leading" | "trailing" | null;

const DRAG_SLOP = 6;
const FULL_SWIPE_RATIO = 0.55;
const SETTLE_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 36,
  mass: 0.9,
};

const TONE_STYLES: Record<SwipeActionTone, string> = {
  default:
    "bg-neutral-500 text-white hover:bg-neutral-600 dark:bg-neutral-600 dark:hover:bg-neutral-500",
  primary:
    "bg-[#007aff] text-white hover:bg-[#006be0] dark:bg-[#0a84ff] dark:hover:bg-[#1f8eff]",
  destructive:
    "bg-[#ff3b30] text-white hover:bg-[#e63329] dark:bg-[#ff453a] dark:hover:bg-[#ff5a50]",
  success:
    "bg-[#34c759] text-white hover:bg-[#2db44f] dark:bg-[#30d158] dark:hover:bg-[#3ad962]",
  warning:
    "bg-[#ff9500] text-white hover:bg-[#e68600] dark:bg-[#ff9f0a] dark:hover:bg-[#ffa924]",
};

// iOS-style asymptotic rubber-band resistance
function rubberBand(distance: number, dimension: number, constant = 0.35) {
  const abs = Math.abs(distance);
  if (abs === 0 || dimension <= 0) return 0;
  const damped = (abs * constant * dimension) / (dimension + constant * abs);
  return Math.sign(distance) * damped;
}

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  startOffset: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  lock: "none" | "horizontal" | "vertical";
  moved: boolean;
};

export function SwipeActions({
  leadingActions = [],
  trailingActions = [],
  performsFirstActionWithFullSwipe = true,
  actionWidth = 76,
  disabled = false,
  onOpenChange,
  className,
  children,
  ...props
}: SwipeActionsProps) {
  const shouldReduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationPlaybackControls | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);

  const [openSide, setOpenSide] = useState<SwipeSide>(null);
  const [fullSwipeSide, setFullSwipeSide] = useState<SwipeSide>(null);

  const x = useMotionValue(0);
  const leadingTrayWidth = useTransform(x, (v) => Math.max(0, v));
  const trailingTrayWidth = useTransform(x, (v) => Math.max(0, -v));

  const leadingWidth = leadingActions.length * actionWidth;
  const trailingWidth = trailingActions.length * actionWidth;

  const stopAnimation = useCallback(() => {
    animRef.current?.stop();
    animRef.current = null;
  }, []);

  const updateOpenSide = useCallback(
    (next: SwipeSide) => {
      setOpenSide((prev) => {
        if (prev !== next) {
          onOpenChange?.(next);
        }
        return next;
      });
    },
    [onOpenChange],
  );

  const animateTo = useCallback(
    (target: number, nextSide: SwipeSide) => {
      stopAnimation();
      setFullSwipeSide(null);
      updateOpenSide(nextSide);
      if (shouldReduceMotion) {
        x.set(target);
        return;
      }
      animRef.current = animate(x, target, SETTLE_SPRING);
    },
    [shouldReduceMotion, stopAnimation, updateOpenSide, x],
  );

  const effectiveOpenSide = disabled ? null : openSide;
  const effectiveFullSwipeSide = disabled ? null : fullSwipeSide;

  useEffect(() => {
    if (!disabled) return;
    stopAnimation();
    if (shouldReduceMotion) {
      x.set(0);
    } else {
      animRef.current = animate(x, 0, SETTLE_SPRING);
    }
  }, [disabled, shouldReduceMotion, stopAnimation, x]);

  useEffect(() => {
    return () => stopAnimation();
  }, [stopAnimation]);

  const getFullSwipeThreshold = useCallback(
    (rowWidth: number) => {
      return Math.max(rowWidth * FULL_SWIPE_RATIO, actionWidth + 24);
    },
    [actionWidth],
  );

  const mapDragOffset = useCallback(
    (rawX: number, rowWidth: number) => {
      if (rawX > 0) {
        if (leadingActions.length === 0) {
          return rubberBand(rawX, 56, 0.28);
        }
        if (performsFirstActionWithFullSwipe) {
          if (rawX <= rowWidth) return rawX;
          return rowWidth + rubberBand(rawX - rowWidth, 48, 0.25);
        }
        if (rawX <= leadingWidth) return rawX;
        return leadingWidth + rubberBand(rawX - leadingWidth, 72, 0.35);
      }
      if (rawX < 0) {
        const abs = -rawX;
        if (trailingActions.length === 0) {
          return -rubberBand(abs, 56, 0.28);
        }
        if (performsFirstActionWithFullSwipe) {
          if (abs <= rowWidth) return rawX;
          return -(rowWidth + rubberBand(abs - rowWidth, 48, 0.25));
        }
        if (abs <= trailingWidth) return rawX;
        return -(trailingWidth + rubberBand(abs - trailingWidth, 72, 0.35));
      }
      return 0;
    },
    [
      leadingActions.length,
      leadingWidth,
      performsFirstActionWithFullSwipe,
      trailingActions.length,
      trailingWidth,
    ],
  );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    if (leadingActions.length === 0 && trailingActions.length === 0) return;

    stopAnimation();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startOffset: x.get(),
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      lock: "none",
      moved: false,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (drag.lock === "none") {
      if (Math.hypot(dx, dy) < DRAG_SLOP) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.lock = "vertical";
        return;
      }
      drag.lock = "horizontal";
      drag.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    if (drag.lock !== "horizontal") return;

    const now = performance.now();
    const dt = now - drag.lastTime;
    if (dt > 0) {
      const instantVelocity = ((event.clientX - drag.lastX) / dt) * 1000;
      drag.velocity = drag.velocity * 0.4 + instantVelocity * 0.6;
      drag.lastX = event.clientX;
      drag.lastTime = now;
    }

    const rowWidth = rootRef.current?.clientWidth ?? 320;
    const nextX = mapDragOffset(drag.startOffset + dx, rowWidth);
    x.set(nextX);

    if (performsFirstActionWithFullSwipe) {
      const threshold = getFullSwipeThreshold(rowWidth);
      if (leadingActions.length > 0 && nextX >= threshold) {
        setFullSwipeSide("leading");
      } else if (trailingActions.length > 0 && nextX <= -threshold) {
        setFullSwipeSide("trailing");
      } else {
        setFullSwipeSide(null);
      }
    }
  };

  const finishDrag = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (drag.moved) {
      suppressClickRef.current = true;
    }

    if (cancelled || drag.lock !== "horizontal") {
      if (openSide === "leading") {
        animateTo(leadingWidth, "leading");
      } else if (openSide === "trailing") {
        animateTo(-trailingWidth, "trailing");
      } else {
        animateTo(0, null);
      }
      return;
    }

    const currentX = x.get();
    const rowWidth = rootRef.current?.clientWidth ?? 320;
    const threshold = getFullSwipeThreshold(rowWidth);

    if (performsFirstActionWithFullSwipe) {
      if (leadingActions.length > 0 && currentX >= threshold) {
        leadingActions[0].onAction();
        animateTo(0, null);
        return;
      }
      if (trailingActions.length > 0 && currentX <= -threshold) {
        trailingActions[0].onAction();
        animateTo(0, null);
        return;
      }
    }

    const projected = currentX + drag.velocity * 0.12;
    if (leadingActions.length > 0 && projected > leadingWidth * 0.45) {
      animateTo(leadingWidth, "leading");
    } else if (trailingActions.length > 0 && projected < -trailingWidth * 0.45) {
      animateTo(-trailingWidth, "trailing");
    } else {
      animateTo(0, null);
    }
  };

  const handleContentClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (effectiveOpenSide !== null) {
      event.preventDefault();
      event.stopPropagation();
      animateTo(0, null);
    }
  };

  const triggerAction = (action: SwipeAction) => {
    action.onAction();
    animateTo(0, null);
  };

  // place primary trailing action (index 0) on the outer right edge
  const orderedTrailing =
    trailingActions.length > 1
      ? [...trailingActions.slice(1).reverse(), trailingActions[0]]
      : trailingActions;

  return (
    <div
      ref={rootRef}
      data-slot="swipe-actions"
      data-open-side={effectiveOpenSide ?? undefined}
      data-disabled={disabled || undefined}
      className={cn(
        "relative overflow-hidden select-none",
        disabled && "opacity-60",
        className,
      )}
      {...props}
    >
      {leadingActions.length > 0 && (
        <motion.div
          data-slot="swipe-actions-leading"
          style={{ width: leadingTrayWidth }}
          className="absolute inset-y-0 left-0 flex overflow-hidden"
        >
          {leadingActions.map((action, index) => {
            const isPrimary = index === 0;
            const expanded = effectiveFullSwipeSide === "leading" && isPrimary;
            const collapsed = effectiveFullSwipeSide === "leading" && !isPrimary;
            return (
              <button
                key={action.id}
                type="button"
                disabled={disabled}
                aria-label={action.label}
                onFocus={() => {
                  if (!disabled) animateTo(leadingWidth, "leading");
                }}
                onClick={() => triggerAction(action)}
                className={cn(
                  "flex h-full min-w-0 flex-col items-center justify-center gap-1 overflow-hidden px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80",
                  shouldReduceMotion ? "transition-none" : "transition-[flex-grow,opacity] duration-150 ease-out",
                  TONE_STYLES[action.tone ?? "default"],
                  expanded ? "flex-[1_0_100%]" : collapsed ? "flex-[0_0_0px] px-0 opacity-0" : "flex-1",
                )}
              >
                {action.icon && (
                  <span aria-hidden className="flex shrink-0 items-center justify-center">
                    {action.icon}
                  </span>
                )}
                <span className="truncate whitespace-nowrap leading-none">
                  {action.label}
                </span>
              </button>
            );
          })}
        </motion.div>
      )}

      {trailingActions.length > 0 && (
        <motion.div
          data-slot="swipe-actions-trailing"
          style={{ width: trailingTrayWidth }}
          className="absolute inset-y-0 right-0 flex overflow-hidden"
        >
          {orderedTrailing.map((action) => {
            const isPrimary = action.id === trailingActions[0].id;
            const expanded = effectiveFullSwipeSide === "trailing" && isPrimary;
            const collapsed = effectiveFullSwipeSide === "trailing" && !isPrimary;
            return (
              <button
                key={action.id}
                type="button"
                disabled={disabled}
                aria-label={action.label}
                onFocus={() => {
                  if (!disabled) animateTo(-trailingWidth, "trailing");
                }}
                onClick={() => triggerAction(action)}
                className={cn(
                  "flex h-full min-w-0 flex-col items-center justify-center gap-1 overflow-hidden px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80",
                  shouldReduceMotion ? "transition-none" : "transition-[flex-grow,opacity] duration-150 ease-out",
                  TONE_STYLES[action.tone ?? "default"],
                  expanded ? "flex-[1_0_100%]" : collapsed ? "flex-[0_0_0px] px-0 opacity-0" : "flex-1",
                )}
              >
                {action.icon && (
                  <span aria-hidden className="flex shrink-0 items-center justify-center">
                    {action.icon}
                  </span>
                )}
                <span className="truncate whitespace-nowrap leading-none">
                  {action.label}
                </span>
              </button>
            );
          })}
        </motion.div>
      )}

      <motion.div
        data-slot="swipe-actions-content"
        style={{ x }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => finishDrag(event, false)}
        onPointerCancel={(event) => finishDrag(event, true)}
        onClickCapture={handleContentClickCapture}
        className={cn(
          "relative z-10 touch-pan-y bg-background",
          !disabled && "cursor-grab active:cursor-grabbing",
        )}
      >
        {children}
      </motion.div>
    </div>
  );
}

export default SwipeActions;
