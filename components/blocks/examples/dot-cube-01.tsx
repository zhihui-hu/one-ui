"use client";

import { useState } from "react";
import { Activity, Pause, Play, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DotField } from "@/components/ui/dot-field";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type TelemetryPreset = "balanced" | "high" | "eco";

const PRESETS: Record<
  TelemetryPreset,
  {
    fps: string;
    nodes: string;
    scaleClass: string;
    enLabel: string;
    zhLabel: string;
  }
> = {
  balanced: {
    fps: "60 FPS",
    nodes: "98",
    scaleClass: "scale-100",
    enLabel: "Balanced",
    zhLabel: "均衡",
  },
  high: {
    fps: "120 FPS",
    nodes: "152",
    scaleClass: "scale-110",
    enLabel: "Dense",
    zhLabel: "高密",
  },
  eco: {
    fps: "30 FPS",
    nodes: "64",
    scaleClass: "scale-90",
    enLabel: "Eco",
    zhLabel: "节能",
  },
};

const TINTS = [
  { id: "mono", className: "text-foreground", dot: "#18181B", en: "Mono", zh: "单色" },
  { id: "cyan", className: "text-sky-500", dot: "#0EA5E9", en: "Cyan", zh: "青蓝" },
  { id: "emerald", className: "text-emerald-500", dot: "#10B981", en: "Emerald", zh: "翠绿" },
  { id: "amber", className: "text-amber-500", dot: "#F59E0B", en: "Amber", zh: "琥珀" },
] as const;

const CLUSTERS = [
  { region: "us-east-1", ping: "14 ms", load: "38%" },
  { region: "eu-west-2", ping: "29 ms", load: "44%" },
  { region: "ap-northeast-1", ping: "41 ms", load: "27%" },
] as const;

export default function DotCubeBlock({ isZh = false }: { isZh?: boolean }) {
  const [shape, setShape] = useState<"cube" | "sphere">("cube");
  const [paused, setPaused] = useState(false);
  const [preset, setPreset] = useState<TelemetryPreset>("balanced");
  const [tintId, setTintId] = useState<(typeof TINTS)[number]["id"]>("mono");

  const activePreset = PRESETS[preset];
  const activeTint = TINTS.find((t) => t.id === tintId) ?? TINTS[0];

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <Card
        cornerRadius={28}
        className="mx-auto w-full max-w-[460px]"
        style={{ padding: "1.25rem", gap: "0.875rem" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
                {isZh ? "空间计算遥测" : "Spatial Compute"}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                <Activity className="size-2.5" />
                {paused ? (isZh ? "已暂停" : "PAUSED") : activePreset.fps}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {isZh ? "划过 3D 粒子场触发流体形变" : "Move pointer across the 3D field to displace nodes"}
            </p>
          </div>

          <GlassTabs<"cube" | "sphere">
            size="sm"
            aria-label={isZh ? "点阵形状" : "Dot matrix shape"}
            value={shape}
            onValueChange={setShape}
            options={[
              { value: "cube", label: isZh ? "立方" : "Cube" },
              { value: "sphere", label: isZh ? "球体" : "Sphere" },
            ]}
          />
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-muted/35">
          <div className="pointer-events-none absolute top-2.5 left-3 z-10 flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
            <span>{shape === "cube" ? "AXIS · XYZ-90" : "AXIS · ORBIT-360"}</span>
          </div>
          <div className="pointer-events-none absolute top-2.5 right-3 z-10 font-mono text-[10px] text-muted-foreground tabular-nums">
            {activePreset.nodes} {isZh ? "节点" : "NODES"}
          </div>

          <DotField
            className={cn(
              "h-56 transition-transform duration-300",
              activePreset.scaleClass,
              activeTint.className,
            )}
            role="img"
            shape={shape}
            paused={paused}
            aria-label={isZh ? "3D 点阵交互画布" : "Interactive 3D dot matrix"}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                playSound(paused ? "toggleOn" : "toggleOff", { volume: 0.5 });
                setPaused((prev) => !prev);
              }}
              className="h-7 rounded-full px-2.5 text-xs"
            >
              {paused ? <Play className="size-3" /> : <Pause className="size-3" />}
              {paused ? (isZh ? "继续" : "Resume") : isZh ? "暂停" : "Pause"}
            </Button>

            <GlassTabs<TelemetryPreset>
              size="sm"
              aria-label={isZh ? "密度模式" : "Density preset"}
              value={preset}
              onValueChange={setPreset}
              options={(Object.keys(PRESETS) as TelemetryPreset[]).map((key) => ({
                value: key,
                label: isZh ? PRESETS[key].zhLabel : PRESETS[key].enLabel,
              }))}
            />
          </div>

          <div className="flex items-center gap-1.5">
            {TINTS.map((tint) => (
              <button
                key={tint.id}
                type="button"
                aria-label={isZh ? tint.zh : tint.en}
                onClick={() => {
                  playSound("notch", { volume: 0.45 });
                  setTintId(tint.id);
                }}
                className={cn(
                  "size-4 cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110 dark:border-white/20",
                  tintId === tint.id && "ring-2 ring-foreground ring-offset-2 ring-offset-background",
                )}
                style={{ backgroundColor: tint.dot }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-border/60 pt-3">
          {CLUSTERS.map((cluster) => (
            <div
              key={cluster.region}
              className="rounded-xl border border-border/60 bg-muted/35 px-2.5 py-2"
            >
              <div className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                <Radio className="size-2.5 text-emerald-500" />
                <span className="truncate font-mono">{cluster.region}</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between font-mono text-xs font-semibold text-foreground tabular-nums">
                <span>{cluster.ping}</span>
                <span className="text-[10px] font-normal text-muted-foreground">{cluster.load}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
