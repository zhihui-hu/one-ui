"use client";

import { useId, useRef, useState, type ComponentProps } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type DateRange = { start: string; end?: string };
export type DateRangePickerProps = Omit<ComponentProps<"div">, "children" | "lang" | "defaultValue"> & {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (value: DateRange | null) => void;
  min?: string;
  max?: string;
  lang?: "en" | "zh";
};

const iso = (date: Date) => date.toISOString().slice(0, 10);
const parse = (day: string) => new Date(day + "T00:00:00Z");
const range = (a: string, b: string): DateRange => a < b ? { start: a, end: b } : { start: b, end: a };

export function DateRangePicker({
  value, defaultValue = null, onValueChange, min, max, lang = "en", className, ...props
}: DateRangePickerProps) {
  const [local, setLocal] = useState(defaultValue);
  const selection = value === undefined ? local : value;
  const clamp = (day: string) => min && day < min ? min : max && day > max ? max : day;
  const [cursor, setCursor] = useState(() => clamp(selection?.start ?? iso(new Date())));
  const [hovered, setHovered] = useState<string | null>(null);
  const heading = useId();
  const cells = useRef(new Map<string, HTMLButtonElement>());
  const zh = lang === "zh";
  const current = parse(cursor);
  const year = current.getUTCFullYear();
  const month = current.getUTCMonth();
  const date = (d: number, m = month) => iso(new Date(Date.UTC(year, m, d)));
  const monthStart = date(1);
  const monthEnd = date(0, month + 1);
  const offset = (parse(monthStart).getUTCDay() + 6) % 7;
  const pending = selection && !selection.end;
  const shown = selection && pending && hovered ? range(selection.start, hovered) : selection;
  const change = (next: DateRange | null) => {
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
    setHovered(null);
  };
  const shift = (day: string, focus: boolean) => {
    const target = clamp(day);
    setCursor(target);
    setHovered(pending && focus ? target : null);
    if (focus) requestAnimationFrame(() => cells.current.get(target)?.focus());
  };
  const turn = (delta: number, focus = false) => {
    const last = new Date(Date.UTC(year, month + delta + 1, 0)).getUTCDate();
    shift(date(Math.min(current.getUTCDate(), last), month + delta), focus);
  };
  const navigation = "grid size-8 cursor-pointer place-items-center rounded-full hover:bg-muted focus-visible:outline-ring disabled:cursor-default disabled:opacity-30";
  return (
    <div {...props} data-slot="date-range-picker" lang={lang}
      className={cn("w-full max-w-sm rounded-3xl border border-border bg-background p-4 text-sm text-foreground tabular-nums shadow-sm", className)}>
      <div className="flex items-center justify-between">
        <button type="button" className={navigation} disabled={!!min && monthStart <= min}
          aria-label={zh ? "上个月" : "Previous month"} onClick={() => turn(-1)}><ChevronLeft aria-hidden className="size-4" /></button>
        <h3 id={heading} className="font-semibold" aria-live="polite">
          {current.toLocaleDateString(lang, { year: "numeric", month: "long", timeZone: "UTC" })}
        </h3>
        <button type="button" className={navigation} disabled={!!max && monthEnd >= max}
          aria-label={zh ? "下个月" : "Next month"} onClick={() => turn(1)}><ChevronRight aria-hidden className="size-4" /></button>
      </div>
      <div className="mt-4 grid grid-cols-7 text-center text-xs text-muted-foreground" aria-hidden>
        {(zh ? ["一", "二", "三", "四", "五", "六", "日"] : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]).map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-y-1" role="group" aria-labelledby={heading}
        onPointerLeave={() => setHovered(null)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHovered(null); }}>
        {Array.from({ length: parse(monthEnd).getUTCDate() }, (_, i) => {
          const day = date(i + 1);
          const edge = day === shown?.start || day === shown?.end;
          const filled = !!shown?.end && day >= shown.start && day <= shown.end;
          const selected = !!selection && day >= selection.start && day <= (selection.end ?? selection.start);
          return (
            <button type="button" key={day} ref={(el) => { if (el) cells.current.set(day, el); else cells.current.delete(day); }}
              aria-label={day} aria-pressed={selected} tabIndex={day === cursor ? 0 : -1}
              disabled={clamp(day) !== day} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className={cn("grid h-9 cursor-pointer place-items-stretch outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-30 motion-safe:transition-colors",
                filled && "bg-primary/10", day === shown?.start && "rounded-l-full", day === shown?.end && "rounded-r-full")}
              onPointerEnter={() => { if (pending && clamp(day) === day) setHovered(day); }}
              onClick={() => {
                setCursor(day);
                change(selection && pending ? range(selection.start, day) : { start: day });
              }}
              onKeyDown={(event) => {
                const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
                if (event.key in moves) shift(date(i + 1 + moves[event.key]), true);
                else if (event.key === "PageUp" || event.key === "PageDown") turn(event.key === "PageUp" ? -1 : 1, true);
                else if (event.key === "Home") shift(monthStart, true);
                else if (event.key === "End") shift(monthEnd, true);
                else if (event.key === "Escape" && pending) change(null);
                else return;
                event.preventDefault();
              }}>
              <span className={cn("grid place-items-center rounded-full", edge ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-muted")}>{i + 1}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between gap-1 border-t border-border pt-3 text-xs">
        <output className="text-muted-foreground">{selection
          ? [selection.start, selection.end ?? (zh ? "选择结束日" : "Pick end")].join(" → ")
          : zh ? "选择开始日期" : "Pick a start date"}</output>
        <button type="button" className="shrink-0 cursor-pointer rounded-lg p-1.5 font-medium text-primary hover:bg-muted focus-visible:outline-ring disabled:opacity-40"
          disabled={!selection} onClick={() => change(null)}>{zh ? "清除" : "Clear"}</button>
      </div>
    </div>
  );
}
