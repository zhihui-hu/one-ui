"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type CheckedState = boolean | "indeterminate";

type CheckboxProps = Omit<
  React.ComponentProps<"button">,
  "onChange" | "defaultChecked"
> & {
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  onCheckedChange?: (checked: CheckedState) => void;
  name?: string;
  value?: string;
  required?: boolean;
};

const DRAW_EASE = [0.22, 1, 0.36, 1] as const;

function Checkbox({
  className,
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  name,
  value = "on",
  required,
  onClick,
  ...props
}: CheckboxProps) {
  const reduced = useReducedMotion() ?? false;
  const [uncontrolled, setUncontrolled] =
    React.useState<CheckedState>(defaultChecked);
  const isControlled = controlledChecked !== undefined;
  const checked = isControlled ? controlledChecked : uncontrolled;
  const isFilled = checked === true || checked === "indeterminate";
  const state =
    checked === "indeterminate"
      ? "indeterminate"
      : checked
        ? "checked"
        : "unchecked";

  const toggle = () => {
    if (disabled) return;
    const next: CheckedState = checked === "indeterminate" ? true : !checked;
    if (!isControlled) setUncontrolled(next);
    onCheckedChange?.(next);
  };

  return (
    <>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked === "indeterminate" ? "mixed" : checked}
        data-slot="checkbox"
        data-state={state}
        disabled={disabled}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) toggle();
        }}
        className={cn(
          "peer inline-flex size-[18px] shrink-0 items-center justify-center rounded-[6px] border border-black/15 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05),inset_0_0.5px_0_rgba(255,255,255,0.9)] outline-none motion-safe:transition-[background-color,border-color,box-shadow,transform] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-90 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground dark:border-white/15 dark:bg-[#262626] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),inset_0_0.5px_0_rgba(255,255,255,0.06)]",
          className,
        )}
        {...props}
      >
        <span
          data-slot="checkbox-indicator"
          className="grid place-content-center text-current"
        >
          <svg
            viewBox="0 0 14 14"
            fill="none"
            className="size-3.5"
            aria-hidden="true"
          >
            {checked === "indeterminate" ? (
              <motion.path
                key="minus"
                d="M3.5 7H10.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={
                  reduced ? { duration: 0 } : { duration: 0.2, ease: DRAW_EASE }
                }
              />
            ) : isFilled ? (
              <motion.path
                key="check"
                d="M3 7.3L5.7 10L11 4.2"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.24, ease: DRAW_EASE }
                }
              />
            ) : null}
          </svg>
        </span>
      </button>
      {name ? (
        <input
          type="checkbox"
          aria-hidden="true"
          tabIndex={-1}
          name={name}
          value={value}
          checked={checked === true}
          required={required}
          disabled={disabled}
          onChange={() => {}}
          className="sr-only"
        />
      ) : null}
    </>
  );
}

export { Checkbox };
export type { CheckboxProps, CheckedState };
