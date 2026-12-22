"use client";

import { useState, type ComponentProps } from "react";
import { Check, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export type FilterOption = { value: string; label: string; disabled?: boolean };
export type FilterChipsProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> & {
  options: FilterOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export function FilterChips({ options, value, defaultValue = [], onValueChange, className, ...props }: FilterChipsProps) {
  const [local, setLocal] = useState(defaultValue);
  const selected = value ?? local;
  return (
    <div role="group" {...props} data-slot="filter-chips" className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option) => {
        const active = selected.includes(option.value);
        return (
          <button key={option.value} type="button" aria-pressed={active} disabled={option.disabled}
            className="group inline-flex min-h-8 min-w-0 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-45 aria-pressed:border-primary/20 aria-pressed:bg-primary/10 aria-pressed:text-primary motion-safe:transition-colors"
            onClick={() => {
              const next = active ? selected.filter((v) => v !== option.value) : [...selected, option.value];
              if (value === undefined) setLocal(next);
              onValueChange?.(next);
            }}>
            <span aria-hidden className="grid size-3.5 shrink-0 place-content-center">
              <Plus className="col-start-1 row-start-1 size-3.5 group-aria-pressed:scale-50 group-aria-pressed:rotate-90 group-aria-pressed:opacity-0 motion-safe:transition-all" />
              <Check className="col-start-1 row-start-1 size-3.5 scale-50 -rotate-90 opacity-0 group-aria-pressed:scale-100 group-aria-pressed:rotate-0 group-aria-pressed:opacity-100 motion-safe:transition-all" />
            </span>
            <span className="truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
