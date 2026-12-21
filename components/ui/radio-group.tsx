"use client";

import * as React from "react";
import { CircleIcon } from "lucide-react";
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
          "relative aspect-square size-4 shrink-0 rounded-full border border-input text-primary shadow-2xs outline-none motion-safe:transition-[color,border-color,box-shadow,transform] motion-safe:duration-150 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-90 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:ring-destructive/40",
          className,
        )}
        {...props}
      >
        {checked ? (
          <span
            data-slot="radio-group-indicator"
            className="flex items-center justify-center"
          >
            <CircleIcon className="t-check-pop size-2 fill-primary text-primary" />
          </span>
        ) : null}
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
