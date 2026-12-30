"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CheckCircle2, Download, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ImageCompare } from "@/components/ui/image-compare";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type GradePresetId = "golden" | "matte" | "arctic" | "noir";

const GRADE_PRESETS: Record<
  GradePresetId,
  {
    enName: string;
    zhName: string;
    meta: string;
    filter: string;
  }
> = {
  golden: {
    enName: "Golden Hour",
    zhName: "黄金时刻",
    meta: "+1.2 EV · 5800K",
    filter: "none",
  },
  matte: {
    enName: "Matte Film",
    zhName: "胶片柔光",
    meta: "Kodak 2383 · -8% Sat",
    filter: "contrast(0.92) saturate(0.86) sepia(0.14)",
  },
  arctic: {
    enName: "Arctic Cool",
    zhName: "冷调雪境",
    meta: "4300K · +14 Clarity",
    filter: "hue-rotate(-14deg) saturate(0.95) contrast(1.08)",
  },
  noir: {
    enName: "Noir B&W",
    zhName: "黑白影调",
    meta: "Mono · High Contrast",
    filter: "grayscale(1) contrast(1.22) brightness(0.98)",
  },
};

const QUICK_SPLITS = [0, 50, 100] as const;

export default function ImageCompareBlock({ isZh = false }: { isZh?: boolean }) {
  const [split, setSplit] = useState(50);
  const [presetId, setPresetId] = useState<GradePresetId>("golden");
  const [approved, setApproved] = useState(false);
  const [exported, setExported] = useState(false);
  const exportTimer = useRef<number | null>(null);

  const preset = GRADE_PRESETS[presetId];

  useEffect(() => {
    return () => {
      if (exportTimer.current) window.clearTimeout(exportTimer.current);
    };
  }, []);

  const handleExport = () => {
    playSound("success", { volume: 0.5 });
    setExported(true);
    if (exportTimer.current) window.clearTimeout(exportTimer.current);
    exportTimer.current = window.setTimeout(() => setExported(false), 1800);
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <Card
        cornerRadius={28}
        className="mx-auto w-full max-w-[620px]"
        style={{ padding: "1.25rem", gap: "0.875rem" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-xl bg-muted text-foreground">
              <SlidersHorizontal className="size-3.5" />
            </span>
            <div>
              <div className="font-mono text-xs font-semibold text-foreground">
                ALPINE_PAVILION_04.DNG
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span>RAW 14-bit</span>
                <span>·</span>
                <span>{preset.meta}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
            <span className="rounded-full border border-border/70 bg-muted/55 px-2.5 py-0.5 text-muted-foreground">
              {isZh ? "分割线" : "Split"} {Math.round(split)}%
            </span>
          </div>
        </div>

        <ImageCompare
          value={split}
          onValueChange={setSplit}
          aria-label={isZh ? "前后对比滑块" : "Image comparison"}
          beforeLabel={isZh ? "RAW 原片" : "RAW Before"}
          afterLabel={isZh ? preset.zhName : preset.enName}
          className="aspect-[16/10] w-full rounded-[20px] shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.5)]"
          before={
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src="/assets/demos/compare-before.jpg"
              alt={isZh ? "调色前的阴天雪山建筑原图" : "Flat overcast alpine pavilion before grading"}
              draggable={false}
              className="size-full object-cover"
            />
          }
          after={
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src="/assets/demos/compare-after.jpg"
              alt={isZh ? "调色后的雪山建筑成片" : "Graded alpine pavilion"}
              draggable={false}
              style={{ filter: preset.filter }}
              className="size-full object-cover transition-[filter] duration-300"
            />
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(GRADE_PRESETS) as GradePresetId[]).map((id) => {
              const item = GRADE_PRESETS[id];
              const active = id === presetId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playSound("softTap", { volume: 0.5 });
                    setPresetId(id);
                  }}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                    active
                      ? "border-foreground/25 bg-foreground text-background"
                      : "border-border/75 bg-background/70 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {isZh ? item.zhName : item.enName}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 rounded-full border border-border/70 bg-muted/45 p-0.5">
            {QUICK_SPLITS.map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => {
                  playSound("notch", { volume: 0.5 });
                  setSplit(pos);
                }}
                className={cn(
                  "cursor-pointer rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors",
                  Math.round(split) === pos
                    ? "bg-background font-semibold text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {pos}%
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
          <span className="text-[11px] text-muted-foreground">
            {isZh
              ? "拖动滑块或使用方向键精细微调对比位置"
              : "Drag divider or use arrow keys for fine comparison"}
          </span>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={approved ? "secondary" : "outline"}
              onClick={() => {
                const next = !approved;
                setApproved(next);
                playSound(next ? "slideConfirm" : "toggleOff", { volume: 0.5 });
              }}
              className={cn(
                "h-7 rounded-full px-3 text-xs",
                approved && "text-emerald-600 dark:text-emerald-400",
              )}
            >
              <CheckCircle2 className="size-3.5" />
              {approved
                ? isZh
                  ? "已通过审片"
                  : "Approved"
                : isZh
                  ? "通过审片"
                  : "Approve"}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={handleExport}
              className="h-7 rounded-full px-3 text-xs"
            >
              {exported ? <Check className="size-3.5" /> : <Download className="size-3.5" />}
              {exported
                ? isZh
                  ? "已导出 LUT"
                  : "LUT Exported"
                : isZh
                  ? "导出成片"
                  : "Export"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
