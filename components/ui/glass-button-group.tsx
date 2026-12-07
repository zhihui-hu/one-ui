"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { GlassLayer } from "@/components/liquid-glass/glass-layer";
import { cn } from "@/lib/utils";

export type GlassButtonGroupItem = {
  id: string;
  label: ReactNode;
  ariaLabel?: string;
  onClick?: ComponentProps<"button">["onClick"];
  pressed?: boolean;
  disabled?: boolean;
};

export type GlassButtonGroupProps = Omit<ComponentProps<"div">, "children"> & {
  label: string;
  items: readonly GlassButtonGroupItem[];
  orientation?: "horizontal" | "vertical";
  material?: "clear" | "tinted";
  glass?: boolean;
};

export function GlassButtonGroup({
  label,
  items,
  orientation = "horizontal",
  material = "tinted",
  glass = true,
  className,
  onKeyDown,
  ...props
}: GlassButtonGroupProps) {
  const [focused, setFocused] = useState<string>();
  const tabStop = items.find((item) => item.id === focused && !item.disabled) ?? items.find((item) => !item.disabled);
  const vertical = orientation === "vertical";

  return (
    <div
      {...props}
      aria-label={label}
      aria-orientation={orientation}
      data-glass-host=""
      data-slot="glass-button-group"
      role="toolbar"
      className={cn(
        "relative isolate inline-flex max-w-full rounded-2xl border border-border p-1 text-foreground",
        material === "clear" ? "bg-background/75 backdrop-blur-sm" : "bg-background",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;

        const current = event.target;
        if (!(current instanceof HTMLButtonElement)) return;
        const buttons = Array.from(
          event.currentTarget.querySelectorAll<HTMLButtonElement>(
            'button[data-slot="glass-button-group-item"]:not(:disabled)',
          ),
        );
        const index = buttons.indexOf(current);
        if (index === -1) return;

        const rtl = !vertical && getComputedStyle(event.currentTarget).direction === "rtl";
        const previous = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
        const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
        let target: HTMLButtonElement | undefined;
        if (event.key === previous) target = buttons[(index - 1 + buttons.length) % buttons.length];
        else if (event.key === next) target = buttons[(index + 1) % buttons.length];
        else if (event.key === "Home") target = buttons[0];
        else if (event.key === "End") target = buttons.at(-1);
        if (!target) return;

        event.preventDefault();
        target.focus();
      }}
    >
      {glass && <GlassLayer material={material} blur={3} tint={0.75} pull={false} />}
      <div className={cn("flex min-w-0 gap-0.5", vertical ? "flex-col" : "flex-wrap")}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.ariaLabel}
            aria-pressed={item.pressed}
            disabled={item.disabled}
            tabIndex={item.id === tabStop?.id ? 0 : -1}
            data-slot="glass-button-group-item"
            onFocus={() => setFocused(item.id)}
            onClick={item.onClick}
            className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-xl px-2.5 text-sm font-medium outline-none hover:bg-foreground/8 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground/12 disabled:opacity-40"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
