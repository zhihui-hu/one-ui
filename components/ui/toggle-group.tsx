"use client";

import * as React from "react";
import { type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { toggleVariants } from "@/components/ui/toggle";

type ToggleGroupContextValue = VariantProps<typeof toggleVariants> & {
  values: string[];
  toggle: (value: string) => void;
  disabled?: boolean;
};

const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({
  size: "default",
  variant: "default",
  values: [],
  toggle: () => {},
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
        "group/toggle-group flex w-fit items-center rounded-md data-[variant=outline]:shadow-2xs",
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider
        value={{ variant, size, values, toggle, disabled }}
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
          variant: ctx.variant || variant,
          size: ctx.size || size,
        }),
        "w-auto min-w-0 shrink-0 px-3 focus:z-10 focus-visible:z-10 first:rounded-l-md last:rounded-r-md data-[variant=outline]:rounded-none data-[variant=outline]:border-l-0 data-[variant=outline]:first:rounded-l-md data-[variant=outline]:first:border-l data-[variant=outline]:last:rounded-r-md",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export { ToggleGroup, ToggleGroupItem };
