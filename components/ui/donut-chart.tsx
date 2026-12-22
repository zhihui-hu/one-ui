"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export type DonutSegment = {
  id: string;
  label: string;
  value: number;
  color: string;
  sideColor?: string;
};

export type DonutChartProps = Omit<React.ComponentProps<"div">, "children" | "defaultValue"> & {
  data: readonly DonutSegment[];
  mode?: "flat" | "3d";
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  valuePrefix?: string;
  decimals?: number;
  resetLabel?: string;
  sound?: boolean;
};

const CX = 160;
const CY = 116;
const OUTER_R = 114;
const INNER_R = 72;
const CORNER_R = 8;
const GAP_RAD = 0.085;
const EXTRUSION_STEPS = 14;
const TILT = 0.64;

function buildSectorPath(a0: number, a1: number) {
  const pt = (r: number, a: number) => [
    CX + r * Math.cos(a),
    CY + r * Math.sin(a),
  ];
  const dOut = Math.min(CORNER_R / OUTER_R, (a1 - a0) * 0.35);
  const dIn = Math.min(CORNER_R / INNER_R, (a1 - a0) * 0.35);
  const cr = Math.min(CORNER_R, (OUTER_R - INNER_R) * 0.42);
  const largeOuter = a1 - a0 - dOut * 2 > Math.PI ? 1 : 0;
  const largeInner = a1 - a0 - dIn * 2 > Math.PI ? 1 : 0;

  const [oStartX, oStartY] = pt(OUTER_R, a0 + dOut);
  const [oEndX, oEndY] = pt(OUTER_R, a1 - dOut);
  const [oEndCornerX, oEndCornerY] = pt(OUTER_R, a1);
  const [rEndOutX, rEndOutY] = pt(OUTER_R - cr, a1);
  const [rEndInX, rEndInY] = pt(INNER_R + cr, a1);
  const [iEndCornerX, iEndCornerY] = pt(INNER_R, a1);
  const [iEndX, iEndY] = pt(INNER_R, a1 - dIn);
  const [iStartX, iStartY] = pt(INNER_R, a0 + dIn);
  const [iStartCornerX, iStartCornerY] = pt(INNER_R, a0);
  const [rStartInX, rStartInY] = pt(INNER_R + cr, a0);
  const [rStartOutX, rStartOutY] = pt(OUTER_R - cr, a0);
  const [oStartCornerX, oStartCornerY] = pt(OUTER_R, a0);

  return [
    `M ${oStartX.toFixed(2)} ${oStartY.toFixed(2)}`,
    `A ${OUTER_R} ${OUTER_R} 0 ${largeOuter} 1 ${oEndX.toFixed(2)} ${oEndY.toFixed(2)}`,
    `Q ${oEndCornerX.toFixed(2)} ${oEndCornerY.toFixed(2)} ${rEndOutX.toFixed(2)} ${rEndOutY.toFixed(2)}`,
    `L ${rEndInX.toFixed(2)} ${rEndInY.toFixed(2)}`,
    `Q ${iEndCornerX.toFixed(2)} ${iEndCornerY.toFixed(2)} ${iEndX.toFixed(2)} ${iEndY.toFixed(2)}`,
    `A ${INNER_R} ${INNER_R} 0 ${largeInner} 0 ${iStartX.toFixed(2)} ${iStartY.toFixed(2)}`,
    `Q ${iStartCornerX.toFixed(2)} ${iStartCornerY.toFixed(2)} ${rStartInX.toFixed(2)} ${rStartInY.toFixed(2)}`,
    `L ${rStartOutX.toFixed(2)} ${rStartOutY.toFixed(2)}`,
    `Q ${oStartCornerX.toFixed(2)} ${oStartCornerY.toFixed(2)} ${oStartX.toFixed(2)} ${oStartY.toFixed(2)}`,
    "Z",
  ].join(" ");
}

function slicesFor(items: readonly DonutSegment[], total: number) {
  let angle = -Math.PI / 2;
  return items.map((item, order) => {
    const arc = (item.value / total) * 2 * Math.PI;
    const gap = Math.min(GAP_RAD, arc * 0.25);
    const path = buildSectorPath(angle + gap / 2, angle + arc - gap / 2);
    const depth = Math.sin(angle + arc / 2);
    angle += arc;
    return { item, path, depth, order };
  }).sort((a, b) => a.depth - b.depth);
}

