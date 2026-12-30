"use client";

import { useEffect, useState } from "react";
import { Mic, MicOff, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import FluidOrb from "@/components/ui/fluid-orb";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type AssistantState = "idle" | "listening" | "thinking" | "speaking";

const STATE_CONFIG: Record<
  AssistantState,
  {
    color: string;
    scale: number;
    latency: string;
    dotClass: string;
    enLabel: string;
    zhLabel: string;
    enTranscript: string;
    zhTranscript: string;
  }
> = {
  idle: {
    color: "#3B82F6",
    scale: 0.92,
    latency: "18 ms",
    dotClass: "bg-sky-500",
    enLabel: "Idle",
    zhLabel: "待命",
    enTranscript: "Tap the orb or pick a prompt to start a live voice session.",
    zhTranscript: "点击光球或选择下方建议，开始实时语音对话。",
  },
  listening: {
    color: "#10B981",
    scale: 1.04,
    latency: "24 ms",
    dotClass: "bg-emerald-500",
    enLabel: "Listening",
    zhLabel: "聆听中",
    enTranscript: "Listening... \"Summarize today's design review and list open blockers.\"",
    zhTranscript: "正在聆听... “总结今天的设计评审，并列出待解决的阻塞项。”",
  },
  thinking: {
    color: "#8B5CF6",
    scale: 0.96,
    latency: "42 ms",
    dotClass: "bg-violet-500",
    enLabel: "Thinking",
    zhLabel: "思考中",
    enTranscript: "Synthesizing 14 notes from Design System v4 and Q4 roadmap...",
    zhTranscript: "正在整理设计系统 v4 与 Q4 路线图中的 14 条记录...",
  },
  speaking: {
    color: "#0EA5E9",
    scale: 1.06,
    latency: "31 ms",
    dotClass: "bg-cyan-500",
    enLabel: "Speaking",
    zhLabel: "回复中",
    enTranscript: "Three action items ready: finalize glass tokens, ship motion audit, and review mobile spacing.",
    zhTranscript: "已整理 3 项关键待办：确认玻璃材质 Token、完成动效审查、复核移动端间距。",
  },
};

const PROMPTS = [
  {
    id: "review",
    en: "Summarize design review",
    zh: "总结设计评审",
    enReply: "Three action items ready: finalize glass tokens, ship motion audit, and review mobile spacing.",
    zhReply: "已整理 3 项关键待办：确认玻璃材质 Token、完成动效审查、复核移动端间距。",
  },
  {
    id: "release",
    en: "Draft release notes",
    zh: "起草发布日志",
    enReply: "Release 2.4 highlights: 38% faster shader boot, tactile sound presets, and improved dark mode contrast.",
    zhReply: "2.4 版本亮点：着色器启动提速 38%、新增触感音效预设、全面优化暗色对比度。",
  },
  {
    id: "schedule",
    en: "Check afternoon syncs",
    zh: "查看下午日程",
    enReply: "You have two meetings left: Motion Critique at 2:30 PM and Registry Sync at 4:00 PM.",
    zhReply: "今天下午还有两场会议：14:30 动效评审，以及 16:00 组件注册表同步。",
  },
] as const;

export default function FluidOrbPage({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [state, setState] = useState<AssistantState>("listening");
  const [muted, setMuted] = useState(false);
  const [activePrompt, setActivePrompt] = useState<string | null>(null);
  const [customReply, setCustomReply] = useState<string | null>(null);

  const config = STATE_CONFIG[state];

  useEffect(() => {
    if (!activePrompt) return;
    const prompt = PROMPTS.find((item) => item.id === activePrompt);
    if (!prompt) return;

    const timer = window.setTimeout(() => {
      setState("speaking");
      setCustomReply(isZh ? prompt.zhReply : prompt.enReply);
      playSound("answerReady", { volume: 0.45 });
    }, 900);

    return () => window.clearTimeout(timer);
  }, [activePrompt, isZh]);

  const handleStateChange = (next: AssistantState) => {
    setActivePrompt(null);
    setCustomReply(null);
    setState(next);
    if (next === "listening" && muted) setMuted(false);
  };

  const handlePromptClick = (id: string) => {
    playSound("tap", { volume: 0.55 });
    setMuted(false);
    setCustomReply(null);
    setActivePrompt(id);
    setState("thinking");
  };

  const handleMuteToggle = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    playSound(nextMuted ? "voiceLeave" : "voiceJoin", { volume: 0.5 });
    if (nextMuted && state === "listening") {
      setState("idle");
    } else if (!nextMuted && state === "idle") {
      setState("listening");
    }
  };

  const handleReset = () => {
    playSound("reset", { volume: 0.5 });
    setActivePrompt(null);
    setCustomReply(null);
    setMuted(false);
    setState("idle");
  };

  const transcript =
    state === "speaking" && customReply
      ? customReply
      : isZh
        ? config.zhTranscript
        : config.enTranscript;

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <Card
        cornerRadius={28}
        className="mx-auto w-full max-w-[440px]"
        style={{ padding: "1.25rem", gap: "1rem" }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-muted/60 px-2.5 py-1 text-[11px] font-medium text-foreground">
              <span className="relative flex size-2">
                {!reduced && state !== "idle" && (
                  <span
                    className={cn(
                      "absolute inline-flex size-full animate-ping rounded-full opacity-60",
                      config.dotClass,
                    )}
                  />
                )}
                <span className={cn("relative inline-flex size-2 rounded-full", config.dotClass)} />
              </span>
              {isZh ? "One Voice 实时引擎" : "One Voice Studio"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground tabular-nums">
            <Volume2 className="size-3.5 text-foreground/60" />
            <span>{config.latency}</span>
          </div>
        </div>

        <div className="relative flex flex-col items-center justify-center py-3">
          <div
            aria-hidden
            className="pointer-events-none absolute size-52 rounded-full blur-3xl transition-colors duration-500"
            style={{
              backgroundColor: config.color,
              opacity: state === "idle" ? 0.14 : 0.24,
            }}
          />

          {!reduced && (state === "listening" || state === "speaking") && (
            <motion.span
              aria-hidden
              className="pointer-events-none absolute size-44 rounded-full border"
              style={{ borderColor: `${config.color}44` }}
              animate={{ scale: [0.96, 1.14, 0.96], opacity: [0.55, 0.1, 0.55] }}
              transition={{ duration: state === "speaking" ? 1.8 : 2.6, repeat: Infinity, ease: "easeInOut" }}
            />
          )}

          <motion.button
            type="button"
            onClick={() => {
              playSound("pop", { volume: 0.5 });
              const order: AssistantState[] = ["idle", "listening", "thinking", "speaking"];
              const next = order[(order.indexOf(state) + 1) % order.length];
              handleStateChange(next);
            }}
            aria-label={isZh ? "切换语音助手状态" : "Cycle voice assistant state"}
            animate={reduced ? undefined : { scale: config.scale }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="relative cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <FluidOrb
              size={168}
              color={muted ? "#64748B" : config.color}
              className="shadow-[0_14px_36px_-10px_rgba(0,0,0,0.35)]"
            />
          </motion.button>
        </div>

        <div className="flex justify-center">
          <GlassTabs<AssistantState>
            size="sm"
            aria-label={isZh ? "语音助手状态" : "Voice assistant state"}
            value={state}
            onValueChange={handleStateChange}
            options={(Object.keys(STATE_CONFIG) as AssistantState[]).map((key) => ({
              value: key,
              label: isZh ? STATE_CONFIG[key].zhLabel : STATE_CONFIG[key].enLabel,
            }))}
          />
        </div>

        <div className="min-h-[68px] rounded-2xl border border-border/70 bg-muted/45 px-3.5 py-2.5">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
            <Sparkles className="size-3 text-foreground/60" />
            <span>{isZh ? "实时转写" : "Live transcript"}</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={`${state}-${transcript}`}
              initial={reduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="text-xs leading-relaxed text-foreground/90"
            >
              {muted
                ? isZh
                  ? "麦克风已静音，点击下方按钮恢复语音输入。"
                  : "Microphone muted. Unmute below to resume voice capture."
                : transcript}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PROMPTS.map((item) => {
            const selected = activePrompt === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePromptClick(item.id)}
                className={cn(
                  "cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  selected
                    ? "border-foreground/25 bg-foreground text-background"
                    : "border-border/80 bg-background/70 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                )}
              >
                {isZh ? item.zh : item.en}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-border/60 pt-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={muted ? "destructive" : "secondary"}
              onClick={handleMuteToggle}
              className="h-8 rounded-full px-3 text-xs"
            >
              {muted ? <MicOff className="size-3.5" /> : <Mic className="size-3.5" />}
              {muted
                ? isZh
                  ? "已静音"
                  : "Muted"
                : isZh
                  ? "麦克风开启"
                  : "Mic live"}
            </Button>
            <span className="text-[11px] text-muted-foreground">
              {isZh ? "48 kHz · 低延迟" : "48 kHz · Low latency"}
            </span>
          </div>

          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            onClick={handleReset}
            aria-label={isZh ? "重置会话" : "Reset session"}
            className="rounded-full"
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
