"use client";

import {
  useCallback,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import { GlassLayer } from "./glass-layer";

type SwitchSize = "sm" | "md" | "lg";

const dimensions: Record<
  SwitchSize,
  { trackW: number; trackH: number; thumbW: number; thumbH: number; stretchW: number; pad: number }
> = {
  sm: { trackW: 44, trackH: 26, thumbW: 24, thumbH: 20, stretchW: 29, pad: 3 },
  md: { trackW: 56, trackH: 32, thumbW: 32, thumbH: 26, stretchW: 38, pad: 3 },
  lg: { trackW: 66, trackH: 38, thumbW: 38, thumbH: 30, stretchW: 45, pad: 4 },
};

export type GlassSwitchProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: SwitchSize;
  tintColor?: string;
  name?: string;
  value?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange">;

export function GlassSwitch({
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  size = "md",
  tintColor = "#34C759",
  disabled = false,
  name,
  value = "on",
  className,
  onClick,
  onKeyDown,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  type = "button",
  ...rest
}: GlassSwitchProps) {
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);
  const [pressed, setPressed] = useState(false);
  const reduced = useReducedMotion();

  const checked = controlledChecked ?? uncontrolledChecked;
  const d = dimensions[size];
  const currentThumbW = pressed && !disabled && !reduced ? d.stretchW : d.thumbW;
  const thumbX = checked ? d.trackW - d.pad - currentThumbW : d.pad;

  const toggle = useCallback(() => {
    if (disabled) return;
    const next = !checked;
    if (controlledChecked === undefined) {
      setUncontrolledChecked(next);
    }
    onCheckedChange?.(next);
  }, [checked, controlledChecked, disabled, onCheckedChange]);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    toggle();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    if (event.key === "Enter") {
      event.preventDefault();
      toggle();
    }
  };

  return (
    <button
      type={type}
      role="switch"
      aria-checked={checked}
      data-slot="glass-switch"
      data-state={checked ? "checked" : "unchecked"}
      data-glass-host=""
      disabled={disabled}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!disabled) setPressed(true);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        setPressed(false);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setPressed(false);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        setPressed(false);
      }}
      style={{ width: d.trackW, height: d.trackH }}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-black/10 bg-black/14 backdrop-blur-md transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/18 dark:bg-white/16",
        className,
      )}
      {...rest}
    >
      <GlassLayer material="clear" tint={checked ? 0.2 : 0.4} blur={4} swell={false} />
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ opacity: checked ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
        style={{ backgroundColor: tintColor }}
        className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_1px_2px_rgba(0,0,0,0.16)]"
      />
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{
          x: thumbX,
          width: currentThumbW,
          scaleY: pressed && !disabled && !reduced ? 0.94 : 1,
        }}
        transition={
          reduced
            ? { duration: 0 }
            : { type: "spring", stiffness: 520, damping: 32, mass: 0.7 }
        }
        style={{ height: d.thumbH }}
        className={cn(
          "pointer-events-none relative z-10 rounded-full transition-colors",
          pressed && !disabled
            ? "bg-white/75 shadow-[0_3px_12px_rgba(0,0,0,0.22),inset_0_1px_1px_rgba(255,255,255,0.95)] ring-1 ring-white/80 backdrop-blur-sm"
            : "bg-white/95 shadow-[0_2px_8px_rgba(0,0,0,0.18),inset_0_1px_0.5px_rgba(255,255,255,1)] ring-1 ring-black/6",
        )}
      />
      {name && (
        <input
          type="checkbox"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          readOnly
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />
      )}
    </button>
  );
}
