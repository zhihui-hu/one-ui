"use client";

import { useState } from "react";
import { Globe } from "lucide-react";
import { TimePicker } from "@/components/ui/time-picker";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { cn } from "@/lib/utils";

const cities = [
  { name: "Shanghai", zh: "上海", offset: 8 },
  { name: "Tokyo", zh: "东京", offset: 9 },
  { name: "London", zh: "伦敦", offset: 0 },
  { name: "New York", zh: "纽约", offset: -5 },
];

export default function TimeScrubber({ isZh = false }: { isZh?: boolean }) {
  const [base, setBase] = useState(0);
  const [utc, setUtc] = useState(60);
  const [format, setFormat] = useState<"12" | "24">("24");
  const anchor = cities[base].offset * 60;
  const local = (utc + anchor + 1440) % 1440;
  return (
    <section className="mx-auto w-full max-w-sm rounded-3xl border border-border bg-background p-4 text-foreground shadow-sm">
      <header className="flex items-center gap-2">
        <Globe aria-hidden className="size-4 text-primary" />
        <h3 className="mr-auto text-sm font-semibold">{isZh ? "跨时区会议" : "Meeting planner"}</h3>
        <GlassTabs<"12" | "24"> size="sm" value={format} onValueChange={setFormat} aria-label={isZh ? "时间格式" : "Clock format"}
          options={[{ value: "12", label: "12h" }, { value: "24", label: "24h" }]} />
      </header>
      <TimePicker className="mt-3 rounded-none border-0 px-0 shadow-none" lang={isZh ? "zh" : "en"}
        hour12={format === "12"} step={15} value={local} onValueChange={(time) => setUtc(time - anchor)} />
      <p className="mb-2 text-xs text-muted-foreground">{isZh ? "1 月 15 日，点击城市切换基准时区。" : "Jan 15. Choose a reference city."}</p>
      {cities.map((city, index) => {
        const n = local + city.offset * 60 - anchor;
        const date = new Date(Date.UTC(2027, 0, 15, 0, n));
        const display = date.toLocaleTimeString(isZh ? "zh-CN" : "en-GB", {
          timeZone: "UTC", hour: "2-digit", minute: "2-digit", hour12: format === "12",
        });
        return (
          <button type="button" key={city.name} aria-pressed={index === base} onClick={() => setBase(index)}
            className={cn("flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm focus-visible:outline-ring",
              index === base ? "bg-primary/10 font-medium text-primary" : "hover:bg-muted")}>
            {isZh ? city.zh : city.name}
            <span className="ml-auto text-xs text-muted-foreground">{n < 0 ? (isZh ? "前一天" : "Previous day") : n >= 1440 ? (isZh ? "后一天" : "Next day") : ""}</span>
            <span className="tabular-nums">{display}</span>
          </button>
        );
      })}
    </section>
  );
}
