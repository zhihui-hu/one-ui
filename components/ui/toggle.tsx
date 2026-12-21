"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap outline-none motion-safe:transition-[color,background-color,box-shadow,transform] motion-safe:duration-150 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-[0.96] hover:bg-muted hover:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline:
          "border border-input bg-transparent shadow-2xs hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-9 min-w-9 px-2",
        sm: "h-8 min-w-8 px-1.5",
        lg: "h-10 min-w-10 px-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ToggleProps = React.ComponentProps<"button"> &
  VariantProps<typeof toggleVariants> & {
    pressed?: boolean;
    defaultPressed?: boolean;
    onPressedChange?: (pressed: boolean) => void;
  };

function Toggle({
  className,
  variant,
  size,
  pressed: controlledPressed,
  defaultPressed = false,
  onPressedChange,
  onClick,
  ...props
}: ToggleProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultPressed);
  const isControlled = controlledPressed !== undefined;
  const pressed = isControlled ? controlledPressed : uncontrolled;

  return (
    <button
      type="button"
      aria-pressed={pressed}
      data-slot="toggle"
      data-state={pressed ? "on" : "off"}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          const next = !pressed;
          if (!isControlled) setUncontrolled(next);
          onPressedChange?.(next);
        }
      }}
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  );
}

type ToggleGroupContextValue = VariantProps<typeof toggleVariants> & {
  values: string[];
  toggle: (value: string) => void;
  disabled?: boolean;
  type: "single" | "multiple";
  layoutId: string;
};

const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({
  size: "default",
  variant: "default",
  values: [],
  toggle: () => {},
  type: "single",
  layoutId: "",
});

type ToggleGroupProps = React.ComponentProps<"div"> &
  VariantProps<typeof toggleVariants> & {
    type?: "single" | "multiple";
    value?: string | string[];
    defaultValue?: string | string[];
    onValueChange?: (value: string | string[]) => void;
    disabled?: boolean;
  };

function normalize(val?: string | string[]) {
  if (val === undefined) return [];
  return Array.isArray(val) ? val : val ? [val] : [];
}

function ToggleGroup({
  className,
  variant = "default",
  size = "default",
  type = "single",
  value: controlledValue,
  defaultValue,
  onValueChange,
  disabled,
  children,
  ...props
}: ToggleGroupProps) {
  const [uncontrolled, setUncontrolled] = React.useState<string[]>(() =>
    normalize(defaultValue),
  );
  const isControlled = controlledValue !== undefined;
  const values = isControlled ? normalize(controlledValue) : uncontrolled;
  const layoutId = React.useId();

  const toggle = React.useCallback(
    (item: string) => {
      if (disabled) return;
      const isOn = values.includes(item);
      const next =
        type === "multiple"
          ? isOn
            ? values.filter((v) => v !== item)
            : [...values, item]
          : isOn
            ? []
            : [item];
      if (!isControlled) setUncontrolled(next);
      onValueChange?.(type === "multiple" ? next : (next[0] ?? ""));
    },
    [disabled, values, type, isControlled, onValueChange],
  );

  return (
    <div
      role="group"
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      className={cn(
        "group/toggle-group inline-flex w-fit items-center gap-0.5 rounded-xl bg-[#F4F4F9] p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#262626] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.3)]",
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider
        value={{ variant, size, values, toggle, disabled, type, layoutId }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </div>
  );
}

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  value,
  disabled,
  onClick,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof toggleVariants> & {
    value: string;
  }) {
  const reduced = useReducedMotion() ?? false;
  const ctx = React.useContext(ToggleGroupContext);
  const pressed = ctx.values.includes(value);
  const isDisabled = disabled ?? ctx.disabled;

  return (
    <button
      type="button"
      aria-pressed={pressed}
      data-slot="toggle-group-item"
      data-state={pressed ? "on" : "off"}
      data-variant={ctx.variant || variant}
      data-size={ctx.size || size}
      disabled={isDisabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !isDisabled) ctx.toggle(value);
      }}
      className={cn(
        toggleVariants({
          variant: "default",
          size: ctx.size || size,
        }),
        "relative w-auto min-w-0 shrink-0 rounded-lg px-3 data-[state=on]:bg-transparent data-[state=on]:text-foreground focus:z-10 focus-visible:z-10",
        className,
      )}
      {...props}
    >
      {pressed ? (
        <motion.span
          layoutId={ctx.type === "single" ? `tg-pill-${ctx.layoutId}` : undefined}
          transition={
            reduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 500, damping: 35 }
          }
          className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.08)] dark:bg-[#3A3A3E] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {children}
      </span>
    </button>
  );
}

export { Toggle, toggleVariants, ToggleGroup, ToggleGroupItem };
export type { ToggleProps };
