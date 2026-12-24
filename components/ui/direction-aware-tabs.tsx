"use client";

import * as React from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type DirectionAwareTab = {
  id: string;
  label: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
};

export type DirectionAwareTabsProps = Omit<React.ComponentProps<"div">, "children"> & {
  tabs: readonly DirectionAwareTab[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  listClassName?: string;
  panelClassName?: string;
};

const panelVariants = {
  initial: (direction: number) => ({
    x: direction >= 0 ? 48 : -48,
    opacity: 0,
    filter: "blur(3px)",
  }),
  active: {
    x: 0,
    opacity: 1,
    filter: "blur(0px)",
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -48 : 48,
    opacity: 0,
    filter: "blur(3px)",
  }),
};

const reducedVariants = {
  initial: { opacity: 0 },
  active: { opacity: 1 },
  exit: { opacity: 0 },
};

export function DirectionAwareTabs({
  tabs,
  value,
  defaultValue,
  onValueChange,
  className,
  listClassName,
  panelClassName,
  ...props
}: DirectionAwareTabsProps) {
  const reduced = useReducedMotion();
  const baseId = React.useId();
  const firstEnabled = tabs.find((tab) => !tab.disabled)?.id ?? tabs[0]?.id ?? "";
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? firstEnabled);
  const activeId = value ?? internalValue;
  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === activeId),
  );
  const activeTab = tabs[activeIndex];

  const [direction, setDirection] = React.useState(1);
  const prevIndexRef = React.useRef(activeIndex);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState<number | "auto">("auto");

  React.useEffect(() => {
    if (prevIndexRef.current !== activeIndex) {
      setDirection(activeIndex > prevIndexRef.current ? 1 : -1);
      prevIndexRef.current = activeIndex;
    }
  }, [activeIndex]);

  React.useEffect(() => {
    const node = contentRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const update = () => {
      const next = node.getBoundingClientRect().height;
      if (next > 0) setHeight(next);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [activeId]);

  const selectTab = (nextId: string) => {
    if (nextId === activeId) return;
    const nextIndex = tabs.findIndex((tab) => tab.id === nextId);
    if (nextIndex < 0 || tabs[nextIndex]?.disabled) return;
    setDirection(nextIndex > activeIndex ? 1 : -1);
    prevIndexRef.current = nextIndex;
    if (value === undefined) setInternalValue(nextId);
    onValueChange?.(nextId);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const enabledIndices = tabs
      .map((tab, idx) => (tab.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);
    if (enabledIndices.length === 0) return;

    const pos = enabledIndices.indexOf(activeIndex);
    let nextPos = pos;

    if (event.key === "ArrowRight") nextPos = (pos + 1) % enabledIndices.length;
    else if (event.key === "ArrowLeft") nextPos = (pos - 1 + enabledIndices.length) % enabledIndices.length;
    else if (event.key === "Home") nextPos = 0;
    else if (event.key === "End") nextPos = enabledIndices.length - 1;
    else return;

    event.preventDefault();
    const targetTab = tabs[enabledIndices[nextPos]];
    if (!targetTab) return;
    selectTab(targetTab.id);
    const btn = event.currentTarget.querySelector<HTMLButtonElement>(
      `button[id="${CSS.escape(`${baseId}-tab-${targetTab.id}`)}"]`,
    );
    btn?.focus();
  };

  const transition = reduced
    ? { duration: 0 }
    : { type: "spring" as const, bounce: 0.16, duration: 0.42 };

  return (
    <MotionConfig transition={transition}>
      <div
        {...props}
        data-slot="direction-aware-tabs"
        className={cn("flex w-full flex-col gap-3", className)}
      >
        <div
          role="tablist"
          aria-orientation="horizontal"
          onKeyDown={handleKeyDown}
          className={cn(
            "relative inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border bg-muted/70 p-1 no-scrollbar",
            listClassName,
          )}
        >
          {tabs.map((tab) => {
            const selected = tab.id === activeTab?.id;
            return (
              <button
                key={tab.id}
                id={`${baseId}-tab-${tab.id}`}
                type="button"
                role="tab"
                disabled={tab.disabled}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTab(tab.id)}
                className={cn(
                  "relative z-10 inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full px-3.5 text-xs font-medium whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 motion-safe:transition-colors",
                  selected
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId={`${baseId}-pill`}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-full bg-background shadow-xs ring-1 ring-black/5 dark:ring-white/10"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        <motion.div
          animate={{ height }}
          transition={reduced ? { duration: 0 } : { type: "spring", bounce: 0.12, duration: 0.36 }}
          className={cn(
            "relative overflow-hidden rounded-2xl border border-border bg-background",
            panelClassName,
          )}
        >
          <div ref={contentRef}>
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              {activeTab && (
                <motion.div
                  key={activeTab.id}
                  id={`${baseId}-panel-${activeTab.id}`}
                  role="tabpanel"
                  aria-labelledby={`${baseId}-tab-${activeTab.id}`}
                  custom={direction}
                  variants={reduced ? reducedVariants : panelVariants}
                  initial="initial"
                  animate="active"
                  exit="exit"
                  className="p-4"
                >
                  {activeTab.content}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
