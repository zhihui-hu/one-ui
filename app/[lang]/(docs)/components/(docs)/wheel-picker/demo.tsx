"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import {
  WheelPicker,
  WheelPickerColumn,
  type WheelPickerOption,
} from "@/components/ui/wheel-picker";

const HOURS: WheelPickerOption[] = Array.from({ length: 12 }, (_, i) => {
  const n = String(i + 1);
  return { value: n, label: n };
});

const MINUTES: WheelPickerOption[] = Array.from({ length: 60 }, (_, i) => {
  const n = String(i).padStart(2, "0");
  return { value: n, label: n };
});

const PERIODS: WheelPickerOption<"AM" | "PM">[] = [
  { value: "AM", label: "AM" },
  { value: "PM", label: "PM" },
];

const PRESETS = [
  { label: "Morning", zh: "早晨", hour: "7", minute: "00", period: "AM" as const },
  { label: "Noon", zh: "中午", hour: "12", minute: "30", period: "PM" as const },
  { label: "Evening", zh: "晚上", hour: "9", minute: "45", period: "PM" as const },
];

export default function Demo() {
  const zh = useI18n().lang === "zh";
  const [hour, setHour] = useState("9");
  const [minute, setMinute] = useState("41");
  const [period, setPeriod] = useState<"AM" | "PM">("AM");
  const preset = PRESETS.find((item) =>
    item.hour === hour && item.minute === minute && item.period === period
  );

  return (
    <div className="grid h-full place-items-center px-5 py-6">
      <div className="flex w-full max-w-xs flex-col items-center gap-4">
        <div className="flex w-full items-center justify-between px-1">
          <span className="text-xs font-medium text-muted-foreground">
            {zh ? "提醒时间" : "Reminder time"}
          </span>
          <output className="rounded-full bg-muted px-3 py-1 text-sm font-semibold text-foreground tabular-nums">
            {hour}:{minute} {period}
          </output>
        </div>

        <WheelPicker
          aria-label={zh ? "提醒时间" : "Reminder time"}
          className="border border-border/70 bg-background/80 shadow-sm"
        >
          <WheelPickerColumn
            options={HOURS}
            value={hour}
            onValueChange={setHour}
            loop
            aria-label={zh ? "小时" : "Hour"}
          />
          <WheelPickerColumn
            options={MINUTES}
            value={minute}
            onValueChange={setMinute}
            loop
            aria-label={zh ? "分钟" : "Minute"}
          />
          <WheelPickerColumn
            options={PERIODS}
            value={period}
            onValueChange={setPeriod}
            aria-label={zh ? "时段" : "Period"}
          />
        </WheelPicker>

        <GlassTabs
          aria-label={zh ? "预设时间" : "Time presets"}
          size="sm"
          value={preset?.label ?? null}
          options={PRESETS.map((item) => ({
            value: item.label,
            label: zh ? item.zh : item.label,
          }))}
          onValueChange={(label) => {
            const next = PRESETS.find((item) => item.label === label);
            if (!next) return;
            setHour(next.hour);
            setMinute(next.minute);
            setPeriod(next.period);
          }}
          className="[&>button]:px-2.5"
        />
      </div>
    </div>
  );
}
