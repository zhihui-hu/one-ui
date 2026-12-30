"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, Cpu, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import MatrixOrb, { type MatrixOrbState } from "@/components/ui/matrix-orb";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type AgentMode = "standby" | "reasoning" | "streaming" | "alert";

const MODES: Record<
  AgentMode,
  {
    orbState: MatrixOrbState;
    color: string;
    tokensPerSec: string;
    contextUsed: string;
    latency: string;
    bars: number[];
    enLabel: string;
    zhLabel: string;
    enStatus: string;
    zhStatus: string;
  }
> = {
  standby: {
    orbState: "idle",
    color: "#3B82F6",
    tokensPerSec: "0 t/s",
    contextUsed: "12K / 128K",
    latency: "14 ms",
    bars: [22, 28, 24, 30, 26, 22, 25, 20],
    enLabel: "Standby",
    zhLabel: "待机",
    enStatus: "Core idle · awaiting dispatch",
    zhStatus: "核心待机 · 等待指令",
  },
  reasoning: {
    orbState: "thinking",
    color: "#8B5CF6",
    tokensPerSec: "68 t/s",
    contextUsed: "46K / 128K",
    latency: "38 ms",
    bars: [42, 65, 58, 82, 74, 90, 68, 79],
    enLabel: "Reasoning",
    zhLabel: "推理中",
    enStatus: "Chain of thought · 3 active branches",
    zhStatus: "深度推理 · 3 条并行分支",
  },
  streaming: {
    orbState: "listening",
    color: "#10B981",
    tokensPerSec: "142 t/s",
    contextUsed: "54K / 128K",
    latency: "21 ms",
    bars: [76, 88, 92, 85, 96, 90, 84, 94],
    enLabel: "Streaming",
    zhLabel: "流式输出",
    enStatus: "Streaming tokens to client",
    zhStatus: "正在向客户端流式推送",
  },
  alert: {
    orbState: "listening",
    color: "#F43F5E",
    tokensPerSec: "198 t/s",
    contextUsed: "118K / 128K",
    latency: "96 ms",
    bars: [95, 88, 100, 92, 98, 90, 100, 96],
    enLabel: "Alert",
    zhLabel: "高负载",
    enStatus: "Rate limit threshold approaching",
    zhStatus: "接近速率与上下文上限",
  },
};

const DENSITIES = [9, 11, 13] as const;
const ACCENTS = ["#3B82F6", "#8B5CF6", "#10B981", "#F43F5E", "#F59E0B"] as const;

