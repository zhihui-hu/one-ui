"use client";

import { useEffect, useRef, useState } from "react";
import { Feather, MessageSquare, Orbit, Plus, Zap } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AiStatus } from "@/components/ui/ai-status";
import { Button } from "@/components/ui/button";
import { ContextMeter } from "@/components/ui/context-meter";
import { ModelPicker, type PickerModel } from "@/components/ui/model-picker";
import { PromptBox, type PromptEffort } from "@/components/ui/prompt-box";
import { StreamingResponse, type StreamingResponseStatus } from "@/components/ui/streaming-response";
import { playSound } from "@/lib/sounds";

type Turn = {
  id: string;
  prompt: string;
  model: string;
  effort?: string;
  answer: string;
  status: StreamingResponseStatus;
};

type Thread = {
  id: string;
  title: string;
  turns: Turn[];
  draft: string;
  compacted?: boolean;
};

const SPRING = { type: "spring", stiffness: 320, damping: 30, mass: 0.9 } as const;

function writeDraft(topic: string, model: string, zh: boolean, effortId?: string) {
  const deep = effortId === "high" || effortId === "deep";
  if (model === "Swift") {
    return zh
      ? `**「${topic}」现已上线**\n\n在工作区右上角打开菜单即可体验新能力，响应耗时控制在毫秒级。`
      : `**${topic} is live**\n\nOpen the workspace menu in the top right to try it right away with instant feedback.`;
  }
  if (model === "Atlas") {
    return zh
      ? `### ${topic} 发布说明\n\n- **入口位置**：项目右上角操作菜单\n- **适用范围**：所有已同步的团队空间\n\n体验后欢迎在反馈栏告诉我们哪一步还可以更顺手。`
      : `### ${topic} release note\n\n- **Where to find it**: top-right project menu\n- **Availability**: all synced team workspaces\n\nAfter a quick spin, let us know which step we can streamline next.`;
  }
  if (deep) {
    return zh
      ? `从今天起，你可以在工作区体验**「${topic}」**。\n\n- 打开任意项目，从右上角菜单直接启动\n- 支持键盘快捷操作与自动保存进度\n\n用完后告诉我们，哪一步还能再快一点？`
      : `Meet **${topic}**, now in your workspace.\n\n- Open any project and start from the top-right menu\n- Works with keyboard shortcuts and automatic draft saves\n\nAfter a quick spin, tell us which step we could make even faster.`;
  }
  return zh
    ? `从今天起，你可以在工作区体验**「${topic}」**。打开一个项目，从右上角的菜单开始。用完后告诉我们，哪一步还能再快一点？`
    : `Meet **${topic}**, now in your workspace. Open a project and start from the menu in the top right. After a quick spin, tell us which step we could make even faster.`;
}

