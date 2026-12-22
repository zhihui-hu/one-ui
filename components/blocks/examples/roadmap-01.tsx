"use client";

import { useRef, useState, type PointerEvent } from "react";
import { GripVertical, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const tasks = [
  { en: "Research", zh: "调研", start: 0, days: 5, color: "bg-blue-500/15 text-blue-700 dark:text-blue-300" },
  { en: "Design", zh: "设计", start: 3, days: 6, color: "bg-violet-500/15 text-violet-700 dark:text-violet-300" },
  { en: "Prototype", zh: "原型", start: 6, days: 6, color: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  { en: "Review", zh: "评审", start: 10, days: 4, color: "bg-teal-500/15 text-teal-700 dark:text-teal-300" },
];
type Drag = { index: number; x: number; unit: number; start: number; days: number; resize: boolean };
const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));

export default function Roadmap({ isZh = false }: { isZh?: boolean }) {
  const [windowSize, setWindowSize] = useState<"14" | "28">("14");
  const [rows, setRows] = useState(tasks);
  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState<Drag>();
  const last = useRef(-Infinity);
  const selected = rows[active];
  const span = Number(windowSize);
  const name = (task: typeof selected) => isZh ? task.zh : task.en;
  const update = (index: number, start: number, days: number) => {
    const next = { ...rows[index], start: clamp(start, 28 - days), days: Math.max(1, days) };
    if (next.start === rows[index].start && next.days === rows[index].days) return;
    setRows(rows.map((task, i) => i === index ? next : task));
    if (performance.now() - last.current >= 75) {
      last.current = performance.now();
      playSound("dragSnap", { volume: 0.32 });
    }
  };
  const begin = (event: PointerEvent<HTMLButtonElement>, index: number, resize: boolean) => {
    if (event.button !== 0 || !event.isPrimary) return;
    const { start, days } = rows[index];
    event.currentTarget.setPointerCapture(event.pointerId);
    const unit = event.currentTarget.parentElement!.getBoundingClientRect().width / days;
    setActive(index);
    setDrag({ index, x: event.clientX, unit, start, days, resize });
  };
  return (
    <section className="mx-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-border bg-background text-foreground shadow-sm">
      <header className="flex flex-wrap items-center gap-3 p-4">
        <h3 className="mr-auto text-sm font-semibold">{isZh ? "2 月 · 版本计划" : "February · Release plan"}</h3>
        <GlassTabs<"14" | "28"> size="sm" value={windowSize} onValueChange={setWindowSize}
          aria-label={isZh ? "时间跨度" : "Time span"} options={[
            { value: "14", label: isZh ? "两周" : "2 weeks" },
            { value: "28", label: isZh ? "四周" : "4 weeks" },
          ]} />
        <Button type="button" size="icon-sm" variant="ghost" aria-label={isZh ? "重置" : "Reset"}
          onClick={() => { setRows(tasks); setActive(0); }}><RotateCcw aria-hidden /></Button>
      </header>
      <div className="overflow-x-auto border-y border-border px-3">
        <div className="relative pb-2 motion-safe:transition-[width,min-width] motion-safe:duration-300"
          style={{ width: (28 / span) * 100 + "%", minWidth: (28 / span) * 34 + "rem" }}>
          <div aria-hidden className="absolute inset-0 grid" style={{ gridTemplateColumns: "repeat(28, 1fr)" }}>
            {Array.from({ length: 28 }, (_, day) => (
              <span key={day} className={cn("border-l border-border/50 pt-2 text-center text-[10px] text-muted-foreground tabular-nums",
                day % 7 >= 5 && "bg-muted/60")}>{day + 1}</span>
            ))}
          </div>
          <div className="relative space-y-2 pt-9">
            {rows.map((task, i) => (
              <div key={task.en} className="relative h-11">
                {drag?.index === i && <span aria-hidden className="absolute inset-y-0 rounded-xl border border-dashed border-primary"
                  style={{ left: drag.start / 28 * 100 + "%", width: drag.days / 28 * 100 + "%" }} />}
                <div className={cn("absolute flex h-full min-w-0 rounded-xl text-xs font-semibold select-none", task.color,
                  !drag && "motion-safe:transition-[width,left]", active === i && "ring-1 ring-current")}
                  style={{ left: task.start / 28 * 100 + "%", width: task.days / 28 * 100 + "%" }}
                  onPointerMove={(event) => {
                    if (!drag || drag.index !== i || !drag.unit || !event.isPrimary) return;
                    const delta = Math.round((event.clientX - drag.x) / drag.unit);
                    if (drag.resize) update(i, drag.start, Math.max(1, clamp(drag.days + delta, 28 - drag.start)));
                    else update(i, drag.start + delta, drag.days);
                  }}
                  onPointerCancel={() => { if (drag) update(i, drag.start, drag.days); }}
                  onLostPointerCapture={() => setDrag(undefined)}>
                  {[false, true].map((resize) => (
                    <button key={String(resize)} type="button" role="slider" aria-valuemin={1}
                      aria-valuemax={resize ? 28 - task.start : 29 - task.days} aria-valuenow={resize ? task.days : task.start + 1}
                      aria-label={name(task) + (resize ? (isZh ? " 时长" : " duration") : (isZh ? " 开始日期" : " start day"))}
                      className={cn("flex touch-none items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-ring",
                        resize ? "w-4 max-w-[40%] cursor-ew-resize" : "min-w-0 flex-1 cursor-grab active:cursor-grabbing")}
                      onFocus={() => setActive(i)} onPointerDown={(event) => begin(event, i, resize)}
                      onKeyDown={(event) => {
                        const amount = event.shiftKey ? 7 : 1;
                        const deltas: Record<string, number> = { ArrowLeft: -amount, ArrowRight: amount, ArrowDown: -amount, ArrowUp: amount, Home: -28, End: 28 };
                        if (!(event.key in deltas)) return;
                        event.preventDefault();
                        if (resize) update(i, task.start, Math.max(1, clamp(task.days + deltas[event.key], 28 - task.start)));
                        else update(i, task.start + deltas[event.key], task.days);
                      }}>
                      {resize ? <GripVertical aria-hidden className="size-3.5" /> :
                        <span className={cn("pointer-events-none whitespace-nowrap", task.days < 4 && "absolute text-foreground",
                          task.days < 4 && (task.start < 14 ? "left-full pl-2" : "right-full pr-2"))}>{name(task)}</span>}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <footer className="space-y-1 p-4 text-xs">
        <output className="font-semibold tabular-nums">{name(selected)} · 2/{selected.start + 1} → 2/{selected.start + selected.days}</output>
        <p className="text-muted-foreground">{isZh ? "拖动任务或右侧手柄。方向键调整一天，配合 Shift 调整一周。" : "Drag a task or its end grip. Arrow keys adjust one day, Shift adjusts one week."}</p>
      </footer>
    </section>
  );
}
