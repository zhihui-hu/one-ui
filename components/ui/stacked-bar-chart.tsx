"use client";

import type { ComponentProps } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useChartCursor } from "@/lib/use-chart-cursor";
import { cn } from "@/lib/utils";

export type BarSeries = { label: string; color: string };
export type StackedBarPoint = { label: string; values: readonly number[]; comparison?: number };
export type StackedBarChartProps = Omit<ComponentProps<"div">, "children"> & {
  data: readonly StackedBarPoint[];
  series: readonly BarSeries[];
  comparison?: BarSeries;
  formatValue?: (value: number) => string;
  sound?: boolean;
};

const format = (n: number) => n.toLocaleString("en-US");
const positive = (n = 0) => Number.isFinite(n) ? Math.max(0, n) : 0;

export function StackedBarChart({
  data,
  series,
  comparison,
  formatValue = format,
  sound = true,
  className,
  "aria-label": label = "Stacked bars",
  ...props
}: StackedBarChartProps) {
  const reduced = useReducedMotion();
  const rows = data.map((point) => {
    const values = series.map((_, i) => positive(point.values[i]));
    const total = values.reduce((sum, value) => sum + value, 0);
    const secondary = positive(point.comparison);
    const details = series.map((item, i) => ({ ...item, value: values[i] }));
    if (comparison) details.push({ ...comparison, value: secondary });
    return { label: point.label, values, total, secondary, details };
  });
  const max = Math.max(1, ...rows.map((row) => row.total));
  const reference = Math.max(1, ...rows.map((row) => row.secondary));
  const labels = rows.map((row) => [
    row.label, formatValue(row.total), ...row.details.map((item) => item.label + " " + formatValue(item.value)),
  ].join(", "));
  const { active, cursor } = useChartCursor(labels, label, sound);
  const current = active === null ? undefined : rows[active];
  const center = ((active ?? 0) + 0.5) / Math.max(1, data.length);
  const start = center < 0.5 ? Math.min(51, center * 100 + 4) : Math.max(49, center * 100 - 4);
  const transition = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 320, damping: 28 };
  const follow = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 460, damping: 43 };

  return (
    <div {...props} data-slot="stacked-bar-chart" className={cn("relative w-full", className)}>
      <div {...cursor} className="relative flex cursor-crosshair touch-pan-y rounded-lg outline-none select-none focus-visible:ring-2 focus-visible:ring-ring">
        {rows.map((row, i) => {
          const barTransition = reduced
            ? { duration: 0 }
            : { ...transition, delay: i * 0.016 };
          return (
            <motion.div key={i} aria-hidden
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{
                opacity: active === null ? 1 : Math.max(0.35, 1 - Math.abs(active - i) * 0.25),
                y: active === null || reduced ? 0 : -3 * Math.exp(-0.6 * (active - i) ** 2),
              }}
              transition={active === null ? barTransition : follow}
              className="pointer-events-none relative flex min-w-0 flex-1 flex-col items-center">
              <div className="flex h-[116px] w-[64%] max-w-6 flex-col-reverse gap-px">
                {row.values.map((value, j) => value > 0 && (
                  <motion.span
                    key={j}
                    initial={reduced ? false : { height: "0%" }}
                    animate={{ height: `${100 * value / max}%` }}
                    transition={barTransition}
                    style={{ backgroundColor: series[j].color }}
                    className="w-full rounded-[4px]"
                  />
                ))}
              </div>
              {comparison && (
                <div className="mt-2 flex h-6 w-[64%] max-w-6">
                  <motion.span
                    initial={reduced ? false : { height: "0%" }}
                    animate={{ height: `${100 * row.secondary / reference}%` }}
                    transition={barTransition}
                    style={{ backgroundColor: comparison.color }}
                    className="w-full rounded-[4px]"
                  />
                </div>
              )}
            </motion.div>
          );
        })}
        <span aria-hidden className={cn("pointer-events-none absolute inset-x-0 h-px bg-foreground/10", comparison ? "bottom-7" : "bottom-0")} />
        {current && (
          <motion.span
            aria-hidden
            initial={false}
            animate={{ left: `${100 * center}%`, y: reduced ? 0 : -3 }}
            transition={follow}
            style={{ width: `min(30px, ${92 / rows.length}%)` }}
            className="pointer-events-none absolute -inset-y-1 -translate-x-1/2 rounded-full ring-[1.5px] ring-foreground/45"
          />
        )}
      </div>
      {current && (
        <motion.div
          aria-hidden
          initial={false}
          animate={{ left: `${start}%`, x: center < 0.5 ? "0%" : "-100%" }}
          transition={follow}
          className="pointer-events-none absolute top-1 z-10 w-[49%] max-w-[196px] rounded-2xl border border-border bg-popover/95 p-2.5 text-xs tabular-nums text-popover-foreground shadow-lg backdrop-blur-md"
        >
          <div className="mb-2 flex flex-wrap justify-between gap-1 font-semibold">
            <span className="truncate text-muted-foreground">{current.label}</span>{formatValue(current.total)}
          </div>
          {current.details.map((item, i) => (
            <div className="mt-1 flex items-center justify-between gap-1" key={i}>
              <span className="flex min-w-0 items-center gap-1.5">
                <span style={{ backgroundColor: item.color }} className="size-2.5 shrink-0 rounded-[3px]" />
                <span className="truncate text-muted-foreground">{item.label}</span>
              </span>
              {formatValue(item.value)}
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
