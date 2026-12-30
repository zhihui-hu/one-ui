"use client";

import * as React from "react";
import { AlarmClock, Bell, Moon, Sparkles, Sun, Volume2 } from "lucide-react";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { TickSlider } from "@/components/ui/tick-slider";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type EditTarget = "bedtime" | "wake";
type ChimeId = "radial" | "daybreak" | "birdsong" | "silent";

const BEDTIME_STEPS = 21; // 21:00 to 02:00 in 15-min steps
const WAKE_STEPS = 23; // 05:00 to 10:30 in 15-min steps

function stepToBedMinutes(step: number) {
  return (21 * 60 + step * 15) % 1440;
}

function stepToWakeMinutes(step: number) {
  return 5 * 60 + step * 15;
}

function formatClock(totalMinutes: number) {
  const hh = Math.floor(totalMinutes / 60) % 24;
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function describeArc(cx: number, cy: number, r: number, startMin: number, endMin: number) {
  const startAngle = ((startMin / 1440) * 360 - 90) * (Math.PI / 180);
  let sweepMin = endMin - startMin;
  if (sweepMin <= 0) sweepMin += 1440;
  const endAngle = (((startMin + sweepMin) / 1440) * 360 - 90) * (Math.PI / 180);
  const largeArc = sweepMin > 720 ? 1 : 0;
  const x1 = cx + r * Math.cos(startAngle);
  const y1 = cy + r * Math.sin(startAngle);
  const x2 = cx + r * Math.cos(endAngle);
  const y2 = cy + r * Math.sin(endAngle);
  return {
    d: `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    start: { x: x1, y: y1 },
    end: { x: x2, y: y2 },
  };
}

export default function WakeSliderBlock({ isZh = false }: { isZh?: boolean }) {
  const [bedStep, setBedStep] = React.useState(9); // 23:15
  const [wakeStep, setWakeStep] = React.useState(8); // 07:00
  const [editing, setEditing] = React.useState<EditTarget>("wake");
  const [sleepFocus, setSleepFocus] = React.useState(true);
  const [chime, setChime] = React.useState<ChimeId>("daybreak");
  const [days, setDays] = React.useState<boolean[]>([
    true,
    true,
    true,
    true,
    true,
    false,
    false,
  ]);

  const bedMin = stepToBedMinutes(bedStep);
  const wakeMin = stepToWakeMinutes(wakeStep);
  const durationMin = wakeMin >= bedMin ? wakeMin - bedMin : 1440 - bedMin + wakeMin;
  const hours = Math.floor(durationMin / 60);
  const mins = durationMin % 60;

  const quality =
    durationMin >= 450 && durationMin <= 540
      ? {
          label: isZh ? "理想时长" : "Optimal",
          tone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
        }
      : durationMin < 450
        ? {
            label: isZh ? "偏短" : "Short",
            tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
          }
        : {
            label: isZh ? "充足" : "Extended",
            tone: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
          };

  const arc = describeArc(56, 56, 42, bedMin, wakeMin);

  const dayLabels = isZh
    ? ["一", "二", "三", "四", "五", "六", "日"]
    : ["M", "T", "W", "T", "F", "S", "S"];

  const activeDayCount = days.filter(Boolean).length;
  const repeatSummary =
    activeDayCount === 7
      ? isZh
        ? "每天"
        : "Every day"
      : activeDayCount === 5 && days.slice(0, 5).every(Boolean)
        ? isZh
          ? "工作日"
          : "Weekdays"
        : activeDayCount === 0
          ? isZh
            ? "仅一次"
            : "One time"
          : isZh
            ? `每周 ${activeDayCount} 天`
            : `${activeDayCount} days / week`;

  const chimes: { id: ChimeId; label: string }[] = [
    { id: "daybreak", label: isZh ? "晨曦" : "Daybreak" },
    { id: "radial", label: isZh ? "柔波" : "Radial" },
    { id: "birdsong", label: isZh ? "林鸟" : "Birdsong" },
    { id: "silent", label: isZh ? "仅震动" : "Vibrate" },
  ];

  return (
    <Card
      cornerRadius={28}
      className="@container mx-auto w-full max-w-[440px] border-black/[0.08] dark:border-white/[0.1]"
      style={{ padding: "1.25rem", gap: "1rem" }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-2xl bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300">
            <Moon aria-hidden className="size-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              {isZh ? "睡眠与唤醒计划" : "Sleep & Wake Schedule"}
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {sleepFocus
                ? isZh
                  ? "睡眠专注模式将自动静音通知"
                  : "Sleep Focus silences notifications"
                : isZh
                  ? "睡眠专注模式已关闭"
                  : "Sleep Focus paused"}
            </p>
          </div>
        </div>
        <Switch
          size="sm"
          checked={sleepFocus}
          onCheckedChange={setSleepFocus}
          aria-label={isZh ? "睡眠专注模式" : "Sleep Focus mode"}
        />
      </div>

      <div className="flex items-center gap-4 rounded-2xl bg-foreground/[0.03] p-3.5 dark:bg-white/[0.04]">
        <div className="relative size-28 shrink-0">
          <svg viewBox="0 0 112 112" className="size-full" aria-hidden>
            <circle
              cx="56"
              cy="56"
              r="42"
              fill="none"
              stroke="currentColor"
              strokeWidth="9"
              className="text-foreground/[0.08]"
            />
            <path
              d={arc.d}
              fill="none"
              stroke="url(#sleepArcGrad)"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="sleepArcGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            <circle cx={arc.start.x} cy={arc.start.y} r="4.5" fill="#6366f1" />
            <circle cx={arc.end.x} cy={arc.end.y} r="4.5" fill="#f59e0b" />
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-base font-bold tabular-nums tracking-tight text-foreground">
              <AnimatedCounter value={hours} />h{" "}
              <AnimatedCounter value={mins} padStart={2} />m
            </span>
            <span className={cn("mt-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-medium", quality.tone)}>
              {quality.label}
            </span>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-2">
          <button
            type="button"
            aria-pressed={editing === "bedtime"}
            onClick={() => {
              playSound("softTap", { volume: 0.35 });
              setEditing("bedtime");
            }}
            className={cn(
              "flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors",
              editing === "bedtime"
                ? "border-indigo-500/40 bg-indigo-500/10"
                : "border-transparent bg-background/80 hover:bg-background",
            )}
          >
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
                <Moon aria-hidden className="size-3" />
                {isZh ? "就寝时间" : "Bedtime"}
              </span>
              <div className="font-mono text-lg font-bold tabular-nums tracking-tight text-foreground">
                {formatClock(bedMin)}
              </div>
            </div>
            {editing === "bedtime" && (
              <Sparkles aria-hidden className="size-3.5 text-indigo-500" />
            )}
          </button>

          <button
            type="button"
            aria-pressed={editing === "wake"}
            onClick={() => {
              playSound("softTap", { volume: 0.35 });
              setEditing("wake");
            }}
            className={cn(
              "flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors",
              editing === "wake"
                ? "border-amber-500/40 bg-amber-500/10"
                : "border-transparent bg-background/80 hover:bg-background",
            )}
          >
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-300">
                <Sun aria-hidden className="size-3" />
                {isZh ? "起床闹钟" : "Wake up"}
              </span>
              <div className="font-mono text-lg font-bold tabular-nums tracking-tight text-foreground">
                {formatClock(wakeMin)}
              </div>
            </div>
            {editing === "wake" && (
              <AlarmClock aria-hidden className="size-3.5 text-amber-500" />
            )}
          </button>
        </div>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>
            {editing === "bedtime"
              ? isZh
                ? "滑动微调就寝时刻 (15 分钟步进)"
                : "Scrub bedtime (15 min increments)"
              : isZh
                ? "滑动微调起床时刻 (15 分钟步进)"
                : "Scrub wake time (15 min increments)"}
          </span>
          <span className="font-mono font-medium text-foreground">
            {editing === "bedtime" ? formatClock(bedMin) : formatClock(wakeMin)}
          </span>
        </div>

        <TickSlider
          key={editing}
          aria-label={
            editing === "bedtime"
              ? isZh
                ? "就寝时间滑块"
                : "Bedtime slider"
              : isZh
                ? "起床时间滑块"
                : "Wake time slider"
          }
          aria-valuetext={
            editing === "bedtime" ? formatClock(bedMin) : formatClock(wakeMin)
          }
          min={0}
          max={editing === "bedtime" ? BEDTIME_STEPS - 1 : WAKE_STEPS - 1}
          step={1}
          ticks={32}
          value={editing === "bedtime" ? bedStep : wakeStep}
          onValueChange={(next) => {
            if (editing === "bedtime") setBedStep(next);
            else setWakeStep(next);
          }}
        />
        <div className="mt-1 flex items-center justify-between font-mono text-[10px] tabular-nums text-muted-foreground">
          <span>{editing === "bedtime" ? "21:00" : "05:00"}</span>
          <span>{editing === "bedtime" ? "23:30" : "07:45"}</span>
          <span>{editing === "bedtime" ? "02:00" : "10:30"}</span>
        </div>
      </div>

      <div className="space-y-3 border-t border-foreground/8 pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-foreground">
            {isZh ? "重复周期" : "Repeat"}
          </span>
          <span className="text-[11px] text-muted-foreground">{repeatSummary}</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {dayLabels.map((label, idx) => {
            const active = days[idx];
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  playSound("softTap", { volume: 0.35 });
                  setDays((prev) => prev.map((v, i) => (i === idx ? !v : v)));
                }}
                className={cn(
                  "grid h-8 cursor-pointer place-items-center rounded-full text-xs font-semibold transition-all active:scale-95",
                  active
                    ? "bg-foreground text-background"
                    : "bg-foreground/[0.05] text-muted-foreground hover:bg-foreground/[0.1] hover:text-foreground",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
            {chime === "silent" ? (
              <Bell aria-hidden className="size-3.5 text-muted-foreground" />
            ) : (
              <Volume2 aria-hidden className="size-3.5 text-muted-foreground" />
            )}
            {isZh ? "轻柔铃声" : "Wake chime"}
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {chimes.map((item) => {
              const selected = chime === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    playSound(item.id === "silent" ? "softTap" : "glint", { volume: 0.45 });
                    setChime(item.id);
                  }}
                  className={cn(
                    "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                    selected
                      ? "bg-foreground text-background"
                      : "bg-foreground/[0.05] text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
