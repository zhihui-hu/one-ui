"use client";

import { useState } from "react";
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
  { label: "Morning", hour: "7", minute: "00", period: "AM" as const },
  { label: "Noon", hour: "12", minute: "30", period: "PM" as const },
  { label: "Evening", hour: "9", minute: "45", period: "PM" as const },
];

export default function Demo() {
  const [hour, setHour] = useState("9");
  const [minute, setMinute] = useState("41");
  const [period, setPeriod] = useState<"AM" | "PM">("AM");

  return (
    <div className="grid h-full place-items-center px-5 py-6">
      <div className="flex w-full max-w-xs flex-col items-center gap-4">
        <div className="flex w-full items-center justify-between px-1">
          <span className="text-xs font-medium text-muted-foreground">
            Reminder time
          </span>
          <output className="rounded-full bg-muted px-3 py-1 text-sm font-semibold text-foreground tabular-nums">
            {hour}:{minute} {period}
          </output>
        </div>

        <WheelPicker
          aria-label="Reminder time"
          className="border border-border/70 bg-background/80 shadow-sm"
        >
          <WheelPickerColumn
            options={HOURS}
            value={hour}
            onValueChange={setHour}
            loop
            aria-label="Hour"
          />
          <WheelPickerColumn
            options={MINUTES}
            value={minute}
            onValueChange={setMinute}
            loop
            aria-label="Minute"
          />
          <WheelPickerColumn
            options={PERIODS}
            value={period}
            onValueChange={setPeriod}
            aria-label="Period"
          />
        </WheelPicker>

        <div className="flex items-center gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setHour(preset.hour);
                setMinute(preset.minute);
                setPeriod(preset.period);
              }}
              className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