export default function MatrixOrbPage({ isZh = false }: { isZh?: boolean }) {
  const [mode, setMode] = useState<AgentMode>("reasoning");
  const [dots, setDots] = useState<(typeof DENSITIES)[number]>(11);
  const [customColor, setCustomColor] = useState<string | null>(null);
  const [pulsing, setPulsing] = useState(false);
  const pulseTimer = useRef<number | null>(null);

  const active = MODES[mode];
  const color = customColor ?? active.color;

  useEffect(() => {
    return () => {
      if (pulseTimer.current) window.clearTimeout(pulseTimer.current);
    };
  }, []);

  const triggerPulse = () => {
    playSound("beacon", { volume: 0.45 });
    setPulsing(true);
    if (pulseTimer.current) window.clearTimeout(pulseTimer.current);
    pulseTimer.current = window.setTimeout(() => setPulsing(false), 700);
  };

  const labels = {
    idle: isZh ? active.zhStatus : active.enStatus,
    listening: isZh ? active.zhStatus : active.enStatus,
    thinking: isZh ? active.zhStatus : active.enStatus,
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <Card
        cornerRadius={28}
        className="mx-auto w-full max-w-[460px]"
        style={{ padding: "1.25rem", gap: "0.875rem" }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-xl bg-muted text-foreground">
              <Cpu className="size-3.5" />
            </span>
            <div>
              <h3 className="text-[14px] font-semibold tracking-tight text-foreground">
                {isZh ? "神经网络脉冲监控" : "Neural Agent Pulse"}
              </h3>
              <p className="text-[11px] text-muted-foreground">
                {isZh ? "实时令牌吞吐与状态矩阵" : "Live token throughput and matrix state"}
              </p>
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={triggerPulse}
            className="h-7 rounded-full px-2.5 text-xs"
          >
            <Zap className="size-3" />
            {isZh ? "触发脉冲" : "Pulse"}
          </Button>
        </div>

        <div className="relative flex items-center justify-center rounded-2xl border border-border/70 bg-muted/35 py-5">
          <div
            aria-hidden
            className="pointer-events-none absolute size-44 rounded-full border border-dashed border-foreground/10"
          />
          <MatrixOrb
            state={active.orbState}
            level={pulsing ? 1 : mode === "alert" ? 0.92 : undefined}
            size={184}
            color={color}
            dots={dots}
            labels={labels}
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-border/60 bg-muted/35 px-2.5 py-2">
            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <span>{isZh ? "吞吐率" : "Throughput"}</span>
              <Activity className="size-2.5" style={{ color }} />
            </div>
            <div className="mt-1 font-mono text-xs font-semibold text-foreground tabular-nums">
              {active.tokensPerSec}
            </div>
            <div className="mt-1.5 flex h-4 items-end gap-0.5" aria-hidden>
              {active.bars.map((height, index) => (
                <span
                  key={index}
                  className="flex-1 rounded-full transition-all duration-300"
                  style={{
                    height: `${pulsing ? Math.min(100, height + 18) : height}%`,
                    backgroundColor: color,
                    opacity: 0.35 + (index / active.bars.length) * 0.65,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border/60 bg-muted/35 px-2.5 py-2">
            <div className="text-[10px] text-muted-foreground">
              {isZh ? "上下文窗口" : "Context"}
            </div>
            <div className="mt-1 font-mono text-xs font-semibold text-foreground tabular-nums">
              {active.contextUsed}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width:
                    mode === "standby"
                      ? "14%"
                      : mode === "reasoning"
                        ? "38%"
                        : mode === "streaming"
                          ? "46%"
                          : "92%",
                  backgroundColor: color,
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-border/60 bg-muted/35 px-2.5 py-2">
            <div className="text-[10px] text-muted-foreground">
              {isZh ? "首字延迟" : "TTFT"}
            </div>
            <div className="mt-1 font-mono text-xs font-semibold text-foreground tabular-nums">
              {active.latency}
            </div>
            <div className="mt-1.5 font-mono text-[10px] text-muted-foreground">
              {dots}×{dots} {isZh ? "矩阵" : "grid"}
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <GlassTabs<AgentMode>
            size="sm"
            aria-label={isZh ? "代理运行模式" : "Agent pulse mode"}
            value={mode}
            onValueChange={(next) => {
              setMode(next);
              setCustomColor(null);
            }}
            options={(Object.keys(MODES) as AgentMode[]).map((key) => ({
              value: key,
              label: isZh ? MODES[key].zhLabel : MODES[key].enLabel,
            }))}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
          <div className="flex items-center gap-1">
            {DENSITIES.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => {
                  playSound("softTap", { volume: 0.45 });
                  setDots(count);
                }}
                className={cn(
                  "cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[11px] transition-colors",
                  dots === count
                    ? "border-foreground/25 bg-foreground text-background"
                    : "border-border/70 bg-background/70 text-muted-foreground hover:text-foreground",
                )}
              >
                {count}×{count}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {ACCENTS.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={swatch}
                onClick={() => {
                  playSound("notch", { volume: 0.45 });
                  setCustomColor(swatch);
                }}
                className={cn(
                  "size-4 cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110 dark:border-white/20",
                  color === swatch && "ring-2 ring-foreground ring-offset-2 ring-offset-background",
                )}
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
