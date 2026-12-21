"use client";

import * as React from "react";
import { CheckIcon, MinusIcon } from "lucide-react";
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
  const [uncontrolled, setUncontrolled] =
    React.useState<CheckedState>(defaultChecked);
  const isControlled = controlledChecked !== undefined;
  const checked = isControlled ? controlledChecked : uncontrolled;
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
          "peer inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input shadow-2xs outline-none motion-safe:transition-[color,background-color,border-color,box-shadow,transform] motion-safe:duration-150 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-90 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground dark:bg-input/30 dark:aria-invalid:ring-destructive/40 dark:data-[state=checked]:bg-primary",
          className,
        )}
        {...props}
      >
        <span
          data-slot="checkbox-indicator"
          className="grid place-content-center text-current"
        >
          {checked === "indeterminate" ? (
            <MinusIcon className="t-check-pop size-3.5" />
          ) : checked ? (
            <CheckIcon className="t-check-pop size-3.5" />
          ) : null}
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
