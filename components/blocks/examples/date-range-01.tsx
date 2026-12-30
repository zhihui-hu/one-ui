"use client";

import * as React from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  GitCompareArrows,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DateRangePicker,
  type DateRange,
} from "@/components/ui/date-range-picker";
import { Switch } from "@/components/ui/switch";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type PresetId = "7d" | "30d" | "quarter" | "ytd";

const ANCHOR = "2026-05-15";

function shiftDays(isoDate: string, delta: number) {
  const dt = new Date(isoDate + "T00:00:00Z");
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}

function daysBetween(start: string, end: string) {
  return Math.max(
    1,
    Math.round((Date.parse(end) - Date.parse(start)) / 86400000) + 1,
  );
}

function formatReadable(isoDate: string, isZh: boolean) {
  const dt = new Date(isoDate + "T00:00:00Z");
  return dt.toLocaleDateString(isZh ? "zh-CN" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

const PRESETS: {
  id: PresetId;
  label: { en: string; zh: string };
  range: DateRange;
}[] = [
  {
    id: "7d",
    label: { en: "Last 7 days", zh: "近 7 天" },
    range: { start: shiftDays(ANCHOR, -6), end: ANCHOR },
  },
  {
    id: "30d",
    label: { en: "Last 30 days", zh: "近 30 天" },
    range: { start: shiftDays(ANCHOR, -29), end: ANCHOR },
  },
  {
    id: "quarter",
    label: { en: "This quarter", zh: "本季度" },
    range: { start: "2026-04-01", end: ANCHOR },
  },
  {
    id: "ytd",
    label: { en: "YTD", zh: "今年至今" },
    range: { start: "2026-01-01", end: ANCHOR },
  },
];

export default function DateRangeBlock({ isZh = false }: { isZh?: boolean }) {
  const [value, setValue] = React.useState<DateRange | null>(PRESETS[0].range);
  const [activePreset, setActivePreset] = React.useState<PresetId | null>("7d");
  const [calendarKey, setCalendarKey] = React.useState(0);
  const [compare, setCompare] = React.useState(true);
  const [applied, setApplied] = React.useState(false);

  const lang = isZh ? "zh" : "en";
  const complete = !!(value?.start && value?.end);
  const spanDays =
    value?.start && value?.end ? daysBetween(value.start, value.end) : 0;

  const previousPeriod =
    value?.start && value?.end
      ? {
          start: shiftDays(value.start, -spanDays),
          end: shiftDays(value.start, -1),
        }
      : null;

  function selectPreset(preset: (typeof PRESETS)[number]) {
    playSound("softTap", { volume: 0.4 });
    setValue(preset.range);
    setActivePreset(preset.id);
    setApplied(false);
    setCalendarKey((k) => k + 1);
  }

  function handleReset() {
    playSound("reset", { volume: 0.45 });
    setValue(PRESETS[0].range);
    setActivePreset("7d");
    setCompare(true);
    setApplied(false);
    setCalendarKey((k) => k + 1);
  }

  return (
    <section
      aria-label={isZh ? "日期区间分析工作台" : "Date range analytics studio"}
      className="@container mx-auto w-full max-w-md space-y-4 rounded-[28px] border border-border bg-background p-5 text-foreground shadow-sm"
    >
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
            <CalendarDays aria-hidden className="size-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold tracking-tight">
              {isZh ? "分析与预订日期区间" : "Date Range Studio"}
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {isZh ? "快速套用常用周期或自定义起止日期" : "Pick a quick preset or custom reporting window"}
            </p>
          </div>
        </div>
        {spanDays > 0 && (
          <span className="rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-primary">
            {spanDays} {isZh ? "天" : spanDays === 1 ? "day" : "days"}
          </span>
        )}
      </header>

      <div
        role="group"
        aria-label={isZh ? "快速日期预设" : "Quick date presets"}
        className="flex flex-wrap gap-1.5"
      >
        {PRESETS.map((preset) => {
          const selected = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={selected}
              onClick={() => selectPreset(preset)}
              className={cn(
                "h-7 cursor-pointer rounded-full px-3 text-xs font-medium transition-colors",
                selected
                  ? "bg-foreground text-background"
                  : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.1] dark:bg-white/[0.07]",
              )}
            >
              {preset.label[lang]}
            </button>
          );
        })}
      </div>

      <DateRangePicker
        key={calendarKey}
        lang={lang}
        value={value}
        min="2026-01-01"
        max="2026-12-31"
        className="max-w-none rounded-2xl border border-border/70 bg-foreground/[0.015] p-3.5 shadow-none dark:bg-white/[0.02]"
        onValueChange={(next) => {
          setValue(next);
          setActivePreset(null);
          setApplied(false);
        }}
      />

      <div className="space-y-3 rounded-2xl bg-foreground/[0.03] p-3.5 dark:bg-white/[0.04]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-muted-foreground">
            {isZh ? "当前选定区间" : "Selected window"}
          </span>
          {complete && value?.end ? (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-foreground">
              {formatReadable(value.start, isZh)}
              <ArrowRight aria-hidden className="size-3 text-muted-foreground" />
              {formatReadable(value.end, isZh)}
            </span>
          ) : (
            <span className="text-[11px] text-muted-foreground">
              {isZh ? "请选择完整起止日期" : "Select start and end dates"}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-foreground/8 pt-2.5">
          <div className="flex items-center gap-2">
            <GitCompareArrows aria-hidden className="size-3.5 text-muted-foreground" />
            <div>
              <p className="text-xs font-medium text-foreground">
                {isZh ? "对比上一周期" : "Compare to previous period"}
              </p>
              {compare && previousPeriod && (
                <p className="font-mono text-[10px] text-muted-foreground">
                  {formatReadable(previousPeriod.start, isZh)} →{" "}
                  {formatReadable(previousPeriod.end, isZh)}
                </p>
              )}
            </div>
          </div>
          <Switch
            size="sm"
            checked={compare}
            onCheckedChange={(next) => {
              setCompare(next);
              setApplied(false);
            }}
            aria-label={isZh ? "对比上一周期" : "Compare to previous period"}
          />
        </div>
      </div>

      <footer className="flex items-center justify-between gap-2 pt-0.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="rounded-full text-xs text-muted-foreground"
          onClick={handleReset}
        >
          <RotateCcw className="size-3.5" />
          {isZh ? "重置" : "Reset"}
        </Button>

        <Button
          type="button"
          size="sm"
          disabled={!complete}
          variant={applied ? "secondary" : "default"}
          className="rounded-full px-4 text-xs font-semibold"
          onClick={() => {
            playSound("success", { volume: 0.45 });
            setApplied(true);
          }}
        >
          {applied ? (
            <>
              <Check className="size-3.5" />
              {isZh ? "已应用区间" : "Range applied"}
            </>
          ) : isZh ? (
            "应用日期区间"
          ) : (
            "Apply range"
          )}
        </Button>
      </footer>
    </section>
  );
}
