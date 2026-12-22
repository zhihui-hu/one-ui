"use client";

import { useEffect, useState } from "react";
import { Check, FilePenLine, Pencil, Redo2, Sparkles, Undo2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AiStatus } from "@/components/ui/ai-status";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Button } from "@/components/ui/button";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { SelectionActions } from "@/components/ui/selection-actions";
import { Textarea } from "@/components/ui/textarea";
import { playSound } from "@/lib/sounds";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

const phrases = [
  {
    en: "We are delighted to invite you to our open studio this Saturday.",
    zh: "我们非常高兴地邀请你来参加本周六的工作室开放日。",
    shortEn: "Join us at the studio this Saturday.",
    shortZh: "本周六，来工作室开放日吧。",
  },
  {
    en: "You will have the opportunity to try letterpress printing from 2 to 5 pm.",
    zh: "下午两点到五点，你将有机会亲自体验活版印刷。",
    shortEn: "Try letterpress printing from 2 to 5 pm.",
    shortZh: "下午两点到五点体验活版印刷。",
  },
  {
    en: "Please make sure to bring your own canvas bag.",
    zh: "请务必记得带上你自己的帆布袋。",
    shortEn: "Bring a canvas bag.",
    shortZh: "请自带帆布袋。",
  },
];

export default function WritingDesk({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [history, setHistory] = useState([phrases.map((line) => (isZh ? line.zh : line.en)).join("\n")]);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState<string | null>(null);
  const [rewriting, setRewriting] = useState(false);
  const text = history[index];
  const count = Array.from(draft ?? text).length;

  useEffect(() => {
    if (!rewriting) return;
    const timer = window.setTimeout(() => setRewriting(false), 750);
    return () => window.clearTimeout(timer);
  }, [rewriting]);

  function commit(next: string) {
    if (next !== text) {
      playSound("success", { volume: 0.5 });
      setHistory([...history.slice(0, index + 1), next]);
      setIndex(index + 1);
      setRewriting(true);
    }
    setDraft(null);
  }

  const actions = [
    {
      id: "shorten",
      label: isZh ? "精简" : "Shorten",
      transform: (value: string) =>
        phrases.reduce(
          (result, line) => result.replaceAll(line.en, line.shortEn).replaceAll(line.zh, line.shortZh),
          value,
        ),
    },
    {
      id: "translate",
      label: isZh ? "译为英文" : "Translate to Chinese",
      transform: (value: string) =>
        phrases.reduce(
          (result, line) =>
            isZh
              ? result.replaceAll(line.zh, line.en).replaceAll(line.shortZh, line.shortEn)
              : result.replaceAll(line.en, line.zh).replaceAll(line.shortEn, line.shortZh),
          value,
        ),
    },
    {
      id: "list",
      label: isZh ? "列出要点" : "Make a list",
      transform: (value: string) =>
        value
          .split("\n")
          .map((line) => (line.trim() ? "• " + line : line))
          .join("\n"),
    },
  ];

  const mode = draft !== null ? "edit" : "rewrite";

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="@container mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-border/70 bg-background text-sm text-foreground shadow-xs"
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-2.5">
        <FilePenLine className="size-4 text-primary" />
        <h3 className="font-semibold tracking-tight">{isZh ? "划词写作助手" : "Writing assistant"}</h3>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">v{index + 1}</span>
        <div className="ml-auto flex flex-wrap items-center gap-1">
          <AiStatus
            state={rewriting ? "writing" : "done"}
            label={rewriting ? (isZh ? "已改写" : "Updated") : (isZh ? "就绪" : "Ready")}
            timer={false}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={isZh ? "撤销" : "Undo"}
            disabled={index === 0 || draft !== null}
            onClick={() => {
              playSound("undo", { volume: 0.55 });
              setIndex(index - 1);
            }}
          >
            <Undo2 className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={isZh ? "重做" : "Redo"}
            disabled={index === history.length - 1 || draft !== null}
            onClick={() => {
              playSound("softTap", { volume: 0.55 });
              setIndex(index + 1);
            }}
          >
            <Redo2 className="size-3.5" />
          </Button>
          <GlassTabs<"rewrite" | "edit">
            aria-label={isZh ? "编辑模式" : "Editor mode"}
            size="sm"
            value={mode}
            onValueChange={(next) => {
              if (next === "edit") setDraft(text);
              else if (draft !== null) commit(draft);
            }}
            options={[
              { value: "rewrite", label: isZh ? "划词" : "Rewrite", icon: <Sparkles /> },
              { value: "edit", label: isZh ? "编辑" : "Edit", icon: <Pencil /> },
            ]}
            className="[&>button]:px-2"
          />
        </div>
      </header>

      <div className="p-4">
        <AnimatePresence mode="wait" initial={false}>
          {draft !== null ? (
            <motion.div
              key="edit"
              initial={reduced ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -4 }}
              transition={reduced ? { duration: 0 } : { duration: 0.16 }}
              className="space-y-2.5"
            >
              <Textarea
                className="min-h-40 border-0 bg-muted/30 leading-relaxed shadow-none focus-visible:ring-1"
                aria-label={isZh ? "邀请函草稿" : "Invitation draft"}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && !event.nativeEvent.isComposing) setDraft(null);
                }}
              />
              <div className="flex justify-end gap-2">
                <Button type="button" size="sm" variant="ghost" onClick={() => setDraft(null)}>
                  {isZh ? "取消" : "Cancel"}
                </Button>
                <Button type="button" size="sm" disabled={!draft.trim()} onClick={() => commit(draft)}>
                  <Check /> {isZh ? "保存" : "Save"}
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`select-${index}`}
              initial={reduced ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -4 }}
              transition={reduced ? { duration: 0 } : { duration: 0.16 }}
            >
              <SelectionActions
                lang={isZh ? "zh" : "en"}
                className="max-w-none rounded-none border-0 bg-transparent p-0 shadow-none dark:bg-transparent"
                text={text}
                onTextChange={commit}
                actions={actions}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-muted/15 px-4 py-2.5 text-xs text-muted-foreground">
        <p>{isZh ? "选中任意句子即可触发精简、翻译或要点化改写。" : "Highlight any sentence to shorten, translate or format as a list."}</p>
        <span className="shrink-0 font-mono tabular-nums" role="status">
          <AnimatedCounter value={count} suffix={isZh ? " 字符" : " chars"} />
        </span>
      </footer>
    </motion.div>
  );
}
