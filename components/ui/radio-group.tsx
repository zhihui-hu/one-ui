"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type RadioGroupContextValue = {
  value?: string;
  name?: string;
  disabled?: boolean;
  onValueChange: (value: string) => void;
};

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(
  null,
);

type RadioGroupProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
};

function RadioGroup({
  className,
  value: controlledValue,
  defaultValue,
  onValueChange,
  name,
  disabled,
  ...props
}: RadioGroupProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolled;
  const groupRef = React.useRef<HTMLDivElement>(null);

  const handleChange = React.useCallback(
    (next: string) => {
      if (!isControlled) setUncontrolled(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      e.key !== "ArrowDown" &&
      e.key !== "ArrowRight" &&
      e.key !== "ArrowUp" &&
      e.key !== "ArrowLeft"
    ) {
      return;
    }
    const items = Array.from(
      groupRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="radio"]:not(:disabled)',
      ) ?? [],
    );
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    e.preventDefault();
    const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    const nextItem = items[(index + delta + items.length) % items.length];
    nextItem.focus();
    const nextValue = nextItem.getAttribute("data-value");
    if (nextValue !== null) handleChange(nextValue);
  };

  return (
    <RadioGroupContext.Provider
      value={{ value, name, disabled, onValueChange: handleChange }}
    >
      <div
        ref={groupRef}
        role="radiogroup"
        data-slot="radio-group"
        onKeyDown={handleKeyDown}
        className={cn("grid gap-3", className)}
        {...props}
      />
    </RadioGroupContext.Provider>
  );
}

type RadioGroupItemProps = Omit<React.ComponentProps<"button">, "value"> & {
  value: string;
};

function RadioGroupItem({
  className,
  value,
  disabled,
  onClick,
  ...props
}: RadioGroupItemProps) {
  const reduced = useReducedMotion() ?? false;
  const ctx = React.useContext(RadioGroupContext);
  const isDisabled = disabled ?? ctx?.disabled;
  const checked = ctx?.value === value;

  return (
    <>
      <button
        type="button"
        role="radio"
        aria-checked={checked}
        data-slot="radio-group-item"
        data-state={checked ? "checked" : "unchecked"}
        data-value={value}
        disabled={isDisabled}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented && !isDisabled) ctx?.onValueChange(value);
        }}
        className={cn(
          "relative grid aspect-square size-[18px] shrink-0 place-items-center rounded-full border border-black/15 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05),inset_0_0.5px_0_rgba(255,255,255,0.9)] outline-none motion-safe:transition-[border-color,background-color,box-shadow,transform] motion-safe:duration-200 motion-safe:active:scale-90 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary dark:border-white/15 dark:bg-[#262626]",
          className,
        )}
        {...props}
      >
        <AnimatePresence initial={false}>
          {checked ? (
            <motion.span
              key="dot"
              data-slot="radio-group-indicator"
              initial={reduced ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduced ? undefined : { scale: 0, opacity: 0 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 560, damping: 26 }
              }
              className="size-2 rounded-full bg-white shadow-2xs"
            />
          ) : null}
        </AnimatePresence>
      </button>
      {ctx?.name ? (
        <input
          type="radio"
          aria-hidden="true"
          tabIndex={-1}
          name={ctx.name}
          value={value}
          checked={checked}
          disabled={isDisabled}
          onChange={() => {}}
          className="sr-only"
        />
      ) : null}
    </>
  );
}

export { RadioGroup, RadioGroupItem };
