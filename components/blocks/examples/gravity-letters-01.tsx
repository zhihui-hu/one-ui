"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import GravityLetters from "@/components/ui/gravity-letters";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const PRESETS = ["ONE UI", "MOTION", "GLASS", "DESIGN"] as const;

type GravityMode = "moon" | "earth" | "heavy";

const GRAVITY_VALUES: Record<GravityMode, number> = {
  moon: 340,
  earth: 820,
  heavy: 1480,
};

const PALETTES = [
  { id: "ink", color: "currentColor", swatch: "#18181B", en: "Ink", zh: "墨黑" },
  { id: "cobalt", color: "#2563EB", swatch: "#2563EB", en: "Cobalt", zh: "钴蓝" },
  { id: "vermilion", color: "#E11D48", swatch: "#E11D48", en: "Vermilion", zh: "朱红" },
  { id: "emerald", color: "#059669", swatch: "#059669", en: "Emerald", zh: "翠绿" },
  { id: "amber", color: "#D97706", swatch: "#D97706", en: "Amber", zh: "琥珀" },
] as const;

export default function GravityLettersPage({ isZh = false }: { isZh?: boolean }) {
  const [phrase, setPhrase] = useState<string>(PRESETS[0]);
  const [gravityMode, setGravityMode] = useState<GravityMode>("earth");
  const [paletteId, setPaletteId] = useState<(typeof PALETTES)[number]["id"]>("ink");
  const [stageKey, setStageKey] = useState(0);
  const [dropCount, setDropCount] = useState(0);

  const palette = PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0];

  const items = useMemo(() => {
    const cleaned = phrase.replace(/\s+/g, "").toUpperCase();
    return cleaned.length > 0 ? Array.from(cleaned) : undefined;
  }, [phrase]);

  const handleReset = () => {
    playSound("reset", { volume: 0.55 });
    setStageKey((k) => k + 1);
    setDropCount(0);
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <Card
        cornerRadius={28}
        className="mx-auto w-full max-w-[580px]"
        style={{ padding: "1.25rem", gap: "0.875rem" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-muted/60 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              <Sparkles className="size-3 text-foreground/70" />
              {isZh ? "动态排版海报实验室" : "Edition 04 · Kinetic Poster"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {dropCount} {isZh ? "字形" : "glyphs"}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleReset}
              className="h-7 rounded-full px-2.5 text-xs"
            >
              <RotateCcw className="size-3" />
              {isZh ? "重播" : "Replay"}
            </Button>
          </div>
        </div>

        <GravityLetters
          key={stageKey}
          items={items}
          type="both"
          gravity={GRAVITY_VALUES[gravityMode]}
          size={34}
          color={palette.color}
          maxGlyphs={48}
          data-interactive
          onPointerDown={() => {
            setDropCount((c) => Math.min(48, c + 1));
            playSound("plop", { volume: 0.4 });
          }}
          className="relative h-[260px] w-full cursor-crosshair rounded-2xl border border-border/80 bg-[radial-gradient(circle_at_1px_1px,rgba(128,128,128,0.16)_1px,transparent_0)] bg-[length:18px_18px] bg-muted/30"
        >
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <span className="text-4xl font-bold tracking-[0.16em] text-foreground/[0.06] uppercase sm:text-5xl">
              {phrase.trim() || "ONE UI"}
            </span>
            <span className="mt-2 rounded-full border border-border/60 bg-background/70 px-3 py-1 text-[11px] font-medium text-muted-foreground backdrop-blur-sm">
              {isZh ? "点击或长按画布投放字母" : "Click or hold anywhere to pour letters"}
            </span>
          </div>
        </GravityLetters>

        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESETS.map((preset) => (
              <Button
                key={preset}
                type="button"
                size="sm"
                variant={phrase === preset ? "default" : "outline"}
                onClick={() => {
                  playSound("softTap", { volume: 0.5 });
                  setPhrase(preset);
                }}
                className="h-7 rounded-full px-3 font-mono text-[11px]"
              >
                {preset}
              </Button>
            ))}

            <input
              type="text"
              value={phrase}
              maxLength={16}
              onChange={(event) => setPhrase(event.target.value)}
              placeholder={isZh ? "输入自定义词..." : "Custom word..."}
              aria-label={isZh ? "自定义投放字符" : "Custom phrase"}
              className="h-7 min-w-[120px] flex-1 rounded-full border border-border bg-background/80 px-3 font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
            <GlassTabs<GravityMode>
              size="sm"
              aria-label={isZh ? "重力强度" : "Gravity preset"}
              value={gravityMode}
              onValueChange={setGravityMode}
              options={[
                { value: "moon", label: isZh ? "月球" : "Moon" },
                { value: "earth", label: isZh ? "标准" : "Earth" },
                { value: "heavy", label: isZh ? "超重" : "Heavy" },
              ]}
            />

            <div className="flex items-center gap-1.5">
              {PALETTES.map((swatch) => {
                const active = swatch.id === paletteId;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    aria-label={isZh ? swatch.zh : swatch.en}
                    title={isZh ? swatch.zh : swatch.en}
                    onClick={() => {
                      playSound("notch", { volume: 0.5 });
                      setPaletteId(swatch.id);
                    }}
                    className={cn(
                      "size-5 cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110 dark:border-white/20",
                      active && "ring-2 ring-foreground ring-offset-2 ring-offset-background",
                    )}
                    style={{
                      backgroundColor: swatch.swatch,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
