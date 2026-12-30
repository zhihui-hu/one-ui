"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Globe, Paperclip, Workflow, X } from "lucide-react";
import { AiStatus, type AiStatusStateConfig } from "@/components/ui/ai-status";
import { AutomationSentence } from "@/components/ui/automation-sentence";
import { useVoiceRecorder } from "@/lib/use-voice-recorder";
import { AudioLevel } from "@/components/ui/audio-level";
import { playSound } from "@/lib/sounds";
import {
  PromptBox,
  type PromptBoxStatus,
  type PromptEffort,
} from "@/components/ui/prompt-box";

const COPY = {
  en: {
    heading: "What should we think about?",
    placeholders: [
      "Ask anything",
      "Plan a weekend in Kyoto",
      "Explain springs like I'm five",
      "Draft a launch tweet"
    ],
    hint: "Hold to think harder",
    efforts: {
      quick: "Quick",
      think: "Think",
      deep: "Think deeply"
    },
    labels: {
      send: "Send, hold to think harder",
      stop: "Stop"
    },
    attach: "Attach a file",
    search: "Search the web",
    automation: "Automation",
    status: {
      thinking: "Thinking",
      thinkingDeeply: "Thinking deeply",
      writing: "Writing",
      done: "Done",
      stopped: "Stopped"
    },
    answers: {
      quick: [
        "Quick answer, straight off the top. Hold send a little longer next time and I'll think it through first.",
        "Here's the short version. For anything tricky, hold the button until it turns amber."
      ],
      think: [
        "I gave this a moment of thought before answering. Holding send told me it was worth more than a quick reply, so I weighed a couple of options first.",
        "Thought about it for a bit. Keep holding past amber to orange and I'll go even deeper next time."
      ],
      deep: [
        "You held all the way to orange, so I took my time. I broke the question into parts, checked each one, and only then wrote this. Long holds are for the questions that deserve them.",
        "Deep mode. I worked through this step by step before replying, which is slower but more careful. Tap for speed, hold for depth."
      ]
    }
  },
  zh: {
    heading: "想一起思考点什么？",
    placeholders: [
      "随便问点什么",
      "规划一个京都周末",
      "像给五岁小孩讲那样解释弹簧动画",
      "写一条发布推文"
    ],
    hint: "按住以深入思考",
    efforts: {
      quick: "快速",
      think: "思考",
      deep: "深度思考"
    },
    labels: {
      send: "发送，按住以深入思考",
      stop: "停止"
    },
    attach: "添加附件",
    search: "联网搜索",
    automation: "自动化指令",
    status: {
      thinking: "思考中",
      thinkingDeeply: "深度思考中",
      writing: "写作中",
      done: "完成",
      stopped: "已停止"
    },
    answers: {
      quick: [
        "快速回答，脱口而出。下次多按住发送键一会儿，我会先想清楚再回答。",
        "这是简短版本。遇到棘手的问题，按住按钮直到它变成琥珀色。"
      ],
      think: [
        "回答之前我稍微想了一下。你按住发送键，说明这个问题值得比快速回复更多的思考，所以我先权衡了几个方案。",
        "想了一会儿。下次按住越过琥珀色到橙色，我会想得更深入。"
      ],
      deep: [
        "你一直按到了橙色，所以我花了些时间。我把问题拆成几部分，逐一核对，然后才写下这段回答。长按留给值得深思的问题。",
        "深度模式。回复前我一步步推敲了这个问题，速度慢一些，但更严谨。轻点求快，长按求深。"
      ]
    }
  }
};

const THINK_MS: Record<string, number> = {
  quick: 500,
  think: 1800,
  deep: 3400,
};

// the message lands as the words rise out of the box
const LAND_MS = 420;
// on the first send the box glides to the bottom before the message lands
const FIRST_LAND_MS = 560;
const WORD_MS = 45;
// cjk text has no spaces, so each character streams as its own word
const WORDS =
  /[^\s\u3000-\u9fff\uff00-\uffef]+\s*|[\u3000-\u9fff\uff00-\uffef]\s*/g;

const EFFORT_COLORS: Record<string, string | undefined> = {
  quick: undefined,
  think: "#F5A524",
  deep: "#F2552C",
};

type Phase = "thinking" | "writing" | "done" | "stopped";

type Message = {
  id: number;
  prompt: string;
  attachments: string[];
  effort: PromptEffort;
  answer: string;
  phase: Phase;
};

// eased stops, so the top fades out gradually instead of cutting off at a hard line
const FADE =
  "linear-gradient(to bottom, transparent 0, rgba(0,0,0,0.04) 20px, rgba(0,0,0,0.15) 48px, rgba(0,0,0,0.35) 80px, rgba(0,0,0,0.6) 112px, rgba(0,0,0,0.85) 144px, black 176px, black calc(100% - 28px), transparent 100%)";

const SPRING = { type: "spring", duration: 0.5, bounce: 0.15 } as const;

function ActionButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="flex size-8 aria-pressed:bg-accent aria-pressed:text-accent-foreground cursor-pointer items-center justify-center rounded-full text-[#868593] transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
    >
      {children}
    </button>
  );
}

