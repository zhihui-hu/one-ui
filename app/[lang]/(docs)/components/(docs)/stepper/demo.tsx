"use client";

import { useState } from "react";
import { Stepper, type StepperVariant } from "@/components/ui/stepper";
import { cn } from "@/lib/utils";

const VARIANTS: StepperVariant[] = ["default", "glass"];

export default function Demo() {
  const [value, setValue] = useState(12);
  const [wraps, setWraps] = useState(false);
  const [variant, setVariant] = useState<StepperVariant>("default");

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-5 py-8">
      <div
        className={cn(
          "relative flex w-full max-w-xs flex-col items-center gap-5 overflow-hidden rounded-3xl px-6 py-8 transition-colors",
          variant === "glass"
            ? "bg-gradient-to-br from-sky-500/20 via-indigo-500/15 to-rose-500/20 ring-1 ring-black/[0.06] dark:from-sky-500/25 dark:via-indigo-500/20 dark:to-fuchsia-500/25 dark:ring-white/[0.1]"
            : "bg-secondary/60 ring-1 ring-black/[0.05] dark:ring-white/[0.08]",
        )}
      >
        <div className="text-center">
          <p className="text-xs font-medium text-muted-foreground">Quantity</p>
          <p className="mt-1 font-mono text-5xl font-semibold tracking-tight text-foreground tabular-nums">
            {value}
          </p>
        </div>

        <Stepper
          value={value}
          onValueChange={setValue}
          min={0}
          max={25}
          step={1}
          wraps={wraps}
          variant={variant}
          size="lg"
          aria-label="Quantity"
        />

        <p className="text-xs text-muted-foreground">
          Hold minus or plus to autorepeat (0 to 25)
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
        <div className="inline-flex items-center rounded-full bg-secondary p-0.5">
          {VARIANTS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setVariant(option)}
              className={cn(
                "cursor-pointer rounded-full px-2.5 py-1 font-medium capitalize transition-colors",
                variant === option
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setWraps((prev) => !prev)}
          className={cn(
            "cursor-pointer rounded-full px-3 py-1.5 font-medium transition-colors",
            wraps
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-muted-foreground hover:text-foreground",
          )}
        >
          Wraps: {wraps ? "On" : "Off"}
        </button>
      </div>
    </div>
  );
}
