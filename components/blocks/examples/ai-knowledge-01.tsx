"use client";

import { useEffect, useId, useState } from "react";
import { BookOpen, Files } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AiStatus } from "@/components/ui/ai-status";
import { ContextCards } from "@/components/ui/context-cards";
import { PromptBox } from "@/components/ui/prompt-box";
import { WebSearchAnswer, WebSearchReference } from "@/components/ui/web-search";
import { playSound } from "@/lib/sounds";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

export default function KnowledgeAssistant({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const passages = [
    {
      id: "arrival",
      source: "Residency.pdf · 02",
      title: isZh ? "报到时间" : "Check-in",
      terms: /报到|签到|抵达|到达|check[ -]?in|arriv/i,
      body: isZh
        ? "周五 14:00 开始报到。请在 18:00 前到北门的蓝色接待台领取工作证。"
        : "Check-in opens at 14:00 on Friday. Collect your badge at the blue desk by the north gate before 18:00.",
      answer: isZh
        ? "周五 14:00 至 18:00 到北门接待台报到。"
        : "Check in at the north gate on Friday between 14:00 and 18:00.",
    },
    {
      id: "bus",
      source: "Travel.md · 01",
      title: isZh ? "车站接驳" : "Station shuttle",
      terms: /接驳|车站|班车|交通|巴士|shuttle|station|bus|transport/i,
      body: isZh
        ? "周五 13:30 和 15:30 分别有一辆巴士从车站东出口出发，约 20 分钟后到达北门。"
        : "Two buses leave the station’s east exit on Friday at 13:30 and 15:30. The trip to the north gate takes about 20 minutes.",
      answer: isZh
        ? "车站东出口的接驳车于 13:30 和 15:30 发车。"
        : "Shuttles leave the east exit at 13:30 and 15:30.",
    },
    {
      id: "materials",
      source: "Studio.txt · 03",
      title: isZh ? "材料清单" : "Studio supplies",
      terms: /带|材料|工具|纸|画笔|supplies|bring|materials|tools|paper|brush/i,
      body: isZh
        ? "工作室提供纸张、墨水和围裙。请自带常用画笔和速写本，并在封面标好姓名。"
        : "Paper, ink and aprons are provided. Bring your own brushes and a sketchbook with your name on the cover.",
      answer: isZh
        ? "带上画笔和写有姓名的速写本即可。"
        : "Bring brushes and a labeled sketchbook.",
    },
  ];

  const examples = isZh
    ? ["如何接驳和报到？", "要带什么材料？"]
    : ["Shuttle and check-in?", "What should I bring?"];
  const [question, setQuestion] = useState(examples[0]);
  const [draft, setDraft] = useState("");
  const [activeId, setActiveId] = useState<string | null>("arrival");
  const [searching, setSearching] = useState(false);
  const [round, setRound] = useState(0);
  const sourceId = useId();
  const results = passages.filter((p) => p.terms.test(question));

  useEffect(() => {
    if (!searching || reduced) return;
    const timer = window.setTimeout(() => {
      setSearching(false);
      playSound("answerReady", { volume: 0.45 });
    }, 520);
    return () => window.clearTimeout(timer);
  }, [searching, round, reduced]);

  function ask(value: string) {
    const next = value.trim();
    if (!next) return;
    playSound("send", { volume: 0.6 });
    setQuestion(next);
    setActiveId(passages.find((p) => p.terms.test(next))?.id ?? null);
    setDraft("");
    setRound((r) => r + 1);
    if (!reduced) setSearching(true);
  }

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="@container mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border/70 bg-background text-sm text-foreground shadow-xs"
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3">
        <BookOpen className="size-4 text-primary" />
        <h3 className="font-semibold tracking-tight">{isZh ? "知识库问答" : "Knowledge base"}</h3>
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          · <Files className="size-3" /> {isZh ? "3 份文档" : "3 files"}
        </span>
        <div className="ml-auto">
          <AiStatus
            state={searching ? "researching" : "done"}
            label={
              searching
                ? isZh ? "检索中" : "Retrieving"
                : results.length
                  ? isZh ? `引用 ${results.length} 处` : `${results.length} cited`
                  : isZh ? "未命中" : "No match"
            }
            timer={false}
          />
        </div>
      </header>

      <div className="grid divide-y divide-border/60 @[42rem]:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] @[42rem]:divide-x @[42rem]:divide-y-0">
        <div className="flex min-w-0 flex-col justify-between">
          <div className="flex-1 space-y-4 p-5" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${round}-${question}`}
                initial={reduced ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={reduced ? { duration: 0 } : { duration: 0.16 }}
                className="space-y-3"
              >
                <p className="text-base leading-snug font-semibold [overflow-wrap:anywhere]">{question}</p>
                {results.length > 0 ? (
                  <div className="space-y-2.5">
                    {results.map((passage, index) => (
                      <div className="leading-relaxed" key={passage.id}>
                        <WebSearchAnswer
                          key={`${round}-${passage.id}`}
                          speed={round === 0 ? 500 : 85}
                          className="inline text-sm leading-relaxed"
                        >
                          {passage.answer}
                        </WebSearchAnswer>{" "}
                        <WebSearchReference
                          index={index + 1}
                          aria-controls={sourceId}
                          className="border-transparent bg-muted px-2 py-0.5 font-medium"
                          aria-label={isZh ? `查看来源 ${passage.source}` : `Show source ${passage.source}`}
                          aria-pressed={activeId === passage.id}
                          onClick={() => {
                            playSound("softTap", { volume: 0.45 });
                            setActiveId(passage.id);
                          }}
                        >
                          {passage.source.split(" · ")[0]}
                        </WebSearchReference>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="leading-relaxed text-muted-foreground">
                    {isZh
                      ? "文档中没有找到答案。试试报到、班车或材料。"
                      : "No match in these files. Try check-in, transport or supplies."}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="border-t border-border/60 bg-muted/15">
            <div className="flex flex-wrap gap-1.5 px-4 pt-2.5">
              {examples.map((query) => (
                <button
                  type="button"
                  key={query}
                  onClick={() => ask(query)}
                  className="cursor-pointer rounded-full bg-muted/70 px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground motion-safe:transition-colors"
                >
                  {query}
                </button>
              ))}
            </div>
            <PromptBox
              value={draft}
              onValueChange={setDraft}
              onSubmit={(prompt) => ask(prompt)}
              status={searching ? "streaming" : "idle"}
              placeholder={isZh ? ["向手册提问，例如：班车几点发车？", "试试询问报到时间或材料清单…"] : ["Ask the guide, e.g. when is the shuttle?", "Try check-in or supplies…"]}
              hint={isZh ? "基于文档回答" : "Grounded in docs"}
              labels={isZh ? { send: "提问", stop: "停止" } : { send: "Ask", stop: "Stop" }}
              className="w-full min-w-0 rounded-none border-0 bg-transparent shadow-none dark:bg-transparent"
            />
          </div>
        </div>

        <aside className="min-w-0 bg-muted/20 p-4">
          <ContextCards
            id={sourceId}
            lang={isZh ? "zh" : "en"}
            className="max-w-none rounded-none border-0 bg-transparent p-0 shadow-none dark:bg-transparent"
            chunks={results}
            activeId={activeId}
            onActiveChange={setActiveId}
          />
        </aside>
      </div>
    </motion.div>
  );
}