function statusFor(
  { phase, effort }: Message,
  labels: { thinkingDeeply: string; stopped: string },
) {
  if (phase === "thinking") {
    return {
      state: "thinking",
      label: effort.id === "deep" ? labels.thinkingDeeply : undefined,
    };
  }
  if (phase === "writing") return { state: "writing", label: undefined };
  if (phase === "stopped") return { state: "error", label: labels.stopped };
  return { state: "done", label: undefined };
}

export default function PromptBoxDemo({ isZh = false }: { isZh?: boolean }) {
  const t = isZh ? COPY.zh : COPY.en;
  const voice = useVoiceRecorder(isZh);
  const [files, setFiles] = useState<string[]>([]);
  const [search, setSearch] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();
  const efforts: PromptEffort[] = Object.entries(t.efforts).map(
    ([id, label]) => ({ id, label, color: EFFORT_COLORS[id] }),
  );
  const states: Record<string, AiStatusStateConfig> = {
    thinking: { label: t.status.thinking },
    writing: { label: t.status.writing },
    done: {
      label: (elapsed) =>
        elapsed ? isZh ? `用时 ${elapsed}` : `Worked for ${elapsed}` : t.status.done,
    },
  };
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<PromptBoxStatus>("idle");
  const [started, setStarted] = useState(false);
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const automation = useRef<HTMLDialogElement>(null);
  const timers = useRef<number[]>([]);
  const count = useRef(0);
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  useEffect(() => {
    const thread = threadRef.current;
    thread?.scrollTo({ top: thread.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [messages, reduced]);

  const update = (id: number, patch: Partial<Message>) =>
    setMessages((list) =>
      list.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    );

  const handleSubmit = (prompt: string, effort: PromptEffort) => {
    timers.current.forEach(window.clearTimeout);
    count.current += 1;
    const id = count.current;
    const pool =
      t.answers[effort.id as keyof typeof t.answers] ?? t.answers.quick;
    const words = pool[id % pool.length].match(WORDS) ?? [];
    const landAt = reduced ? 0 : started ? LAND_MS : FIRST_LAND_MS;
    const writeAt = landAt + (THINK_MS[effort.id] ?? 1000);

    const attachments = [...files];
    if (voice.clip) attachments.push(isZh ? "语音备忘" : "Voice memo");
    if (search) attachments.push(isZh ? "网页搜索模拟" : "Simulated web search");
    playSound("send", { volume: 0.55 });
    setFiles([]);
    voice.discard();
    setStarted(true);
    setStatus("streaming");
    timers.current = [
      window.setTimeout(
        () =>
          setMessages((list) => [
            ...list,
            { id, prompt, attachments, effort, answer: "", phase: "thinking" },
          ]),
        landAt,
      ),
      ...(reduced ? [] : words).map((_, i) =>
        window.setTimeout(
          () =>
            update(id, {
              phase: "writing",
              answer: words
                .slice(0, i + 1)
                .join("")
                .trimEnd(),
            }),
          writeAt + i * WORD_MS,
        ),
      ),
      window.setTimeout(
        () => {
          update(id, { phase: "done", answer: words.join("").trimEnd() });
          playSound("answerReady", { volume: 0.45 });
          setStatus("idle");
        },
        writeAt + (reduced ? 0 : words.length * WORD_MS) + 200,
      ),
    ];
  };

  const handleStop = () => {
    timers.current.forEach(window.clearTimeout);
    setMessages((list) =>
      list.map((m) =>
        m.phase === "thinking" || m.phase === "writing"
          ? { ...m, phase: "stopped" }
          : m,
      ),
    );
    setStatus("idle");
  };

  function insertPrompt(prompt: string) {
    setDraft((text) => text + (text && !text.endsWith("\n") ? "\n" : "") + prompt);
    automation.current?.close();
    input.current?.focus();
  }

  const empty = !started;

  return (
    <div className="relative flex h-full flex-col items-center px-6 pt-6 pb-8">
      <div className="flex min-h-0 w-[560px] max-w-full flex-1 flex-col">
        {empty ? (
          <div className="flex flex-1 flex-col items-center justify-end pb-6">
            <h2 className="font-runde text-2xl font-semibold tracking-tight">
              {t.heading}
            </h2>
          </div>
        ) : (
          <div
            ref={threadRef}
            className="-mx-2 min-h-0 flex-1 overflow-y-auto px-2 pb-8 [scrollbar-width:none]"
            style={{ maskImage: FADE, WebkitMaskImage: FADE }}
          >
            <div className="flex min-h-full flex-col justify-end gap-8 pt-40">
              {messages.map((message) => {
                const { state, label } = statusFor(message, t.status);
                return (
                  <motion.div
                    key={message.id}
                    initial={reduced ? false : { opacity: 0, y: 12, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={reduced ? { duration: 0 } : SPRING}
                    className="flex flex-col gap-3"
                  >
                    <div className="flex flex-col items-end gap-1.5">
                      <p className="max-w-[80%] rounded-[calc(20px*var(--corner-scale))] bg-black/[0.05] px-4 py-2.5 font-runde text-[15px] leading-6 whitespace-pre-wrap break-words dark:bg-white/[0.08]">
                        {message.prompt}
                      </p>
                      {!!message.attachments.length && (
                        <span className="max-w-[80%] truncate text-xs text-muted-foreground">{message.attachments.join(" · ")}</span>
                      )}
                      <span className="flex items-center gap-1.5 pr-2 font-runde text-xs font-medium text-[#868593]">
                        <span
                          className="size-1.5 rounded-full bg-current"
                          style={{ color: message.effort.color }}
                        />
                        {message.effort.label}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <AiStatus state={state} label={label} states={states} />
                      <AnimatePresence initial={false}>
                        {message.answer && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            transition={reduced ? { duration: 0 } : SPRING}
                            className="font-runde text-[15px] leading-6 text-foreground/90"
                          >
                            {message.answer}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        <motion.div layout={reduced ? false : "position"} transition={reduced ? { duration: 0 } : SPRING} className="@container/composer">
          <PromptBox
            className="w-full"
            inputRef={input}
            value={draft}
            onValueChange={setDraft}
            placeholder={t.placeholders}
            hint={<span className="hidden @md/composer:inline">{t.hint}</span>}
            efforts={efforts}
            labels={{ ...t.labels, voice: isZh ? "开始本地录音" : "Record a local voice memo" }}
            disabled={voice.active || voice.busy}
            onVoice={voice.stage === "idle" ? voice.start : undefined}
            attachments={(!!files.length || voice.stage !== "idle" || search) && (
              <>
                {files.map(name => (
                  <button type="button" key={name} aria-label={(isZh ? "移除 " : "Remove ") + name}
                    className="inline-flex max-w-full items-center gap-2 rounded-xl bg-muted px-3 py-2 text-xs"
                    onClick={() => setFiles(current => current.filter(item => item !== name))}>
                    <Paperclip className="size-3 shrink-0" /><span className="truncate">{name}</span><X className="size-3 shrink-0" />
                  </button>
                ))}
                {voice.stage !== "idle" && (
                  <div className="flex w-full flex-wrap items-center gap-2 text-xs">
                    {voice.active && <AudioLevel level={voice.level} className="text-rose-500" />}
                    <span role="status" className="min-w-0 flex-1">{voice.error || voice.label}</span>
                    {voice.clip && <audio controls src={voice.clip.url} className="h-8 w-48 max-w-full" />}
                    {voice.active && <button type="button" onClick={voice.stop} className="rounded-full bg-muted px-3 py-2">{isZh ? "结束" : "Finish"}</button>}
                    <button type="button" onClick={voice.discard} aria-label={isZh ? "移除录音" : "Discard voice memo"} className="p-2"><X className="size-4" /></button>
                  </div>
                )}
                <span className="w-full text-xs text-muted-foreground">{isZh ? "本地演示，不会上传附件或联网检索。" : "Local demo. Files stay here and no web request is sent."}</span>
              </>
            )}
            status={status}
            onSubmit={handleSubmit}
            onStop={handleStop}
            actions={
              <>
                <input
                  type="file"
                  multiple
                  hidden
                  ref={fileInput}
                  onChange={event => {
                    const names = Array.from(event.target.files ?? [], file => file.name);
                    setFiles(current => [...new Set([...current, ...names])]);
                    event.target.value = "";
                  }}
                />
                <ActionButton label={t.attach} onClick={() => fileInput.current?.click()}>
                  <Paperclip className="size-[18px]" />
                </ActionButton>
                <ActionButton label={t.search} pressed={search} onClick={() => setSearch(!search)}>
                  <Globe className="size-[18px]" />
                </ActionButton>
                <button
                  type="button"
                  aria-label={t.automation}
                  title={t.automation}
                  aria-haspopup="dialog"
                  onClick={() => {
                    automation.current?.showModal();
                    automation.current?.querySelector<HTMLInputElement>('input[role="combobox"]')?.focus();
                  }}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-muted px-2 text-xs font-medium text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring motion-safe:transition-colors @sm/composer:px-3"
                >
                  <Workflow aria-hidden className="size-4" />
                  <span className="hidden @min-[15rem]/composer:inline [[data-charging=true]_&]:hidden">{t.automation}</span>
                </button>
              </>
            }
          />
        </motion.div>

        <dialog
          ref={automation}
          aria-label={t.automation}
          className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100vw-2rem)] max-w-[460px] overflow-auto rounded-2xl bg-transparent p-0 text-foreground shadow-xl backdrop:bg-black/35 backdrop:backdrop-blur-xs"
          onKeyDown={(event) => {
            if (event.key === "Escape") event.stopPropagation();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <AutomationSentence
            lang={isZh ? "zh" : "en"}
            onApply={insertPrompt}
            onCancel={() => automation.current?.close()}
          />
        </dialog>

        {empty && <div className="flex-1" />}
      </div>
    </div>
  );
}
