"use client";

import { useState } from "react";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Card } from "@/components/ui/card";
import { TickSlider } from "@/components/ui/tick-slider";

export default function WakeSliderBlock({ isZh = false }: { isZh?: boolean }) {
  const [value, setValue] = useState(78);

  return (
    <Card cornerRadius={28} className="mx-auto w-full max-w-[420px]" style={{ padding: "1.5rem", gap: "0" }}>
      <div className="flex items-baseline justify-between">
        <div>
          <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
            {isZh ? "指针拖尾滑块" : "Wake slider"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {isZh ? "滑动刻度感受波浪弹起" : "Scrub across ticks to feel the wake"}
          </p>
        </div>
        <span className="inline-flex items-baseline font-mono text-2xl font-semibold tabular-nums tracking-tight text-foreground">
          <AnimatedCounter value={value} />
          <span className="ml-0.5 text-sm font-normal text-muted-foreground">%</span>
        </span>
      </div>

      <TickSlider
        className="mt-6"
        aria-label={isZh ? "强度滑块" : "Intensity slider"}
        aria-valuetext={value + "%"}
        value={value}
        onValueChange={setValue}
      />
      <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums text-muted-foreground">
        <span>0</span>
        <span>50</span>
        <span>100</span>
      </div>
    </Card>
  );
}