export function DonutChart({
  data,
  mode = "3d",
  value,
  defaultValue = null,
  onValueChange,
  valuePrefix,
  decimals = 0,
  resetLabel = "Show total",
  sound = true,
  className,
  ...props
}: DonutChartProps) {
  const uid = React.useId();
  const reduced = useReducedMotion();
  const [local, setLocal] = React.useState(defaultValue);
  const [preview, setPreview] = React.useState<string | null>(null);
  const items = React.useMemo(() => data.filter((item) => item.value > 0 && Number.isFinite(item.value)), [data]);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const slices = React.useMemo(() => slicesFor(items, total), [items, total]);
  const selection = value === undefined ? local : value;
  const selected = items.find((item) => item.id === selection);
  const active = selected ?? items.find((item) => item.id === preview);
  const depth = mode === "3d" ? 22 : 0;
  const extrusion = depth / TILT;
  const stagger = Math.min(0.045, 0.26 / Math.max(1, slices.length - 1));
  const transition = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 280, damping: 26 };

  function choose(id: string | null) {
    const next = id === selection ? null : id;
    if (value === undefined) setLocal(next);
    setPreview(null);
    if (sound) playSound(next === null ? "reset" : "softTap", { volume: 0.5 });
    onValueChange?.(next);
  }

  return (
    <div {...props} data-slot="donut-chart" className={cn("w-full", className)}>
      <div className="relative flex items-center justify-center">
        <svg aria-hidden viewBox="0 0 320 250" className="h-auto w-full max-w-[310px] overflow-visible select-none">
          <defs>
            {slices.map(({ item, path }, i) => <path key={item.id} id={uid + "-" + i} d={path} />)}
          </defs>
          {!items.length && <circle cx={CX} cy={CY} r={93} fill="none" strokeWidth={42} className="stroke-muted" />}
          <motion.g
            initial={reduced ? false : { scaleY: 1 }}
            animate={{ scaleY: mode === "3d" ? TILT : 1 }}
            style={{ transformOrigin: "160px 116px" }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 150, damping: 22 }}
          >
            {slices.map(({ item, order }, index) => {
              const focus = active?.id === item.id;
              const href = "#" + uid + "-" + index;
              const delay = reduced ? 0 : stagger * order;
              const rise = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 210, damping: 23, delay };
              return (
                <motion.g
                  key={item.id}
                  initial={false}
                  animate={{ y: focus ? -8 : 0, opacity: active && !focus ? 0.28 : 1 }}
                  transition={transition}
                  className="cursor-pointer"
                  onClick={() => choose(item.id)}
                  onMouseEnter={() => setPreview(item.id)}
                  onMouseLeave={() => setPreview(null)}
                >
                  <motion.g
                    initial={reduced ? false : { y: 14, opacity: 0 }}
                    animate={{ y: -extrusion / 2, opacity: 1 }}
                    transition={{ ...rise, opacity: { duration: reduced ? 0 : 0.18, delay } }}
                  >
                    <motion.g
                      fill={item.sideColor ?? item.color}
                      initial={reduced ? false : { opacity: 0 }}
                      animate={{ opacity: depth ? 1 : 0 }}
                      transition={{ duration: reduced ? 0 : depth ? 0.12 : 0.32, delay }}
                    >
                      {Array.from({ length: EXTRUSION_STEPS }, (_, n) => (
                        <motion.use
                          key={n}
                          href={href}
                          initial={reduced ? false : { y: 0 }}
                          animate={{ y: extrusion * (1 - n / EXTRUSION_STEPS) }}
                          transition={rise}
                        />
                      ))}
                    </motion.g>
                    <use href={href} fill={item.color} />
                  </motion.g>
                </motion.g>
              );
            })}
          </motion.g>
        </svg>
        <button
          type="button"
          aria-label={selected ? resetLabel + ", " + (valuePrefix ?? "") + selected.value : undefined}
          disabled={!selected}
          onClick={() => choose(null)}
          className="absolute max-w-[43%] -translate-y-1 overflow-hidden rounded-xl px-1 text-2xl font-semibold tracking-tight enabled:cursor-pointer focus-visible:outline-ring sm:text-[32px]"
        >
          <AnimatedCounter value={active?.value ?? total} prefix={valuePrefix} decimals={decimals} duration={0.28} stagger={12} />
        </button>
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={selected?.id === item.id}
            aria-label={item.label + ", " + (valuePrefix ?? "") + item.value + ", " + Math.round(item.value / total * 100) + "%"}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] hover:bg-muted focus-visible:outline-ring motion-safe:transition-colors",
              active?.id === item.id && "bg-muted font-medium",
            )}
            onClick={() => choose(item.id)}
            onMouseEnter={() => setPreview(item.id)}
            onMouseLeave={() => setPreview(null)}
            onFocus={() => setPreview(item.id)}
            onBlur={() => setPreview(null)}
          >
            <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            {item.label}
            <span className="tabular-nums text-muted-foreground">{Math.round(item.value / total * 100)}%</span>
          </button>
        ))}
      </div>
    </div>
  );
}
