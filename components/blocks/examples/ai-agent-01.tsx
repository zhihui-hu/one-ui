"use client";

import { useEffect, useState } from "react";
import { FileText, Terminal } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ActionApproval, type ApprovalStatus } from "@/components/ui/action-approval";
import { AiStatus } from "@/components/ui/ai-status";
import MatrixOrb, { type MatrixOrbState } from "@/components/ui/matrix-orb";
import { TaskPlan, type PlanAction, type PlanStep } from "@/components/ui/task-plan";
import { ToolChips, type ToolCall } from "@/components/ui/tool-chips";
import { playSound } from "@/lib/sounds";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

export default function EpisodeAgent({ isZh = false }: { isZh?: boolean }) {
  const lang = isZh ? "zh" : "en";
  const reduced = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [approval, setApproval] = useState<ApprovalStatus>("pending");

  const jobs = [
    {
      id: "transcript",
      label: isZh ? "读取第 12 期逐字稿" : "Read episode 12 transcript",
      tool: "read_file",
      detail: isZh ? "episode-12.txt · 已读取 182 行" : "episode-12.txt · Read 182 lines",
    },
    {
      id: "chapters",
      label: isZh ? "提取章节和时间戳" : "Extract chapter markers",
      tool: "segment",
      detail: isZh ? "发现 3 个章节，覆盖 24:16 的音频。" : "Matched three chapters across 24:16 of audio.",
    },
    {
      id: "notes",
      label: isZh ? "生成节目简介" : "Draft show notes",
      tool: "write_file",
      detail: isZh ? "+ notes.md\n+ 3 个章节\n+ 1 段简介" : "+ notes.md\n+ 3 chapters\n+ 1 summary",
    },
    {
      id: "review",
      label: skipped
        ? isZh ? "已跳过分享" : "Sharing skipped"
        : isZh ? "分享至制片组（模拟）" : "Share with producers (demo)",
      tool: "share",
      detail: isZh ? "已模拟分享至制片组。" : "Simulated delivery to the production team.",
    },
  ];

  const finished = index === jobs.length;
  const waiting = jobs[index]?.id === "review" && !running && approval === "pending";
  const state = finished
    ? "done"
    : waiting
      ? "waiting"
      : !running
        ? "paused"
        : index === 0
          ? "thinking"
          : index === 1
            ? "researching"
            : "executing";

  const orbState: MatrixOrbState = waiting ? "listening" : running ? "thinking" : "idle";

  const labels = isZh
    ? { done: "已完成", waiting: "等待授权", paused: index ? "已暂停" : "待启动", thinking: "思考中", researching: "检索章节", executing: "执行中" }
    : { done: "Complete", waiting: "Awaiting approval", paused: index ? "Paused" : "Ready", thinking: "Thinking", researching: "Finding chapters", executing: "Running" };

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      setIndex((prev) => {
        const next = prev + 1;
        if (next >= jobs.length - 1) {
          setRunning(false);
          playSound(next === jobs.length ? "agentDone" : "agentWaiting", { volume: 0.6 });
        }
        return next;
      });
    }, 1300);
    return () => window.clearTimeout(timer);
  }, [running, index, jobs.length]);

  const steps = jobs.map<PlanStep>(({ id, label }, i) => ({
    id,
    label,
    status: i < index ? "done" : i > index ? "pending" : running ? "running" : waiting ? "waiting" : "pending",
  }));

  const tools = jobs.slice(0, skipped ? index - 1 : index + Number(running)).map<ToolCall>((job, i) => ({
    id: job.id,
    label: job.tool,
    status: i === index ? "running" : "done",
    detail: i === index ? job.label : job.detail,
  }));

  function handleAction(action: PlanAction) {
    if (action === "reset") {
      playSound("reset", { volume: 0.65 });
      setIndex(0);
      setSkipped(false);
      setApproval("pending");
      setRunning(false);
    } else if (action === "skip") {
      playSound("softTap", { volume: 0.6 });
      setIndex(jobs.length);
      setSkipped(true);
      setApproval("declined");
      setRunning(false);
    } else {
      playSound(action === "pause" ? "close" : "pop", { volume: 0.65 });
      if (waiting && action !== "pause") setApproval("approved");
      setRunning(action !== "pause");
    }
  }

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="@container mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border/70 bg-background text-sm text-foreground shadow-xs"
    >
      <header className="flex flex-wrap items-center gap-2.5 border-b border-border/60 px-4 py-3">
        <MatrixOrb state={orbState} size={22} dots={7} color="currentColor" className="shrink-0 text-primary" />
        <h3 className="font-semibold tracking-tight">{isZh ? "Agent 执行工作台" : "Agent console"}</h3>
        <span className="font-mono text-xs text-muted-foreground">EP.12 · 24:16</span>
        <div className="ml-auto">
          <AiStatus
            state={state}
            label={labels[state]}
            timer={false}
            states={{ paused: { active: false, icon: <span className="size-2 rounded-full bg-muted-foreground/55" /> } }}
          />
        </div>
      </header>

      <div className="grid divide-y divide-border/60 @[40rem]:grid-cols-2 @[40rem]:divide-x @[40rem]:divide-y-0">
        <div className="min-w-0 space-y-3 p-4">
          <TaskPlan
            className="min-w-0 max-w-none rounded-none border-0 bg-transparent p-0 shadow-none dark:bg-transparent"
            lang={lang}
            heading={isZh ? "整理节目笔记" : "Prepare show notes"}
            steps={steps}
            onAction={handleAction}
          />
          <AnimatePresence>
            {waiting && (
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={reduced ? { duration: 0 } : SPRING}
                className="border-t border-border/60 pt-3"
              >
                <ActionApproval
                  lang={lang}
                  className="max-w-none rounded-xl border-primary/30 bg-primary/[0.04] shadow-none"
                  status={approval}
                  heading={isZh ? "允许分享节目笔记至制片组？" : "Share show notes with producers?"}
                  description={isZh ? "发送 notes.md 中的 3 个章节与简介（本地模拟）。" : "Deliver notes.md with 3 chapters and summary (local demo)."}
                  onDecision={(decision) => {
                    if (decision === "approve") {
                      playSound("success", { volume: 0.6 });
                      setApproval("approved");
                      setRunning(true);
                    } else if (decision === "decline") {
                      playSound("close", { volume: 0.55 });
                      setApproval("declined");
                      setSkipped(true);
                      setIndex(jobs.length);
                    }
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex min-w-0 flex-col divide-y divide-border/60 bg-muted/20">
          <div className="p-4">
            <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Terminal className="size-3.5" /> {isZh ? "工具日志" : "Tool calls"}
              <span className="ml-auto font-mono tabular-nums">
                {tools.length}/{jobs.length}
              </span>
            </h4>
            <ToolChips lang={lang} tools={tools} />
          </div>

          <div className="flex-1 space-y-2.5 p-4" aria-live="polite">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <FileText className="size-3.5 text-primary" /> notes.md
              </span>
              <span className="text-muted-foreground">
                {finished
                  ? skipped
                    ? isZh ? "仅保存草稿" : "Draft saved"
                    : isZh ? "已分享" : "Shared"
                  : index >= 2
                    ? isZh ? "实时输出" : "Live output"
                    : isZh ? "等待运行" : "Idle"}
              </span>
            </div>
            {index < 2 ? (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {isZh ? "启动计划后，将在此实时预览提取出的章节与摘要。" : "Start the plan to preview extracted chapters and summary here."}
              </p>
            ) : (
              <ol className="space-y-1">
                {(isZh ? ["开场", "在城市录音", "制作声音地图"] : ["Opening", "Field recording", "Building a sound map"]).map(
                  (chapter, i) => (
                    <motion.li
                      key={chapter}
                      initial={reduced ? false : { opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={reduced ? { duration: 0 } : { ...SPRING, delay: i * 0.05 }}
                      className="flex items-center gap-3 py-1 text-xs"
                    >
                      <span className="font-mono text-muted-foreground tabular-nums">
                        {["00:00", "02:40", "16:05"][i]}
                      </span>
                      <span className="font-medium">{chapter}</span>
                    </motion.li>
                  ),
                )}
              </ol>
            )}
            {index >= 3 && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {isZh
                  ? "跟随录音师走进街巷，把地铁、雨声和晨市编成一张城市声音地图。"
                  : "A field recordist maps the city in subway sounds, rain showers and early markets."}
              </p>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
