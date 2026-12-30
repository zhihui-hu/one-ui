"use client";

import { useState } from "react";
import { Check, ChevronDown, Send, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Card } from "@/components/ui/card";
import { VoiceNote } from "@/components/ui/voice-note";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const INITIAL_REACTIONS = [
  { id: "thumbs", emoji: "👍", count: 2 },
  { id: "fire", emoji: "🔥", count: 1 },
  { id: "target", emoji: "🎯", count: 1 },
] as const;

export default function VoiceNotePage({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [transcriptOpen, setTranscriptOpen] = useState(true);
  const [reacted, setReacted] = useState<Record<string, boolean>>({ thumbs: true });
  const [reply, setReply] = useState("");
  const [sentReplies, setSentReplies] = useState<string[]>([]);

  const handleToggleReaction = (id: string) => {
    const next = !reacted[id];
    setReacted((prev) => ({ ...prev, [id]: next }));
    playSound(next ? "pop" : "softTap", { volume: 0.45 });
  };

  const handleSendReply = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = reply.trim();
    if (!trimmed) return;
    playSound("send", { volume: 0.5 });
    setSentReplies((prev) => [...prev, trimmed]);
    setReply("");
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <Card
        cornerRadius={28}
        className="mx-auto w-full max-w-[440px]"
        style={{ padding: "1.25rem", gap: "0.875rem" }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 text-xs font-semibold text-white shadow-sm">
                LC
              </div>
              <span
                aria-label={isZh ? "在线" : "Online"}
                className="absolute right-0 bottom-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-background"
              />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold text-foreground">
                  {isZh ? "林晨" : "Lin Chen"}
                </span>
                <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {isZh ? "设计负责人" : "Design Lead"}
                </span>
              </div>
              <div className="text-[11px] text-muted-foreground">
                {isZh ? "今天 10:42 · 语音留言" : "Today 10:42 AM · Voice note"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="rounded-full border border-border/70 bg-muted/55 px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground tabular-nums">
              {speed}×
            </span>
            <span className="inline-flex items-center gap-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">
              <Check className="size-3" />
              {playing ? (isZh ? "播放中" : "Playing") : isZh ? "已读" : "Read"}
            </span>
          </div>
        </div>

        <VoiceNote
          className="w-full"
          duration={48}
          playing={playing}
          onPlayingChange={setPlaying}
          speeds={[1, 1.5, 2]}
          onSpeedChange={setSpeed}
          labels={
            isZh
              ? {
                  play: "播放语音消息",
                  pause: "暂停语音消息",
                  seek: "跳转进度",
                  position: (elapsed, total) => `${elapsed} / ${total}`,
                  speed: (s) => `播放速度 ${s} 倍，按下切换`,
                }
              : undefined
          }
        />

        <div className="rounded-2xl border border-border/70 bg-muted/40">
          <button
            type="button"
            onClick={() => {
              playSound("softTap", { volume: 0.45 });
              setTranscriptOpen((open) => !open);
            }}
            aria-expanded={transcriptOpen}
            className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-foreground"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-sky-500" />
              {isZh ? "AI 摘要与转写" : "AI Summary & Transcript"}
            </span>
            <ChevronDown
              className={cn(
                "size-3.5 text-muted-foreground transition-transform duration-200",
                transcriptOpen && "rotate-180",
              )}
            />
          </button>

          <AnimatePresence initial={false}>
            {transcriptOpen && (
              <motion.div
                initial={reduced ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduced ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="space-y-2 border-t border-border/60 px-3.5 py-2.5 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-background px-2 py-0.5 text-[10px] font-medium text-foreground/80">
                      {isZh ? "要点: 玻璃卡片圆角统一 28px" : "Key: Standardize 28px card radius"}
                    </span>
                    <span className="rounded-full bg-background px-2 py-0.5 text-[10px] font-medium text-foreground/80">
                      {isZh ? "截止: 周五下午" : "Due: Friday PM"}
                    </span>
                  </div>
                  <p className="leading-relaxed text-muted-foreground">
                    {isZh
                      ? "“刚过了一遍新的媒体模块，动效节奏很顺。上线前把卡片圆角统一成 28px，再补上暗色模式的边框对比度就齐活了。”"
                      : "\"Reviewed the new media blocks and the motion pacing feels great. Let's lock the card radius to 28px and boost dark-mode hairline contrast before Friday.\""}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {sentReplies.length > 0 && (
          <div className="flex flex-col items-end gap-1">
            {sentReplies.map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="rounded-2xl rounded-br-sm bg-foreground px-3 py-1.5 text-xs text-background"
              >
                {item}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
          <div className="flex items-center gap-1">
            {INITIAL_REACTIONS.map((item) => {
              const active = Boolean(reacted[item.id]);
              const count = item.count + (active ? 1 : 0);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleToggleReaction(item.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-1 text-xs transition-colors",
                    active
                      ? "border-sky-500/40 bg-sky-500/12 text-foreground"
                      : "border-border/70 bg-background/70 text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>{item.emoji}</span>
                  <span className="font-mono text-[11px] tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSendReply} className="flex min-w-[160px] flex-1 items-center gap-1.5">
            <input
              type="text"
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              placeholder={isZh ? "快速回复..." : "Quick reply..."}
              aria-label={isZh ? "回复语音消息" : "Reply to voice note"}
              className="h-7 min-w-0 flex-1 rounded-full border border-border bg-background/80 px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button
              type="submit"
              disabled={!reply.trim()}
              aria-label={isZh ? "发送回复" : "Send reply"}
              className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full bg-foreground text-background transition-opacity disabled:cursor-default disabled:opacity-40"
            >
              <Send className="size-3" />
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}
