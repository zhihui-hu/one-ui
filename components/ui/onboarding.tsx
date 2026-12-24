"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type OnboardingStep = {
  id: string;
  title: string;
  description: string;
  badge?: string;
  media?: React.ReactNode;
};

export type OnboardingLabels = {
  skip?: string;
  back?: string;
  next?: string;
  done?: string;
};

export type OnboardingProps = Omit<React.ComponentProps<"div">, "children"> & {
  steps: readonly OnboardingStep[];
  step?: number;
  defaultStep?: number;
  onStepChange?: (index: number) => void;
  onComplete?: () => void;
  onSkip?: () => void;
  labels?: OnboardingLabels;
  showSkip?: boolean;
};

const slideVariants = {
  initial: (direction: number) => ({
    x: direction >= 0 ? 32 : -32,
    opacity: 0,
  }),
  active: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -32 : 32,
    opacity: 0,
  }),
};

const reducedVariants = {
  initial: { opacity: 0 },
  active: { opacity: 1 },
  exit: { opacity: 0 },
};

export function Onboarding({
  steps,
  step,
  defaultStep = 0,
  onStepChange,
  onComplete,
  onSkip,
  labels,
  showSkip = true,
  className,
  ...props
}: OnboardingProps) {
  const reduced = Boolean(useReducedMotion());
  const [internalStep, setInternalStep] = React.useState(defaultStep);
  const count = steps.length;
  const currentIndex = count > 0 ? Math.min(count - 1, Math.max(0, step ?? internalStep)) : 0;
  const current = steps[currentIndex];

  const [direction, setDirection] = React.useState(1);
  const prevIndexRef = React.useRef(currentIndex);

  React.useEffect(() => {
    if (prevIndexRef.current !== currentIndex) {
      setDirection(currentIndex > prevIndexRef.current ? 1 : -1);
      prevIndexRef.current = currentIndex;
    }
  }, [currentIndex]);

  const goTo = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= count || nextIndex === currentIndex) return;
    setDirection(nextIndex > currentIndex ? 1 : -1);
    prevIndexRef.current = nextIndex;
    if (step === undefined) setInternalStep(nextIndex);
    onStepChange?.(nextIndex);
  };

  const isFirst = currentIndex === 0;
  const isLast = currentIndex === count - 1;

  const text = {
    skip: labels?.skip ?? "Skip",
    back: labels?.back ?? "Back",
    next: labels?.next ?? "Next",
    done: labels?.done ?? "Done",
  };

  const transition = reduced
    ? { duration: 0 }
    : { type: "spring" as const, bounce: 0.14, duration: 0.38 };

  if (!current) return null;

  return (
    <div
      {...props}
      data-slot="onboarding"
      className={cn(
        "flex w-full max-w-md flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-sm",
        className,
      )}
    >
      {current.media !== undefined && (
        <div className="relative overflow-hidden border-b border-border bg-muted/40">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={current.id}
              custom={direction}
              variants={reduced ? reducedVariants : slideVariants}
              initial="initial"
              animate="active"
              exit="exit"
              transition={transition}
              className="flex min-h-40 items-center justify-center p-6"
            >
              {current.media}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Onboarding steps">
            {steps.map((item, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-current={active ? "step" : undefined}
                  aria-label={`Step ${idx + 1}: ${item.title}`}
                  onClick={() => goTo(idx)}
                  className={cn(
                    "h-1.5 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-all motion-safe:duration-200",
                    active
                      ? "w-6 bg-foreground"
                      : idx < currentIndex
                        ? "w-2 bg-foreground/40 hover:bg-foreground/60"
                        : "w-2 bg-border hover:bg-muted-foreground/50",
                  )}
                />
              );
            })}
          </div>

          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {currentIndex + 1} / {count}
          </span>
        </div>

        <div className="relative min-h-20 overflow-hidden">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={current.id}
              custom={direction}
              variants={reduced ? reducedVariants : slideVariants}
              initial="initial"
              animate="active"
              exit="exit"
              transition={transition}
              className="flex flex-col gap-1.5"
            >
              {current.badge && (
                <span className="w-fit rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
                  {current.badge}
                </span>
              )}
              <h3 className="card-title text-foreground">{current.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {current.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div>
            {showSkip && !isLast && (
              <button
                type="button"
                onClick={() => onSkip?.()}
                className="inline-flex h-8 cursor-pointer items-center rounded-lg px-2.5 text-xs font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-colors"
              >
                {text.skip}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => goTo(currentIndex - 1)}
                className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-colors"
              >
                {text.back}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onComplete?.();
                else goTo(currentIndex + 1);
              }}
              className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground outline-none hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-colors"
            >
              {isLast ? text.done : text.next}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
