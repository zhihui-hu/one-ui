"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Columns2, Feather, Orbit, Zap } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AiStatus } from "@/components/ui/ai-status";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ModelPicker, type PickerModel } from "@/components/ui/model-picker";
import { StreamingResponse } from "@/components/ui/streaming-response";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

export default function ModelComparison({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const models = [
    {
      id: "muse",
      name: "Muse",
      provider: "One Studio",
      description: isZh ? "富有画面感与温度" : "Expressive and warm",
      speed: 4,
      intelligence: 5,
      latency: 640,
      icon: <Feather className="size-4 text-primary" />,
      compose: (name: string) =>
        isZh
          ? `把日常的小灵感留在 **「${name}」**。今天的一句话，也许就是明天的第一章。`
          : `Leave a little inspiration in **${name}**. A line from today might become the first chapter of tomorrow.`,
    },
    {
      id: "swift",
      name: "Swift",
      provider: "One Studio",
      description: isZh ? "短促有力，直奔主题" : "Punchy and direct",
      speed: 5,
      intelligence: 3,
      latency: 290,
      icon: <Zap className="size-4 text-primary" />,
      compose: (name: string) =>
        isZh
          ? `打开 **「${name}」**，记下今天。三分钟，留住一个好点子。`
          : `Open **${name}**. Take three minutes. Save one good idea before it slips away.`,
    },
    {
      id: "atlas",
      name: "Atlas",
      provider: "One Studio",
      description: isZh ? "功能导向，清晰克制" : "Structured and feature-led",
      speed: 3,
      intelligence: 5,
      latency: 820,
      icon: <Orbit className="size-4 text-primary" />,
      compose: (name: string) =>
        isZh
          ? `**「${name}」** 是一款私人日记。用文字和照片记录每天的片段，在时间线上重温它们。`
          : `**${name}** is a private journal for your words and photos. Save moments as they happen and revisit them on a personal timeline.`,
    },
  ];

  const pickerModels: PickerModel[] = models.map(({ id, name, provider, description, speed, intelligence, icon }) => ({
    id,
    name,
    provider,
    description,
    speed,
    intelligence,
    icon,
  }));

  const presets = isZh ? ["Daylight", "晨光笔记", "Stillness"] : ["Daylight", "Folio", "Stillness"];
  const [pair, setPair] = useState<[string, string]>(["muse", "swift"]);
  const [product, setProduct] = useState("Daylight");
  const [input, setInput] = useState("Daylight");
  const [round, setRound] = useState(0);
  const [comparing, setComparing] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  useEffect(() => {
    if (!comparing || reduced) return;
    const timer = window.setTimeout(() => {
      setComparing(false);
      playSound("answerReady", { volume: 0.45 });
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [comparing, round, reduced]);

  function compare(nextName?: string) {
    const target = (nextName ?? input).trim();
    if (!target) return;
    playSound("send", { volume: 0.6 });
    setInput(target);
    setProduct(target);
    setWinner(null);
    setRound((r) => r + 1);
    if (!reduced) setComparing(true);
  }

  function swapModel(side: 0 | 1, nextId: string) {
    playSound("softTap", { volume: 0.5 });
    setPair((prev) => {
      if (prev[1 - side] === nextId) return [prev[1], prev[0]];
      return side === 0 ? [nextId, prev[1]] : [prev[0], nextId];
    });
    setWinner(null);
    setRound((r) => r + 1);
    if (!reduced) setComparing(true);
  }

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="@container mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border/70 bg-background text-sm text-foreground shadow-xs"
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3">
        <Columns2 className="size-4 text-primary" />
        <h3 className="font-semibold tracking-tight">{isZh ? "多模型对比" : "Model comparison"}</h3>
        <div className="ml-auto">
          <AiStatus
            state={comparing ? "writing" : "done"}
            label={
              comparing
                ? isZh ? "并行生成" : "Comparing"
                : winner
                  ? isZh ? "已选定" : "Selected"
                  : isZh ? "就绪" : "Ready"
            }
            timer={false}
          />
        </div>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          compare();
        }}
        className="flex flex-wrap items-center gap-2.5 border-b border-border/60 bg-muted/20 px-4 py-3"
      >
        <label className="flex min-w-0 flex-1 basis-56 items-center gap-2">
          <span className="shrink-0 text-xs text-muted-foreground">
            {isZh ? "应用名称" : "App name"}
          </span>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={40}
            className="h-8 min-w-0 flex-1"
          />
        </label>
        <div className="flex items-center gap-1">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => compare(preset)}
              className="cursor-pointer rounded-full bg-muted/70 px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground motion-safe:transition-colors"
            >
              {preset}
            </button>
          ))}
        </div>
        <Button size="sm" type="submit" disabled={!input.trim() || comparing}>
          {isZh ? "对比" : "Compare"} <ArrowRight />
        </Button>
      </form>

      <div className="grid divide-y divide-border/60 @lg:grid-cols-2 @lg:divide-x @lg:divide-y-0">
        {pair.map((modelId, side) => {
          const entry = models.find((m) => m.id === modelId) ?? models[0];
          const answer = entry.compose(product);
          const charCount = Array.from(answer.replaceAll("**", "")).length;
          const selected = winner === entry.id;
          return (
            <section
              key={side}
              data-selected={selected}
              className={cn(
                "flex min-w-0 flex-col gap-4 p-4 motion-safe:transition-colors",
                selected && "bg-primary/[0.04]",
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                <ModelPicker
                  models={pickerModels}
                  value={entry.id}
                  onChange={(next) => swapModel(side as 0 | 1, next)}
                  searchable={false}
                  labels={isZh ? { trigger: (name) => name, list: "切换模型", speed: "速度", intelligence: "推理" } : undefined}
                />
                <div className="ml-auto flex items-center gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
                  <span>
                    <AnimatedCounter value={entry.latency} suffix="ms" />
                  </span>
                  <span>·</span>
                  <span>
                    <AnimatedCounter value={charCount} suffix={isZh ? " 字" : " ch"} />
                  </span>
                </div>
              </div>

              <div className="min-h-24 flex-1 [overflow-wrap:anywhere]">
                <StreamingResponse
                  key={`${round}-${entry.id}`}
                  text={answer}
                  status={comparing ? "streaming" : "done"}
                  speed={14}
                  actions={!comparing}
                  labels={isZh ? { copy: "复制", copied: "已复制", goodResponse: "不错", badResponse: "一般" } : undefined}
                  className="text-sm"
                />
              </div>

              <Button
                size="sm"
                type="button"
                variant={selected ? "default" : "outline"}
                aria-label={isZh ? `选择 ${entry.name}` : `Choose ${entry.name}`}
                aria-pressed={selected}
                onClick={() => {
                  playSound(selected ? "softTap" : "success", { volume: 0.55 });
                  setWinner(selected ? null : entry.id);
                }}
              >
                {selected && <Check />}
                {selected ? (isZh ? "已选用" : "Selected") : (isZh ? "选用这版" : "Choose this one")}
              </Button>
            </section>
          );
        })}
      </div>
    </motion.div>
  );
}
