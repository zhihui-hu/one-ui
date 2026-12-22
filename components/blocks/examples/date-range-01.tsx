"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { DateRangePicker, type DateRange } from "@/components/ui/date-range-picker";
import { Button } from "@/components/ui/button";

export default function DateRangeBlock({ isZh = false }: { isZh?: boolean }) {
  const [value, setValue] = useState<DateRange | null>({ start: "2027-05-12", end: "2027-05-16" });
  const [confirmed, setConfirmed] = useState(false);
  const nights = value?.end ? (Date.parse(value.end) - Date.parse(value.start)) / 86400000 : 0;
  return (
    <section className="mx-auto w-full max-w-sm rounded-3xl border border-border bg-background p-4 text-foreground shadow-sm">
      <header className="flex items-center gap-2 text-sm font-semibold">
        <CalendarDays aria-hidden className="size-4 text-primary" />
        {isZh ? "入住和退房" : "Check-in and check-out"}
      </header>
      <DateRangePicker lang={isZh ? "zh" : "en"} value={value}
        min="2027-01-01" max="2027-12-31" className="mt-3 rounded-none border-0 p-0 shadow-none"
        onValueChange={(next) => { setValue(next); setConfirmed(false); }} />
      <footer className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-muted/60 p-3">
        <div role="status">
          {nights > 0 ? <>
            <div className="text-xs text-muted-foreground">{nights}{isZh ? " 晚" : nights === 1 ? " night" : " nights"} × ¥680</div>
            <strong className="text-lg font-semibold tracking-tight tabular-nums">¥{(nights * 680).toLocaleString(isZh ? "zh-CN" : "en-US")}</strong>
          </> : <span className="text-xs text-muted-foreground">{isZh ? "至少选择一晚" : "Select at least one night"}</span>}
        </div>
        <Button type="button" disabled={!nights || confirmed} onClick={() => setConfirmed(true)}>
          {confirmed ? (isZh ? "已选定" : "Selected") : (isZh ? "选定日期" : "Use dates")}
        </Button>
      </footer>
    </section>
  );
}
