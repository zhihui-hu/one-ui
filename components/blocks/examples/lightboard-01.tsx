"use client";

import * as React from "react";
import { Eraser, Paintbrush, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { Lightboard } from "@/components/ui/lightboard";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const COLORS = [
  { hex: "#38bdf8", en: "Cyan", zh: "青蓝" },
  { hex: "#34d399", en: "Emerald", zh: "翠绿" },
  { hex: "#fbbf24", en: "Amber", zh: "琥珀" },
  { hex: "#fb7185", en: "Coral", zh: "珊瑚红" },
  { hex: "#a78bfa", en: "Violet", zh: "紫罗兰" },
] as const;

const PRESETS = [
  "DEPLOY LIVE",
  "NOW BOARDING",
  "SYSTEMS OK",
  "BUILD 99.9%",
] as const;

type SpeedMode = "static" | "normal" | "fast";

const SPEED_MS: Record<SpeedMode, number> = {
  static: 0,
  normal: 85,
  fast: 45,
};

export default function Demo({ isZh = false }: { isZh?: boolean }) {
  const [text, setText] = React.useState<string>(PRESETS[0]);
  const [color, setColor] = React.useState<string>(COLORS[0].hex);
  const [speedMode, setSpeedMode] = React.useState<SpeedMode>("normal");
  const [interactive, setInteractive] = React.useState(true);
  const [boardKey, setBoardKey] = React.useState(0);

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <div className="w-full max-w-[640px] rounded-[28px] border border-black/12 bg-gradient-to-b from-zinc-200 via-zinc-100 to-zinc-200 p-4 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-white/12 dark:from-zinc-800 dark:via-zinc-900 dark:to-zinc-950 dark:shadow-[0_22px_48px_-14px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.12)]">
        <div className="mb-3 flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span className="relative flex size-2.5">
              <span
                className="absolute inline-flex size-full animate-ping rounded-full opacity-60"
                style={{ backgroundColor: color }}
              />
              <span
                className="relative inline-flex size-2.5 rounded-full"
                style={{ backgroundColor: color }}
              />
            </span>
            <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-700 uppercase dark:text-zinc-300">
              {isZh ? "LED 实时状态公告牌" : "LED Status Signboard · MK-IV"}
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1 rounded-full bg-black/6 px-2 py-0.5 dark:bg-white/8">
              <Radio className="size-2.5" style={{ color }} />
              {isZh ? "在线" : "LIVE"}
            </span>
            <span>36×9 MATRIX</span>
          </div>
        </div>

        <div className="rounded-2xl bg-black/90 p-1.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.85)]">
          <Lightboard
            key={boardKey}
            text={text.trim() || "ONE UI"}
            rows={9}
            cols={36}
            speed={SPEED_MS[speedMode]}
            color={color}
            interactive={interactive}
            className="border-white/10"
          />
        </div>

        <div className="mt-3.5 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESETS.map((preset) => (
              <Button
                key={preset}
                type="button"
                size="sm"
                variant={text === preset ? "default" : "outline"}
                onClick={() => {
                  playSound("softTap", { volume: 0.5 });
                  setText(preset);
                }}
                className="h-7 rounded-full px-2.5 font-mono text-[11px]"
              >
                {preset}
              </Button>
            ))}

            <input
              type="text"
              value={text}
              maxLength={24}
              onChange={(event) => setText(event.target.value.toUpperCase())}
              placeholder={isZh ? "输入自定义看板文字..." : "Type custom message..."}
              aria-label={isZh ? "自定义公告牌文字" : "Custom signboard text"}
              className="h-7 min-w-[140px] flex-1 rounded-full border border-black/12 bg-white/85 px-3 font-mono text-xs text-zinc-900 uppercase outline-none placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-ring dark:border-white/12 dark:bg-zinc-950/80 dark:text-zinc-100"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/8 pt-2.5 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <GlassTabs<SpeedMode>
                size="sm"
                aria-label={isZh ? "滚动速度" : "Scroll speed"}
                value={speedMode}
                onValueChange={setSpeedMode}
                options={[
                  { value: "static", label: isZh ? "静止" : "Static" },
                  { value: "normal", label: isZh ? "标准" : "Normal" },
                  { value: "fast", label: isZh ? "高速" : "Fast" },
                ]}
              />

              <Button
                type="button"
                size="sm"
                variant={interactive ? "secondary" : "outline"}
                onClick={() => {
                  playSound(interactive ? "toggleOff" : "toggleOn", { volume: 0.45 });
                  setInteractive((prev) => !prev);
                }}
                className="h-7 rounded-full px-2.5 text-xs"
              >
                <Paintbrush className="size-3" />
                {interactive
                  ? isZh
                    ? "绘制开启"
                    : "Paint on"
                  : isZh
                    ? "绘制关闭"
                    : "Paint off"}
              </Button>

              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                onClick={() => {
                  playSound("reset", { volume: 0.45 });
                  setBoardKey((k) => k + 1);
                }}
                aria-label={isZh ? "清除手绘点阵" : "Clear painted pixels"}
                title={isZh ? "清除手绘点阵" : "Clear paint"}
                className="size-7 rounded-full"
              >
                <Eraser className="size-3.5" />
              </Button>
            </div>

            <div className="flex items-center gap-1.5">
              {COLORS.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  aria-label={isZh ? swatch.zh : swatch.en}
                  title={isZh ? swatch.zh : swatch.en}
                  onClick={() => {
                    playSound("notch", { volume: 0.45 });
                    setColor(swatch.hex);
                  }}
                  className={cn(
                    "size-4.5 cursor-pointer rounded-full transition-transform hover:scale-110",
                    color === swatch.hex && "ring-2 ring-foreground ring-offset-2 ring-offset-background",
                  )}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
