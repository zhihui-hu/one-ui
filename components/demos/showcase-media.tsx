"use client";

import { useState, type ComponentType } from "react";
import { AudioLevel } from "@/components/ui/audio-level";
import { GlassSlider } from "@/components/ui/glass-slider";
import { Switch } from "@/components/ui/switch";

function AudioLevelDemo({ isZh = false }: { isZh?: boolean }) {
  const [level, setLevel] = useState(70);
  const [pulse, setPulse] = useState(true);
  const label = isZh ? "输入强度" : "Input level";
  const speechLabel = isZh ? "模拟发言" : "Simulate speech";

  return (
    <div className="flex w-full max-w-72 flex-col items-center gap-5 rounded-[24px] bg-background p-6 shadow-sm ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08]">
      <AudioLevel
        level={level / 100}
        pulse={pulse}
        bars={9}
        className="h-16 w-24 text-primary"
        aria-label={label}
      />

      <div className="flex w-full flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">{label}</span>
          <span className="font-mono font-medium tabular-nums text-foreground">
            {level}%
          </span>
        </div>
        <GlassSlider
          aria-label={label}
          min={0}
          max={100}
          step={1}
          value={level}
          onValueChange={setLevel}
        />
      </div>

      <div className="flex w-full items-center justify-between border-t border-border/60 pt-4 text-xs">
        <span className="font-medium text-foreground">{speechLabel}</span>
        <Switch
          size="sm"
          aria-label={speechLabel}
          checked={pulse}
          onCheckedChange={setPulse}
        />
      </div>
    </div>
  );
}

export const demos: Record<string, ComponentType<{ isZh?: boolean }>> = {
  "audio-level": AudioLevelDemo,
};
