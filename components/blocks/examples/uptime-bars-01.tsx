"use client";

import { useState } from "react";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Card } from "@/components/ui/card";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { useChartCursor } from "@/lib/use-chart-cursor";
import { cn } from "@/lib/utils";

const incidents = [
  { day: 8, minutes: 4, en: "Elevated latency", zh: "延迟升高" },
  { day: 19, minutes: 37, en: "Edge outage", zh: "边缘服务中断" },
  { day: 43, minutes: 6, en: "Connection retries", zh: "连接重试" },
  { day: 69, minutes: 12, en: "Gateway timeout", zh: "网关超时" },
  { day: 84, minutes: 3, en: "Elevated latency", zh: "延迟升高" },
];

const history = Array.from({ length: 90 }, (_, day) => {
  const date = new Date(Date.UTC(2026, 0, day + 1));
  return {
    date: (date.getUTCMonth() + 1) + "/" + date.getUTCDate(),
    incident: incidents.find((event) => event.day === day),
  };
});

export default function UptimeBarsBlock({ isZh = false }: { isZh?: boolean }) {
  const [range, setRange] = useState<"30" | "90">("90");
  const data = history.slice(-Number(range));
  const minutes = data.reduce((sum, day) => sum + (day.incident?.minutes ?? 0), 0);
  const availability = 100 * (1 - minutes / (data.length * 1440));
  const healthy = isZh ? "运行正常" : "Operational";
  const format = (n: number) => n + (isZh ? " 分钟" : " min");
  const descriptions = data.map(({ date, incident }) =>
    date + " · " + (incident ? (isZh ? incident.zh : incident.en) + " · " + format(incident.minutes) : healthy),
  );
  const { active, index, cursor, reset } = useChartCursor(descriptions, isZh ? "每日可用性" : "Daily service health");
  const selected = data[index];

  return (
    <Card cornerRadius={26} className="mx-auto w-full max-w-xl" style={{ padding: "1.35rem", gap: 0 }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <span className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10" />
          {isZh ? "边缘 API 可用性" : "Edge API uptime"}
        </h3>
        <GlassTabs<"30" | "90">
          size="sm"
          value={range}
          aria-label={isZh ? "时间范围" : "Time range"}
          options={[
            { value: "30", label: isZh ? "30 天" : "30D" },
            { value: "90", label: isZh ? "90 天" : "90D" },
          ]}
          onValueChange={(next) => { reset(); setRange(next); }}
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3">
        <AnimatedCounter value={availability} decimals={2} suffix="%" className="text-3xl font-semibold tracking-tight" />
        <span className="text-xs text-muted-foreground">
          {isZh ? "累计中断 " + format(minutes) : format(minutes) + " downtime"}
        </span>
      </div>
      <div
        {...cursor}
        className="mt-4 flex h-14 cursor-crosshair touch-pan-y items-center rounded-md outline-none select-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {data.map(({ date, incident }, i) => (
          <span key={date} aria-hidden className="pointer-events-none flex h-full min-w-0 flex-1 items-center justify-center">
            <span className={cn(
              "h-9 w-[74%] max-w-3 rounded-sm motion-safe:transition-[transform,opacity]",
              !incident ? "bg-emerald-500" : incident.minutes >= 30 ? "bg-rose-500" : "bg-amber-400",
              active !== null && (i === active ? "scale-y-125 ring-1 ring-foreground/70" : "opacity-50"),
            )} />
          </span>
        ))}
      </div>
      <div className="flex justify-between text-[11px] tabular-nums text-muted-foreground">
        <span>{data[0].date}</span>
        <span>{data[data.length - 1].date}</span>
      </div>
      <div className="mt-4 border-t border-border pt-3">
        <output className="flex items-center gap-2 text-xs font-medium tabular-nums">
          <span className={cn("size-2 shrink-0 rounded-full", !selected.incident ? "bg-emerald-500" : selected.incident.minutes >= 30 ? "bg-rose-500" : "bg-amber-400")} />
          {descriptions[index]}
        </output>
      </div>
    </Card>
  );
}
