"use client";

import { useEffect, useId, useState } from "react";
import { ArrowUpRight, Telescope } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AgentTrace, type TraceStep } from "@/components/ui/agent-trace";
import { AiStatus } from "@/components/ui/ai-status";
import { ContextCards } from "@/components/ui/context-cards";
import { WebSearchAnswer, WebSearchReference } from "@/components/ui/web-search";
import { playSound } from "@/lib/sounds";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

export default function ResearchBrief({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const evidence = [
    {
      id: "tickets",
      title: isZh ? "夜场检票记录" : "Evening admissions",
      source: "tickets.csv",
      body: isZh
        ? "上周五共检票 500 次，其中 18:00 至 19:00 有 310 次。"
        : "Of 500 tickets scanned last Friday, 310 were scanned from 18:00 to 19:00.",
    },
    {
      id: "shift",
      title: isZh ? "现场值班日志" : "Floor team log",
      source: "shift.md",
      body: isZh
        ? "18:20 主入口排队 14 分钟。19:30 等候时间降至 3 分钟。当晚仅开放一个入口。"
        : "The line reached 14 minutes at 18:20 and fell to 3 minutes by 19:30. One entrance was open.",
    },
    {
      id: "survey",
      title: isZh ? "出口问卷" : "Exit survey",
      source: "survey.pdf",
      body: isZh
        ? "受访的 90 人中，36 人表示如果晚场有导览，愿意推迟至 19:30 入场。"
        : "Of 90 respondents, 36 would arrive at 19:30 if a guided tour were offered then.",
    },
  ];

  const topics = [
    {
      question: isZh ? "美术馆夜场何时需要增派人手？" : "When does the museum need extra staff?",
      summary: isZh
        ? "建议周五 18:00 至 19:00 试开第二个入口。上周五 62% 的访客集中在这个小时入场，排队时间一度达到 14 分钟。"
        : "Try a second entrance from 18:00 to 19:00 on Friday. Last Friday 62% of visitors arrived in that hour and the line reached 14 minutes.",
      refs: [0, 1],
    },
    {
      question: isZh ? "如何分散入场高峰？" : "How could we spread arrivals?",
      summary: isZh
        ? "试办 19:30 的夜间导览。这个时间点等候仅 3 分钟，40% 的受访者也愿意为了导览推迟入场。"
        : "Pilot a tour at 19:30. The line was only three minutes then, and 40% of respondents said they would come later for a tour.",
      refs: [1, 2],
    },
    {
      question: isZh ? "还缺哪些证据？" : "What evidence is missing?",
      summary: isZh
        ? "目前只有一个周五的记录，问卷反映的是意愿。建议再记录四周的实际入场时间和排队时长，分开比较有无导览的场次。"
        : "The logs cover one Friday and the survey measures intent. Track arrival and wait times for four more weeks, comparing evenings with and without a tour.",
      refs: [0, 1, 2],
    },
  ];

  const [topic, setTopic] = useState(0);
  const [activeChunkId, setActiveChunkId] = useState<string | null>(evidence[0].id);
  const [stage, setStage] = useState(3);
  const [traceOpen, setTraceOpen] = useState(false);
  const sourceId = useId();
  const [requested, setRequested] = useState(false);
  const current = topics[topic];
  const ready = stage === 3;
  const activeChunks = current.refs.map((i) => evidence[i]);

  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(() => {
      setStage(stage + 1);
      if (stage === 2) setTraceOpen(false);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [stage, ready]);

  function follow(index: number) {
    playSound("send", { volume: 0.55 });
    setRequested(true);
    setTopic(index);
    setActiveChunkId(evidence[topics[index].refs[0]].id);
    setTraceOpen(true);
    setStage(0);
  }

  const steps = [
    { id: "read", label: isZh ? "检索本地资料" : "Search local files", detail: "tickets.csv · shift.md · survey.pdf" },
    { id: "match", label: isZh ? "核对引用" : "Check references", detail: current.refs.map((i) => evidence[i].title).join(" · ") },
    { id: "draft", label: isZh ? "整理结论" : "Draft findings", detail: current.question },
  ].map<TraceStep>((entry, i) => ({
    ...entry,
    status: i < stage ? "done" : i === stage ? "running" : "pending",
  }));

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="@container mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border/70 bg-background text-sm text-foreground shadow-xs"
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3">
        <Telescope className="size-4 text-primary" />
        <h3 className="font-semibold tracking-tight">{isZh ? "深度研究" : "Research brief"}</h3>
        <span className="text-xs text-muted-foreground">
          · {isZh ? `${current.refs.length} 处来源` : `${current.refs.length} sources`}
        </span>
        <div className="ml-auto">
          <AiStatus
            state={ready ? "done" : stage === 2 ? "writing" : "researching"}
            label={
              ready
                ? isZh ? "研究完成" : "Ready"
                : stage === 2
                  ? isZh ? "整理结论" : "Synthesizing"
                  : isZh ? "核验来源" : "Researching"
            }
            timer={false}
          />
        </div>
      </header>

      <div className="grid divide-y divide-border/60 @[42rem]:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] @[42rem]:divide-x @[42rem]:divide-y-0">
        <div className="flex min-w-0 flex-col justify-between gap-4 p-5">
          <div className="space-y-3.5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.h4
                key={topic}
                initial={reduced ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={reduced ? { duration: 0 } : { duration: 0.16 }}
                className="text-base leading-snug font-semibold"
              >
                {current.question}
              </motion.h4>
            </AnimatePresence>

            <AgentTrace
              steps={steps}
              lang={isZh ? "zh" : "en"}
              open={traceOpen}
              onOpenChange={setTraceOpen}
              className="max-w-none rounded-xl border-border/60 shadow-none"
            />

            <AnimatePresence mode="wait">
              {ready && (
                <motion.div
                  key={`answer-${topic}`}
                  initial={reduced ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={reduced ? { duration: 0 } : SPRING}
                  className="space-y-3"
                >
                  <WebSearchAnswer
                    speed={requested ? 95 : 400}
                    className="text-sm leading-relaxed"
                    onComplete={() => {
                      if (requested) playSound("answerReady", { volume: 0.5 });
                      setRequested(false);
                    }}
                  >
                    {current.summary}
                  </WebSearchAnswer>
                  <div className="flex flex-wrap gap-1.5">
                    {current.refs.map((ref) => (
                      <WebSearchReference
                        key={ref}
                        index={ref + 1}
                        aria-controls={sourceId}
                        aria-pressed={activeChunkId === evidence[ref].id}
                        onClick={() => {
                          playSound("softTap", { volume: 0.45 });
                          setActiveChunkId(evidence[ref].id);
                        }}
                      >
                        {evidence[ref].title}
                      </WebSearchReference>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-3">
            <span className="text-xs text-muted-foreground">{isZh ? "继续追问" : "Follow up"}</span>
            {topics.map(
              ({ question }, i) =>
                i !== topic && (
                  <button
                    key={i}
                    type="button"
                    disabled={!ready}
                    onClick={() => follow(i)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-muted/70 px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-45 motion-safe:transition-colors"
                  >
                    {question}
                    <ArrowUpRight className="size-3" />
                  </button>
                ),
            )}
          </div>
        </div>

        <aside className="min-w-0 bg-muted/20 p-4">
          <ContextCards
            id={sourceId}
            lang={isZh ? "zh" : "en"}
            className="max-w-none rounded-none border-0 bg-transparent p-0 shadow-none dark:bg-transparent"
            chunks={activeChunks}
            activeId={activeChunkId}
            onActiveChange={setActiveChunkId}
          />
        </aside>
      </div>
    </motion.section>
  );
}
