"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { Stepper, type StepperVariant } from "@/components/ui/stepper";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export default function Demo() {
  const zh = useI18n().lang === "zh";
  const quantity = zh ? "数量" : "Quantity";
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
          <p className="text-xs font-medium text-muted-foreground">{quantity}</p>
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
          aria-label={quantity}
        />

        <p className="text-xs text-muted-foreground">
          {zh ? "长按加减按钮可连续调整（0 到 25）" : "Hold minus or plus to autorepeat (0 to 25)"}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
        <GlassTabs<StepperVariant>
          aria-label={zh ? "步进器样式" : "Stepper style"}
          size="sm"
          value={variant}
          onValueChange={setVariant}
          options={[
            { value: "default", label: zh ? "默认" : "Default" },
            { value: "glass", label: zh ? "玻璃" : "Glass" },
          ]}
        />
        <Switch
          size="sm"
          label={zh ? "循环计数" : "Wraps"}
          checked={wraps}
          onCheckedChange={setWraps}
        />
      </div>
    </div>
  );
}
