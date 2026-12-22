"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Card } from "@/components/ui/card";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { useChartCursor } from "@/lib/use-chart-cursor";
import { cn } from "@/lib/utils";

const series = {
  month: [
    [248, 300], [312, 330], [372, 360], [340, 380], [422, 405], [506, 444],
    [492, 482], [475, 508], [580, 534], [632, 572], [598, 610], [710, 658],
  ],
  week: [[84, 90], [110, 98], [96, 101], [124, 112], [156, 148], [188, 174], [202, 182]],
};

export default function ComposedChartBlock({ isZh = false }: { isZh?: boolean }) {
  const [period, setPeriod] = useState<keyof typeof series>("month");
  const [showPlan, setShowPlan] = useState(true);
  const reduced = useReducedMotion();
  const data = series[period];
  const orders = isZh ? "订单量" : "Orders";
  const plan = isZh ? "目标" : "Target";
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dates = data.map((_, index) => period === "month"
    ? (isZh ? (index + 1) + "月" : months[index])
    : "6/" + (index + 1),
  );
  const { index, cursor, reset } = useChartCursor(
    data.map(([actual, target], i) => dates[i] + ", " + orders + " " + actual + (showPlan ? ", " + plan + " " + target : "")),
    isZh ? "订单量与目标" : "Orders and target",
  );
  const [actual, target] = data[index];
  const max = Math.ceil(Math.max(...data.flat()) / 100) * 100;
  const x = (i: number) => 100 * (i + 0.5) / data.length;
  const y = (n: number) => 100 * (1 - n / max);
  const delta = actual - target;
  const trend = data.map(([, n], i) => x(i) + "," + y(n)).join(" ");

  return (
    <Card cornerRadius={26} className="mx-auto w-full max-w-xl" style={{ padding: "1.35rem", gap: 0 }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold tracking-tight">{isZh ? "订单目标完成情况" : "Orders against plan"}</h3>
        <GlassTabs<keyof typeof series>
          aria-label={isZh ? "统计周期" : "Time range"}
          size="sm"
          value={period}
          onValueChange={(next) => { reset(); setPeriod(next); }}
          options={[
            { value: "week", label: isZh ? "按天" : "Daily" },
            { value: "month", label: isZh ? "按月" : "Monthly" },
          ]}
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-3">
        <AnimatedCounter value={actual} duration={0.24} stagger={8} className="text-3xl font-semibold tracking-tight" />
        <span className="text-xs tabular-nums text-muted-foreground">{dates[index]} · {orders}</span>
        {showPlan && (
          <output className={cn("ml-auto rounded-md px-2 py-1 text-xs font-medium tabular-nums", delta < 0 ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300")}>
            {delta >= 0 ? "+" : ""}{delta} {isZh ? "较目标" : "vs plan"}
          </output>
        )}
      </div>
      <div {...cursor} className="relative mt-5 h-44 cursor-crosshair touch-pan-y rounded-md outline-none select-none focus-visible:ring-2 focus-visible:ring-ring">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 bottom-6">
          {[0, 25, 50, 75, 100].map((level) => (
            <span key={level} style={{ top: level + "%" }} className="absolute inset-x-0 border-t border-dashed border-border" />
          ))}
          <div className="absolute inset-0 flex">
            {data.map(([n], i) => (
              <span key={i} className="relative flex flex-1 items-end justify-center">
                <motion.span
                  initial={false}
                  animate={{ height: (100 - y(n)) + "%" }}
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 290, damping: 30 }}
                  className={cn("w-[65%] max-w-9 rounded-t-md bg-blue-500 motion-safe:transition-opacity", index !== i && "opacity-35")}
                />
                <span className={cn("absolute top-full mt-2 text-[10px] tabular-nums", index !== i && "text-muted-foreground", data.length > 8 && i % 2 === 1 && i !== index && "@max-sm:hidden")}>
                  {dates[i]}
                </span>
              </span>
            ))}
          </div>
          <span className="absolute inset-y-0 border-l border-dashed border-foreground/35" style={{ left: x(index) + "%" }} />
          {showPlan && (
            <>
              <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <polyline points={trend} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="absolute size-3 -translate-1/2 rounded-full border-2 border-background bg-foreground shadow-sm" style={{ left: x(index) + "%", top: y(target) + "%" }} />
            </>
          )}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs tabular-nums">
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-blue-500" />{orders} {actual}</span>
        <button type="button" aria-pressed={showPlan} onClick={() => setShowPlan(!showPlan)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 hover:bg-muted aria-[pressed=false]:text-muted-foreground aria-[pressed=false]:line-through">
          <span className="h-[2px] w-3 rounded-full bg-current" />{plan} {target}
        </button>
      </div>
    </Card>
  );
}
