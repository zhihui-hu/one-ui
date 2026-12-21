"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type SwitchProps = Omit<React.ComponentProps<"button">, "onChange"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: "sm" | "default";
  name?: string;
  value?: string;
};

const SPRING = { type: "spring", stiffness: 540, damping: 32, mass: 0.7 } as const;

function Switch({
  className,
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  size = "default",
  disabled,
  name,
  value = "on",
  onClick,
  ...props
}: SwitchProps) {
  const reduced = useReducedMotion() ?? false;
  const [uncontrolled, setUncontrolled] = React.useState(defaultChecked);
  const isControlled = controlledChecked !== undefined;
  const checked = isControlled ? controlledChecked : uncontrolled;
  const state = checked ? "checked" : "unchecked";

  const toggle = () => {
    if (disabled) return;
    const next = !checked;
    if (!isControlled) setUncontrolled(next);
    onCheckedChange?.(next);
  };

  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        data-slot="switch"
        data-state={state}
        data-size={size}
        disabled={disabled}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) toggle();
        }}
        className={cn(
          "peer group/switch inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)] outline-none motion-safe:transition-colors motion-safe:duration-200 focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 data-[size=default]:h-6 data-[size=default]:w-10 data-[size=sm]:h-4.5 data-[size=sm]:w-7.5 data-[state=checked]:justify-end data-[state=checked]:bg-primary data-[state=unchecked]:justify-start data-[state=unchecked]:bg-[#E5E5EA] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)] dark:data-[state=unchecked]:bg-[#323236]",
          className,
        )}
        {...props}
      >
        <motion.span
          layout
          transition={reduced ? { duration: 0 } : SPRING}
          data-slot="switch-thumb"
          data-state={state}
          className="pointer-events-none block rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.16),0_1px_3px_rgba(0,0,0,0.1)] group-data-[size=default]/switch:size-5 group-data-[size=sm]/switch:size-3.5"
        />
      </button>
      {name ? (
        <input
          type="checkbox"
          aria-hidden="true"
          tabIndex={-1}
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={() => {}}
          className="sr-only"
        />
      ) : null}
    </>
  );
}

export { Switch };
export type { SwitchProps };
