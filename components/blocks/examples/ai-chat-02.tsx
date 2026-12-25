"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  AudioLines,
  Code2,
  Compass,
  Feather,
  FolderKanban,
  Gauge,
  Library,
  ListFilter,
  MessageCircle,
  Mic,
  Orbit,
  PanelLeft,
  Plug,
  Plus,
  Search,
  Sparkles,
  Square,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AiStatus } from "@/components/ui/ai-status";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  ContextMeter,
  type ContextMeterSegment,
} from "@/components/ui/context-meter";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { ModelPicker, type PickerModel } from "@/components/ui/model-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  StreamingResponse,
  type StreamingResponseStatus,
} from "@/components/ui/streaming-response";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type Turn = {
  id: string;
  prompt: string;
  model: string;
  mode: "chat" | "cowork";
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

const SPRING = {
  type: "spring",
  stiffness: 340,
  damping: 32,
  mass: 0.9,
} as const;

function writeReply(
  topic: string,
  model: string,
  mode: "chat" | "cowork",
  zh: boolean,
) {
  if (mode === "cowork") {
    return zh
      ? `### ${topic} · 协作执行计划\n\n- **第一步**：梳理当前工作区上下文与相关文件依赖\n- **第二步**：生成最小改动方案并在预览环境验证\n- **第三步**：汇总变更说明，等待你的最终确认`
      : `### ${topic} · Cowork plan\n\n- **Step 1**: Inspect active workspace context and dependencies\n- **Step 2**: Draft the minimal change set and verify in preview\n- **Step 3**: Summarize changes and wait for sign-off`;
  }
  if (model === "One Fast") {
    return zh
      ? `**${topic}** 已整理完毕：核心路径已精简为一步触发，响应延迟保持在毫秒级。`
      : `**${topic}** is ready: streamlined into a single action with instant response.`;
  }
  if (model === "One Ultra") {
    return zh
      ? `### ${topic}\n\n- **核心结论**：保持主链路简洁，将低频配置折叠进二级浮层\n- **实现建议**：用统一的状态机管理流式输出与中断恢复\n\n需要我继续展开具体代码结构吗？`
      : `### ${topic}\n\n- **Key takeaway**: keep the primary flow quiet and tuck secondary controls into a popover\n- **Implementation**: drive streaming and cancellation from one state machine\n\nWant me to sketch the component structure next?`;
  }
  return zh
    ? `关于**「${topic}」**，建议先明确核心交互边界，再补齐状态过渡与异常兜底。如果你有具体的页面或数据结构，可以直接贴给我继续细化。`
    : `For **${topic}**, start by tightening the core interaction boundary, then layer in transitions and edge-case handling. Share any layout or data constraints and we can refine it together.`;
}

export default function ChatWorkspace({ isZh = false }: { isZh?: boolean }) {
  const models: PickerModel[] = [
    {
      id: "One Pro",
      name: "One Pro",
      provider: "One AI",
      description: isZh
        ? "日常对话、写作与代码的均衡主力模型"
        : "Balanced default for everyday writing and code",
      speed: 4,
      intelligence: 5,
      icon: <Feather className="size-4 text-primary" />,
    },
    {
      id: "One Ultra",
      name: "One Ultra",
      provider: "One AI",
      description: isZh
        ? "深度推理与复杂架构设计"
        : "Deep reasoning for complex architecture and planning",
      speed: 3,
      intelligence: 5,
      icon: <Orbit className="size-4 text-primary" />,
    },
    {
      id: "One Fast",
      name: "One Fast",
      provider: "One AI",
      description: isZh
        ? "轻量极速，适合快速问答与摘要"
        : "Fast and lightweight for quick answers",
      speed: 5,
      intelligence: 3,
      icon: <Zap className="size-4 text-primary" />,
    },
  ];

  const [threads, setThreads] = useState<Thread[]>(() => [
    {
      id: "thread-new",
      title: isZh ? "新对话" : "New chat",
      draft: "",
      turns: [],
    },
    {
      id: "thread-1",
      title: isZh ? "GPUI 渲染管线实现原理" : "How GPUI rendering works",
      draft: "",
      turns: [
        {
          id: "turn-1-0",
          prompt: isZh ? "GPUI 渲染管线实现原理" : "How GPUI rendering works",
          model: "One Pro",
          mode: "chat",
          answer: writeReply(
            isZh ? "GPUI 渲染管线实现原理" : "How GPUI rendering works",
            "One Pro",
            "chat",
            isZh,
          ),
          status: "done",
        },
      ],
    },
    {
      id: "thread-2",
      title: isZh ? "WebView 与原生混合架构对比" : "WebView vs native hybrid",
      draft: "",
      turns: [
        {
          id: "turn-2-0",
          prompt: isZh
            ? "WebView 与原生混合架构对比"
            : "WebView vs native hybrid",
          model: "One Ultra",
          mode: "chat",
          answer: writeReply(
            isZh ? "WebView 与原生混合架构对比" : "WebView vs native hybrid",
            "One Ultra",
            "chat",
            isZh,
          ),
          status: "done",
        },
      ],
    },
    {
      id: "thread-3",
      title: isZh ? "分布式数据库一致性保证" : "Database consistency models",
      draft: "",
      turns: [
        {
          id: "turn-3-0",
          prompt: isZh
            ? "分布式数据库一致性保证"
            : "Database consistency models",
          model: "One Pro",
          mode: "cowork",
          answer: writeReply(
            isZh ? "分布式数据库一致性保证" : "Database consistency models",
            "One Pro",
            "cowork",
            isZh,
          ),
          status: "done",
        },
      ],
    },
    {
      id: "thread-4",
      title: isZh ? "组件库设计 Token 规范" : "Design token taxonomy",
      draft: "",
      turns: [
        {
          id: "turn-4-0",
          prompt: isZh ? "组件库设计 Token 规范" : "Design token taxonomy",
          model: "One Fast",
          mode: "chat",
          answer: writeReply(
            isZh ? "组件库设计 Token 规范" : "Design token taxonomy",
            "One Fast",
            "chat",
            isZh,
          ),
          status: "done",
        },
      ],
    },
    {
      id: "thread-5",
      title: isZh ? "首屏加载与代码分包策略" : "Initial bundle & code splitting",
      draft: "",
      turns: [
        {
          id: "turn-5-0",
          prompt: isZh
            ? "首屏加载与代码分包策略"
            : "Initial bundle & code splitting",
          model: "One Pro",
          mode: "chat",
          answer: writeReply(
            isZh ? "首屏加载与代码分包策略" : "Initial bundle & code splitting",
            "One Pro",
            "chat",
            isZh,
          ),
          status: "done",
        },
      ],
    },
  ]);

  const [active, setActive] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mode, setMode] = useState<"chat" | "cowork">("chat");
  const [model, setModel] = useState("One Pro");
  const [streamingTurnId, setStreamingTurnId] = useState<string | null>(null);
  const [streamPhase, setStreamPhase] = useState<
    "thinking" | "writing" | "done"
  >("done");
  const reduced = useReducedMotion() ?? false;
  const logRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const nextId = useRef(10);

  const thread = threads[active];
  const streaming = streamingTurnId !== null;
  const isEmpty = thread.turns.length === 0;

  const suggestions = isZh
    ? ["梳理组件架构", "优化首屏性能", "撰写发布说明"]
    : ["Audit component API", "Optimize load time", "Draft release notes"];

  useEffect(() => {
    if (!streamingTurnId || reduced) return;
    const writeTimer = window.setTimeout(() => setStreamPhase("writing"), 420);
    const doneTimer = window.setTimeout(() => {
      setThreads((all) =>
        all.map((item, i) =>
          i === active
            ? {
                ...item,
                turns: item.turns.map((turn) =>
                  turn.id === streamingTurnId
                    ? { ...turn, status: "done" }
                    : turn,
                ),
              }
            : item,
        ),
      );
      setStreamingTurnId(null);
      setStreamPhase("done");
    }, 2200);
    return () => {
      window.clearTimeout(writeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [streamingTurnId, active, reduced]);

  useEffect(() => {
    const el = logRef.current;
    if (!el || !pinned.current) return;
    el.scrollTop = el.scrollHeight;
  }, [thread.turns.length, streamPhase, active]);

  function update(patch: Partial<Thread>) {
    setThreads((all) =>
      all.map((item, i) => (i === active ? { ...item, ...patch } : item)),
    );
  }

  function select(i: number) {
    if (i === active) return;
    playSound("softTap", { volume: 0.45 });
    setStreamingTurnId(null);
    setStreamPhase("done");
    pinned.current = true;
    setActive(i);
  }

  function startNewChat() {
    const empty = threads.findIndex((t) => !t.turns.length);
    if (empty >= 0) return select(empty);
    playSound("pop", { volume: 0.5 });
    setStreamingTurnId(null);
    setStreamPhase("done");
    setThreads([
      {
        id: `thread-${++nextId.current}`,
        title: isZh ? "新对话" : "New chat",
        turns: [],
        draft: "",
      },
      ...threads,
    ]);
    setActive(0);
  }

  function send(raw: string) {
    const prompt = raw.trim();
    if (!prompt || streaming) return;
    playSound("pop", { volume: 0.55 });
    pinned.current = true;
    const id = `turn-${++nextId.current}`;
    const answer = writeReply(prompt, model, mode, isZh);
    const turn: Turn = {
      id,
      prompt,
      model,
      mode,
      answer,
      status: reduced ? "done" : "streaming",
    };
    update({
      title: thread.turns.length ? thread.title : prompt.slice(0, 22),
      draft: "",
      turns: [...thread.turns, turn],
    });
    if (!reduced) {
      setStreamPhase("thinking");
      setStreamingTurnId(id);
    }
  }

  function stopStreaming() {
    if (!streamingTurnId) return;
    playSound("close", { volume: 0.5 });
    update({
      turns: thread.turns.map((turn) =>
        turn.id === streamingTurnId ? { ...turn, status: "stopped" } : turn,
      ),
    });
    setStreamingTurnId(null);
    setStreamPhase("done");
  }

  function retryTurn(turn: Turn) {
    if (streaming) return;
    playSound("reset", { volume: 0.55 });
    const answer = writeReply(turn.prompt, model, mode, isZh);
    const id = `turn-${++nextId.current}`;
    update({
      turns: thread.turns.map((t) =>
        t.id === turn.id
          ? {
              ...t,
              id,
              model,
              mode,
              answer,
              status: reduced ? "done" : "streaming",
            }
          : t,
      ),
    });
    if (!reduced) {
      setStreamPhase("thinking");
      setStreamingTurnId(id);
    }
  }

  const chatTokens = thread.compacted
    ? 24.2
    : Number((58.4 + thread.turns.length * 16.5).toFixed(1));
  const contextSegments: ContextMeterSegment[] = [
    { id: "chat", label: isZh ? "对话" : "Chat", tokens: chatTokens },
    { id: "files", label: isZh ? "文件" : "Files", tokens: 34.2 },
    { id: "tools", label: isZh ? "工具" : "Tools", tokens: 12.6 },
    { id: "system", label: isZh ? "系统" : "System", tokens: 4.8 },
    { id: "memory", label: isZh ? "记忆" : "Memory", tokens: 3.9 },
  ];
  const totalUsed = contextSegments.reduce((sum, s) => sum + s.tokens, 0);
  const usedPercent = Math.min(100, Math.round((totalUsed / 200) * 100));

  const navItems = [
    { icon: Search, label: isZh ? "搜索" : "Search" },
    { icon: FolderKanban, label: isZh ? "项目" : "Projects" },
    { icon: Library, label: isZh ? "资料库" : "Library" },
    { icon: Compass, label: isZh ? "探索" : "Explore", badge: "Beta" },
    { icon: Plug, label: isZh ? "插件" : "Plugins" },
  ];

  const composer = (
    <div className="w-full max-w-[540px] overflow-visible rounded-[18px] border border-black/[0.1] bg-background shadow-[0_2px_12px_-4px_rgba(0,0,0,0.06)] transition-shadow focus-within:border-black/[0.18] focus-within:shadow-[0_4px_20px_-6px_rgba(0,0,0,0.1)] dark:border-white/[0.11] dark:bg-[#232325] dark:focus-within:border-white/[0.2]">
      <textarea
        rows={isEmpty ? 2 : 1}
        value={thread.draft}
        onChange={(e) => update({ draft: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send(thread.draft);
          }
        }}
        placeholder={isZh ? "输入任何问题或任务…" : "Ask anything or start a task…"}
        aria-label={isZh ? "输入消息" : "Message"}
        className="w-full resize-none bg-transparent px-3.5 pt-3 pb-1.5 text-[13.5px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/70"
      />
      <div className="flex items-center justify-between gap-2 px-2.5 pb-2 pt-0.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => playSound("softTap", { volume: 0.4 })}
            aria-label={isZh ? "添加附件" : "Attach"}
            className="grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
          >
            <Plus className="size-3.5" />
          </button>
          <GlassTabs<"chat" | "cowork">
            aria-label={isZh ? "工作模式" : "Mode"}
            size="sm"
            value={mode}
            onValueChange={setMode}
            options={[
              { value: "chat", label: isZh ? "对话" : "Chat" },
              { value: "cowork", label: isZh ? "协作" : "Cowork" },
            ]}
            className="bg-foreground/[0.045] p-0.5 [&>button]:h-6 [&>button]:px-2.5 [&>button]:text-[11px] [&>button]:font-medium"
          />
        </div>

        <div className="flex items-center gap-1">
          <ModelPicker
            models={models}
            value={model}
            onChange={(next) => {
              playSound("softTap", { volume: 0.5 });
              setModel(next);
            }}
            searchable
            labels={
              isZh
                ? {
                    trigger: (name) => name,
                    search: "搜索模型…",
                    list: "选择模型",
                    empty: "未找到匹配模型",
                    speed: "速度",
                    intelligence: "推理",
                  }
                : undefined
            }
          />
          <button
            type="button"
            onClick={() => playSound("softTap", { volume: 0.4 })}
            aria-label={isZh ? "语音模式" : "Voice mode"}
            className="hidden size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground @[34rem]:grid"
          >
            <AudioLines className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => playSound("softTap", { volume: 0.4 })}
            aria-label={isZh ? "语音输入" : "Dictate"}
            className="hidden size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground @[34rem]:grid"
          >
            <Mic className="size-3.5" />
          </button>
          {streaming ? (
            <button
              type="button"
              onClick={stopStreaming}
              aria-label={isZh ? "停止生成" : "Stop"}
              className="grid size-7 cursor-pointer place-items-center rounded-lg bg-foreground text-background transition-transform hover:opacity-90 active:scale-95"
            >
              <Square className="size-2.5 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!thread.draft.trim()}
              onClick={() => send(thread.draft)}
              aria-label={isZh ? "发送" : "Send"}
              className="grid size-7 cursor-pointer place-items-center rounded-lg bg-foreground text-background transition-all hover:opacity-90 active:scale-95 disabled:cursor-default disabled:opacity-25"
            >
              <ArrowUp className="size-3.5 stroke-[2.2]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="@container relative mx-auto flex h-[520px] w-full max-w-[900px] overflow-visible rounded-[20px] border border-black/[0.08] bg-background text-sm text-foreground shadow-[0_14px_40px_-14px_rgba(0,0,0,0.1)] dark:border-white/[0.1] dark:bg-[#19191B] dark:shadow-[0_18px_48px_-14px_rgba(0,0,0,0.6)]">
      {/* Compact neutral sidebar */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.aside
            initial={reduced ? false : { width: 0, opacity: 0 }}
            animate={{ width: 208, opacity: 1 }}
            exit={reduced ? undefined : { width: 0, opacity: 0 }}
            transition={reduced ? { duration: 0 } : SPRING}
            className="hidden shrink-0 flex-col justify-between overflow-hidden rounded-l-[19px] border-r border-black/[0.06] bg-neutral-50/90 @[42rem]:flex dark:border-white/[0.07] dark:bg-[#141416]"
          >
            <div className="flex min-h-0 flex-1 flex-col px-2 pt-2.5">
              <div className="mb-2 flex items-center justify-between px-1">
                <button
                  type="button"
                  aria-label={isZh ? "收起侧边栏" : "Toggle sidebar"}
                  onClick={() => {
                    playSound("softTap", { volume: 0.4 });
                    setSidebarOpen(false);
                  }}
                  className="grid size-6 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                >
                  <PanelLeft className="size-3.5" />
                </button>

                <div className="inline-flex items-center rounded-lg border border-black/[0.06] bg-background p-0.5 dark:border-white/[0.08] dark:bg-white/[0.04]">
                  <span className="grid size-5 place-items-center rounded-md bg-foreground/[0.08] text-foreground">
                    <MessageCircle className="size-3" />
                  </span>
                  <span className="grid size-5 place-items-center text-muted-foreground">
                    <Code2 className="size-3" />
                  </span>
                </div>
              </div>

              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={startNewChat}
                  className={cn(
                    "flex h-7.5 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-[12.5px] transition-colors",
                    isEmpty
                      ? "bg-foreground/[0.07] font-medium text-foreground"
                      : "text-foreground/80 hover:bg-foreground/[0.04]",
                  )}
                >
                  <Plus className="size-3.5 stroke-[2]" />
                  <span>{isZh ? "新对话" : "New chat"}</span>
                </button>

                {navItems.map(({ icon: Icon, label, badge }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => playSound("softTap", { volume: 0.35 })}
                    className="flex h-7.5 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-[12.5px] text-foreground/75 transition-colors hover:bg-foreground/[0.04] hover:text-foreground"
                  >
                    <Icon className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{label}</span>
                    {badge && (
                      <Badge
                        variant="secondary"
                        className="ml-auto rounded-md bg-foreground/[0.06] px-1.5 py-0 text-[10px] font-normal text-muted-foreground"
                      >
                        {badge}
                      </Badge>
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-3.5 flex min-h-0 flex-1 flex-col">
                <div className="mb-1 flex items-center justify-between px-2 text-[11px] font-medium text-muted-foreground">
                  <span>{isZh ? "最近对话" : "Recents"}</span>
                  <ListFilter className="size-3 opacity-70" />
                </div>
                <nav
                  aria-label={isZh ? "对话历史" : "History"}
                  className="no-scrollbar flex-1 space-y-0.5 overflow-y-auto pb-2"
                >
                  {threads
                    .map((t, idx) => ({ t, idx }))
                    .filter(({ t }) => t.turns.length > 0)
                    .map(({ t, idx }) => (
                      <button
                        key={t.id}
                        type="button"
                        aria-pressed={active === idx}
                        onClick={() => select(idx)}
                        className={cn(
                          "flex h-7 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-left text-[12px] transition-colors",
                          active === idx
                            ? "bg-foreground/[0.07] font-medium text-foreground"
                            : "text-foreground/70 hover:bg-foreground/[0.04] hover:text-foreground",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 shrink-0 rounded-full border border-current opacity-40"
                        />
                        <span className="truncate">{t.title}</span>
                      </button>
                    ))}
                </nav>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-black/[0.06] px-2.5 py-2 dark:border-white/[0.07]">
              <div className="flex min-w-0 items-center gap-2">
                <Avatar className="size-6">
                  <AvatarFallback className="bg-primary text-[10.5px] font-semibold text-primary-foreground">
                    U
                  </AvatarFallback>
                </Avatar>
                <span className="truncate text-xs font-medium text-foreground">
                  {isZh ? "工作区" : "Workspace"}
                </span>
              </div>
              <span className="text-[10.5px] text-muted-foreground tabular-nums">
                200k
              </span>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-11 shrink-0 items-center justify-between px-3.5">
          <div className="flex min-w-0 items-center gap-1.5">
            {!sidebarOpen && (
              <button
                type="button"
                aria-label={isZh ? "展开侧边栏" : "Open sidebar"}
                onClick={() => {
                  playSound("softTap", { volume: 0.4 });
                  setSidebarOpen(true);
                }}
                className="hidden size-7 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground @[42rem]:grid"
              >
                <PanelLeft className="size-4" />
              </button>
            )}
            {!isEmpty && (
              <span className="truncate text-[13px] font-medium text-foreground/85">
                {thread.title}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {streaming && (
              <AiStatus
                state={streamPhase}
                label={
                  streamPhase === "thinking"
                    ? isZh
                      ? "思考中"
                      : "Thinking"
                    : isZh
                      ? "撰写中"
                      : "Writing"
                }
                timer={false}
              />
            )}

            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  onClick={() => playSound("softTap", { volume: 0.45 })}
                  aria-label={isZh ? "查看上下文窗口" : "Inspect context window"}
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.08] bg-foreground/[0.025] px-2.5 text-[11px] font-medium tabular-nums text-foreground/75 transition-colors hover:bg-foreground/[0.05] hover:text-foreground dark:border-white/[0.1]"
                >
                  <Gauge className="size-3 text-primary" />
                  <span>{usedPercent}%</span>
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                className="w-[340px] max-w-[90vw] border-0 bg-transparent p-0 shadow-none"
              >
                <ContextMeter
                  segments={contextSegments}
                  total={200}
                  sound
                  canCompact={!thread.compacted}
                  onCompact={() => {
                    playSound("softTap", { volume: 0.55 });
                    update({ compacted: true });
                  }}
                  labels={
                    isZh
                      ? {
                          title: "上下文窗口",
                          of: "/",
                          compact: "压缩",
                          bar: "条形",
                          field: "点阵",
                        }
                      : {
                          title: "Context window",
                          of: "/",
                          compact: "Compact",
                          bar: "Bar",
                          field: "Field",
                        }
                  }
                />
              </PopoverContent>
            </Popover>
          </div>
        </header>

        {isEmpty ? (
          <div className="flex flex-1 flex-col items-center justify-center px-5 pb-8">
            <motion.h2
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduced ? { duration: 0 } : SPRING}
              className="mb-4 text-center text-[22px] font-semibold tracking-tight text-foreground @[42rem]:text-[25px]"
            >
              {isZh ? "有什么可以帮你？" : "What can I help you build?"}
            </motion.h2>
            {composer}
            <div
              className="mt-3 flex flex-wrap items-center justify-center gap-1.5"
              role="group"
              aria-label={isZh ? "快捷提示" : "Quick prompts"}
            >
              {suggestions.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => send(topic)}
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.07] bg-foreground/[0.02] px-3 text-[11.5px] text-muted-foreground transition-colors hover:border-black/[0.14] hover:text-foreground dark:border-white/[0.08]"
                >
                  <Sparkles className="size-3 text-primary" />
                  {topic}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div
              ref={logRef}
              onScroll={(event) => {
                const el = event.currentTarget;
                pinned.current =
                  el.scrollHeight - el.clientHeight - el.scrollTop < 16;
              }}
              role="log"
              aria-label={isZh ? "消息" : "Messages"}
              className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-5 py-2.5 @[42rem]:px-7"
            >
              <div className="mx-auto flex w-full max-w-[540px] flex-col gap-5 pb-4 [overflow-wrap:anywhere]">
                {thread.turns.map((turn) => (
                  <motion.div
                    key={turn.id}
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={reduced ? { duration: 0 } : SPRING}
                    className="flex flex-col gap-3.5"
                  >
                    <div className="max-w-[82%] self-end rounded-2xl bg-foreground/[0.055] px-3.5 py-2 text-[13.5px] leading-relaxed text-foreground">
                      {turn.prompt}
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="size-1.5 rounded-full bg-primary" />
                        <span className="font-medium text-foreground">
                          {turn.model}
                        </span>
                        {turn.mode === "cowork" && (
                          <Badge
                            variant="secondary"
                            className="rounded-full px-2 py-0 text-[10px] font-medium"
                          >
                            {isZh ? "协作" : "Cowork"}
                          </Badge>
                        )}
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
                        className="text-[13.5px] leading-[1.65]"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 justify-center px-5 pb-3.5 pt-1 @[42rem]:px-7">
              {composer}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