export default function ChatWorkspace({ isZh = false }: { isZh?: boolean }) {
  const models: PickerModel[] = [
    {
      id: "Muse",
      name: "Muse",
      provider: "One Studio",
      description: isZh ? "语气自然，适合产品文案与润色" : "Natural tone for product copy and polish",
      speed: 4,
      intelligence: 5,
      icon: <Feather className="size-4 text-primary" />,
    },
    {
      id: "Swift",
      name: "Swift",
      provider: "One Studio",
      description: isZh ? "极速精简，适合短通知与摘要" : "Fast and concise for brief updates",
      speed: 5,
      intelligence: 3,
      icon: <Zap className="size-4 text-primary" />,
    },
    {
      id: "Atlas",
      name: "Atlas",
      provider: "One Studio",
      description: isZh ? "结构清晰，适合清单与发布说明" : "Structured output for release checklists",
      speed: 3,
      intelligence: 5,
      icon: <Orbit className="size-4 text-primary" />,
    },
  ];

  const [threads, setThreads] = useState<Thread[]>(() =>
    (isZh ? ["团队共享链接", "离线笔记"] : ["Team links", "Offline notes"]).map((title, i) => {
      const m = models[i].id;
      return {
        id: `thread-${i}`,
        title,
        draft: "",
        turns: [{ id: `turn-${i}-0`, prompt: title, model: m, answer: writeDraft(title, m, isZh), status: "done" }],
      };
    }),
  );
  const [active, setActive] = useState(0);
  const [model, setModel] = useState("Muse");
  const [streamingTurnId, setStreamingTurnId] = useState<string | null>(null);
  const [streamPhase, setStreamPhase] = useState<"thinking" | "writing" | "done">("done");
  const reduced = useReducedMotion() ?? false;
  const log = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const nextId = useRef(0);
  const thread = threads[active];
  const streaming = streamingTurnId !== null;
  const placeholder = isZh
    ? ["输入新功能名称，生成发布文案…", "试试「版本回溯」或「划词翻译」…"]
    : ["Name a feature for a launch note…", "Try Version history or Batch export…"];
  const suggestions = isZh
    ? ["版本回溯", "划词翻译", "批量导出"]
    : ["Version history", "Translate selection", "Batch export"];

  useEffect(() => {
    if (!streamingTurnId || reduced) return;
    const writeTimer = window.setTimeout(() => setStreamPhase("writing"), 420);
    const doneTimer = window.setTimeout(() => {
      setThreads((all) =>
        all.map((item, i) =>
          i === active
            ? { ...item, turns: item.turns.map((t) => (t.id === streamingTurnId ? { ...t, status: "done" } : t)) }
            : item,
        ),
      );
      setStreamPhase("done");
      setStreamingTurnId(null);
      playSound("answerReady", { volume: 0.5 });
    }, 1850);
    return () => {
      window.clearTimeout(writeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [streamingTurnId, active, reduced]);

  useEffect(() => {
    const viewport = log.current;
    const content = viewport?.firstElementChild;
    if (!viewport || !content) return;
    pinned.current = true;
    const observer = new ResizeObserver(() => {
      if (pinned.current) viewport.scrollTop = viewport.scrollHeight;
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, [active, thread.turns.length]);

  function update(patch: Partial<Thread>) {
    setThreads((all) => all.map((item, index) => (index === active ? { ...item, ...patch } : item)));
  }

  function select(index: number) {
    if (index === active) return;
    playSound("softTap", { volume: 0.55 });
    setStreamingTurnId(null);
    setStreamPhase("done");
    setActive(index);
  }

  function stopStreaming() {
    if (!streamingTurnId) return;
    playSound("close", { volume: 0.6 });
    const targetId = streamingTurnId;
    setThreads((all) =>
      all.map((item, i) =>
        i === active
          ? { ...item, turns: item.turns.map((t) => (t.id === targetId ? { ...t, status: "stopped" } : t)) }
          : item,
      ),
    );
    setStreamingTurnId(null);
    setStreamPhase("done");
  }

  function send(rawPrompt: string, effort?: PromptEffort) {
    const prompt = rawPrompt.trim();
    if (!prompt || streaming) return;
    playSound("send", { volume: 0.7 });
    const answer = writeDraft(prompt, model, isZh, effort?.id);
    const id = `turn-${++nextId.current}`;
    const turn: Turn = {
      id,
      prompt,
      model,
      effort: effort?.label,
      answer,
      status: reduced ? "done" : "streaming",
    };
    update({
      title: thread.turns.length ? thread.title : prompt,
      turns: [...thread.turns, turn],
      draft: "",
      compacted: false,
    });
    if (!reduced) {
      setStreamPhase("thinking");
      setStreamingTurnId(id);
    }
  }

  function retryTurn(turn: Turn) {
    if (streaming) return;
    playSound("reset", { volume: 0.55 });
    const answer = writeDraft(turn.prompt, model, isZh);
    const id = `turn-${++nextId.current}`;
    update({
      turns: thread.turns.map((t) =>
        t.id === turn.id ? { ...t, id, model, answer, status: reduced ? "done" : "streaming" } : t,
      ),
    });
    if (!reduced) {
      setStreamPhase("thinking");
      setStreamingTurnId(id);
    }
  }

  const chatTokens = thread.compacted ? 8.4 : Number((14.2 + thread.turns.length * 11.6).toFixed(1));
  const contextSegments = [
    { id: "chat", label: isZh ? "对话" : "Chat", tokens: chatTokens },
    { id: "style", label: isZh ? "语料" : "Brand", tokens: 12.4 },
    { id: "system", label: isZh ? "系统" : "System", tokens: 4.8 },
  ];

  const enter = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { ...SPRING, delay },
        };

  return (
    <motion.div
      {...enter(0)}
      className="@container mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-border/70 bg-background text-sm text-foreground shadow-xs"
    >
      <div className="grid @[42rem]:grid-cols-[14rem_minmax(0,1fr)] @[56rem]:grid-cols-[15.5rem_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-col justify-between border-b border-border/60 bg-muted/25 @[42rem]:border-r @[42rem]:border-b-0">
          <div className="min-w-0 p-3">
            <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
              <span className="text-xs font-semibold tracking-tight text-foreground">
                {isZh ? "对话工作区" : "Threads"}
              </span>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                aria-label={isZh ? "新对话" : "New conversation"}
                onClick={() => {
                  const empty = threads.findIndex((t) => !t.turns.length);
                  if (empty >= 0) return select(empty);
                  playSound("pop", { volume: 0.6 });
                  setStreamingTurnId(null);
                  setStreamPhase("done");
                  setThreads([
                    { id: `thread-${++nextId.current}`, title: isZh ? "新对话" : "New chat", turns: [], draft: "" },
                    ...threads,
                  ]);
                  setActive(0);
                }}
              >
                <Plus className="size-3.5" />
              </Button>
            </div>
            <nav aria-label={isZh ? "对话历史" : "History"} className="flex max-h-56 gap-1 overflow-auto @[42rem]:flex-col">
              {threads.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active === i}
                  onClick={() => select(i)}
                  className="flex max-w-full shrink-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-muted-foreground hover:bg-muted/70 hover:text-foreground aria-pressed:bg-primary/10 aria-pressed:font-medium aria-pressed:text-primary motion-safe:transition-colors"
                >
                  <MessageSquare className="size-3.5 shrink-0 opacity-70" />
                  <span className="truncate">{item.title}</span>
                  <span className="ml-auto font-mono text-[10px] opacity-55 tabular-nums">{item.turns.length}</span>
                </button>
              ))}
            </nav>
          </div>
          <div className="hidden border-t border-border/60 p-3 @[42rem]:block">
            <ContextMeter
              segments={contextSegments}
              total={128}
              variant="bar"
              tone="mono"
              showViewToggle={false}
              canCompact={!thread.compacted && thread.turns.length > 0}
              onCompact={() => {
                playSound("softTap", { volume: 0.55 });
                update({ compacted: true });
              }}
              labels={
                isZh
                  ? { title: "上下文", of: "/", compact: "压缩", bar: "条形", field: "点阵" }
                  : { title: "Context", of: "/", compact: "Compact", bar: "Bar", field: "Field" }
              }
              className="rounded-none border-0 bg-transparent p-0 shadow-none"
            />
          </div>
        </aside>

        <div className="flex min-w-0 flex-col">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-2.5">
            <ModelPicker
              models={models}
              value={model}
              onChange={(next) => {
                playSound("softTap", { volume: 0.5 });
                setModel(next);
              }}
              searchable={false}
              labels={
                isZh
                  ? { trigger: (name) => name, list: "选择模型", speed: "速度", intelligence: "推理" }
                  : undefined
              }
            />
            <AiStatus
              state={streaming ? streamPhase : "done"}
              label={
                streaming
                  ? streamPhase === "thinking"
                    ? isZh ? "思考中" : "Thinking"
                    : isZh ? "撰写中" : "Writing"
                  : isZh ? "就绪" : "Ready"
              }
              timer={false}
            />
          </header>

          <div
            ref={log}
            onScroll={(event) => {
              const el = event.currentTarget;
              pinned.current = el.scrollHeight - el.clientHeight - el.scrollTop < 16;
            }}
            role="log"
            aria-label={isZh ? "消息" : "Messages"}
            className="h-64 overflow-y-auto overscroll-contain px-4 py-4 @[42rem]:h-[clamp(15rem,36svh,22rem)] @[42rem]:px-6"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={thread.id}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={reduced ? { duration: 0 } : { duration: 0.16 }}
                className="grid gap-6 [overflow-wrap:anywhere]"
              >
                {!thread.turns.length && (
                  <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
                    <p className="text-sm font-medium text-foreground">
                      {isZh ? "开始撰写发布说明" : "Draft a launch note"}
                    </p>
                    <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                      {isZh ? "输入一个功能名称，或直接点选下方快捷主题。" : "Enter a feature name or pick a quick topic below."}
                    </p>
                  </div>
                )}
                {thread.turns.map((turn) => (
                  <motion.div
                    key={turn.id}
                    initial={reduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={reduced ? { duration: 0 } : SPRING}
                    className="grid gap-3.5"
                  >
                    <div className="max-w-[85%] justify-self-end rounded-2xl bg-muted px-3.5 py-2 text-foreground">
                      {turn.prompt}
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="size-1.5 rounded-full bg-primary" />
                        <span className="font-medium text-foreground">{turn.model}</span>
                        {turn.effort && <span>· {turn.effort}</span>}
                      </div>
                      <StreamingResponse
                        text={turn.answer}
                        status={turn.status}
                        speed={12}
                        onRetry={() => retryTurn(turn)}
                        labels={
                          isZh
                            ? {
                                copy: "复制",
                                copied: "已复制",
                                copyCode: "复制代码",
                                retry: "重新生成",
                                goodResponse: "有帮助",
                                badResponse: "需改进",
                              }
                            : undefined
                        }
                        className="text-sm"
                      />
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="border-t border-border/60 bg-muted/15">
            <div className="flex flex-wrap gap-1.5 px-4 pt-2.5" role="group" aria-label={isZh ? "试用示例" : "Try a sample"}>
              {suggestions.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  disabled={streaming}
                  onClick={() => send(topic)}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full bg-muted/70 px-2.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-default disabled:opacity-45 motion-safe:transition-colors"
                >
                  <Plus aria-hidden className="size-3" />
                  {topic}
                </button>
              ))}
            </div>
            <PromptBox
              value={thread.draft}
              onValueChange={(value) => update({ draft: value })}
              onSubmit={(prompt, effort) => send(prompt, effort)}
              status={streaming ? "streaming" : "idle"}
              onStop={stopStreaming}
              placeholder={placeholder}
              hint={isZh ? "长按发送切换深度" : "Hold send for depth"}
              labels={isZh ? { send: "发送", stop: "停止" } : undefined}
              className="w-full min-w-0 rounded-none border-0 bg-transparent shadow-none dark:bg-transparent"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
