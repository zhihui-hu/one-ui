"use client";

import { useState } from "react";
import { CloudSun, Moon, Sun } from "lucide-react";

import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassSegmented, GlassSegmentedItem } from "@/components/liquid-glass/glass-segmented";

type ViewMode = "day" | "week" | "month";
type Lighting = "light" | "auto" | "dark";

export default function Demo() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [range, setRange] = useState<ViewMode>("week");
  const [lighting, setLighting] = useState<Lighting>("auto");

  return (
    <div className="grid h-full place-items-center px-6 py-8">
      <div className="relative flex aspect-4/3 w-full max-w-lg flex-col items-center justify-center gap-6 overflow-hidden rounded-3xl bg-linear-to-br from-[#fde68a] via-[#f9a8d4] to-[#818cf8] p-6 dark:from-[#1f2937] dark:via-[#4c1d95] dark:to-[#0f766e]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 right-10 size-40 rounded-full bg-[#fb7185]/70 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-8 size-44 rounded-full bg-[#38bdf8]/70 blur-2xl"
        />

        <div className="relative z-10 flex flex-col items-center gap-5">
          <GlassSegmented
            aria-label={zh ? "时间范围" : "Time range"}
            value={range}
            onValueChange={(next) => setRange(next as ViewMode)}
            size="lg"
          >
            <GlassSegmentedItem value="day">{zh ? "日" : "Day"}</GlassSegmentedItem>
            <GlassSegmentedItem value="week">{zh ? "周" : "Week"}</GlassSegmentedItem>
            <GlassSegmentedItem value="month">{zh ? "月" : "Month"}</GlassSegmentedItem>
          </GlassSegmented>

          <GlassSegmented
            aria-label={zh ? "外观模式" : "Appearance mode"}
            value={lighting}
            onValueChange={(next) => setLighting(next as Lighting)}
            size="md"
          >
            <GlassSegmentedItem value="light" icon={<Sun />}>
              {zh ? "浅色" : "Light"}
            </GlassSegmentedItem>
            <GlassSegmentedItem value="auto" icon={<CloudSun />}>
              {zh ? "自动" : "Auto"}
            </GlassSegmentedItem>
            <GlassSegmentedItem value="dark" icon={<Moon />}>
              {zh ? "深色" : "Dark"}
            </GlassSegmentedItem>
          </GlassSegmented>
        </div>
      </div>
    </div>
  );
}
