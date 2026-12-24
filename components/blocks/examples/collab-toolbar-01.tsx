"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Eye,
  Headphones,
  MessageSquarePlus,
  Send,
  Share2,
  Smile,
  X,
} from "lucide-react";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Collaborator = {
  id: string;
  name: string;
  initials: string;
  color: string;
  ring: string;
  x: number;
  y: number;
};

type CommentPin = {
  id: string;
  x: number;
  y: number;
  author: string;
  color: string;
  replies: { author: string; text: string }[];
};

type FloatingReaction = {
  id: number;
  emoji: string;
  x: number;
};

const COLLABORATORS: Collaborator[] = [
  {
    id: "mira",
    name: "Mira",
    initials: "MI",
    color: "#2563eb",
    ring: "ring-blue-500",
    x: 24,
    y: 34,
  },
  {
    id: "ken",
    name: "Ken",
    initials: "KE",
    color: "#db2777",
    ring: "ring-pink-500",
    x: 68,
    y: 52,
  },
  {
    id: "sara",
    name: "Sara",
    initials: "SA",
    color: "#059669",
    ring: "ring-emerald-500",
    x: 46,
    y: 70,
  },
];

const REACTION_EMOJIS = ["🔥", "✨", "👏", "❤️"] as const;

export default function CollabToolbarBlock({
  isZh = false,
}: {
  isZh?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const [followingId, setFollowingId] = React.useState<string | null>(null);
  const [commentMode, setCommentMode] = React.useState(false);
  const [reactOpen, setReactOpen] = React.useState(false);
  const [huddleActive, setHuddleActive] = React.useState(false);
  const [shared, setShared] = React.useState(false);
  const [tick, setTick] = React.useState(0);
  const [reactions, setReactions] = React.useState<FloatingReaction[]>([]);
  const reactionSeqRef = React.useRef(0);

  const [pins, setPins] = React.useState<CommentPin[]>([
    {
      id: "pin-1",
      x: 30,
      y: 42,
      author: "Mira",
      color: "#2563eb",
      replies: [
        {
          author: "Mira",
          text: isZh
            ? "这里的首屏间距可以再收紧 8px。"
            : "Tighten the hero spacing by 8px here.",
        },
      ],
    },
    {
      id: "pin-2",
      x: 72,
      y: 34,
      author: "Ken",
      color: "#db2777",
      replies: [
        {
          author: "Ken",
          text: isZh
            ? "暗色模式下的对比度已达标。"
            : "Dark mode contrast passes AA now.",
        },
      ],
    },
  ]);

  const [activePinId, setActivePinId] = React.useState<string | null>("pin-1");
  const [replyDraft, setReplyDraft] = React.useState("");

  React.useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setTick((prev) => prev + 1);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const activePin = pins.find((pin) => pin.id === activePinId) ?? null;

  const getCursorPosition = (user: Collaborator, index: number) => {
    if (reducedMotion) return { x: user.x, y: user.y };
    const phase = tick * 0.9 + index * 2.1;
    return {
      x: Math.max(12, Math.min(86, user.x + Math.sin(phase) * 9)),
      y: Math.max(16, Math.min(78, user.y + Math.cos(phase * 0.8) * 8)),
    };
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!commentMode) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.round(((event.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((event.clientY - rect.top) / rect.height) * 100);
    const newPin: CommentPin = {
      id: `pin-${Date.now()}`,
      x: Math.max(10, Math.min(90, x)),
      y: Math.max(14, Math.min(82, y)),
      author: isZh ? "你" : "You",
      color: "#0f172a",
      replies: [
        {
          author: isZh ? "你" : "You",
          text: isZh ? "新评论标注" : "New comment pin",
        },
      ],
    };
    setPins((prev) => [...prev, newPin]);
    setActivePinId(newPin.id);
    setCommentMode(false);
  };

  const handleReplySubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const text = replyDraft.trim();
    if (!text || !activePin) return;
    setPins((prev) =>
      prev.map((pin) =>
        pin.id === activePin.id
          ? {
              ...pin,
              replies: [
                ...pin.replies,
                { author: isZh ? "你" : "You", text },
              ],
            }
          : pin,
      ),
    );
    setReplyDraft("");
  };

  const triggerReaction = (emoji: string) => {
    reactionSeqRef.current += 1;
    const id = reactionSeqRef.current;
    const x = 25 + ((id * 17) % 50);
    setReactions((prev) => [...prev, { id, emoji, x }]);
    window.setTimeout(() => {
      setReactions((prev) => prev.filter((item) => item.id !== id));
    }, 1100);
  };

  const handleShare = () => {
    setShared(true);
    window.setTimeout(() => setShared(false), 1800);
  };

  const followedUser = COLLABORATORS.find((u) => u.id === followingId);

  return (
    <div className="@container flex flex-col gap-3 rounded-3xl border border-black/[0.08] bg-[#f7f7fa] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-10px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:bg-[#141417] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_14px_34px_-10px_rgba(0,0,0,0.6)] @md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="size-2.5 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.18)]" />
          <div>
            <p className="text-sm font-semibold leading-tight">
              {isZh ? "Q3 设计系统规范" : "Q3 Design System Spec"}
            </p>
            <p className="text-xs text-muted-foreground">
              {followedUser
                ? isZh
                  ? `正在跟随 ${followedUser.name} 的视角`
                  : `Following ${followedUser.name}`
                : isZh
                  ? "3 人正在协同编辑"
                  : "3 people editing live"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <AvatarGroup>
            {COLLABORATORS.map((user) => {
              const active = followingId === user.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() =>
                    setFollowingId((prev) =>
                      prev === user.id ? null : user.id,
                    )
                  }
                  className="cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-ring"
                  aria-label={
                    isZh ? `跟随 ${user.name}` : `Follow ${user.name}`
                  }
                >
                  <Avatar
                    hint={user.name}
                    className={cn(
                      "ring-2",
                      active ? user.ring : "ring-background",
                    )}
                  >
                    <AvatarFallback
                      className="text-xs font-semibold text-white"
                      style={{ backgroundColor: user.color }}
                    >
                      {user.initials}
                    </AvatarFallback>
                    <AvatarBadge className="bg-emerald-500" />
                  </Avatar>
                </button>
              );
            })}
          </AvatarGroup>

          <Button
            type="button"
            size="sm"
            variant={followingId ? "default" : "outline"}
            onClick={() =>
              setFollowingId((prev) => (prev ? null : COLLABORATORS[0].id))
            }
          >
            <Eye className="size-3.5" />
            {followingId
              ? isZh
                ? "取消跟随"
                : "Unfollow"
              : isZh
                ? "跟随视角"
                : "Follow"}
          </Button>
        </div>
      </div>

      <div
        onClick={handleCanvasClick}
        className={cn(
          "relative min-h-80 overflow-hidden rounded-2xl border border-black/[0.07] bg-white p-5 dark:border-white/[0.09] dark:bg-[#1b1b1f]",
          commentMode && "cursor-crosshair ring-2 ring-primary/40",
          followedUser && "ring-2 ring-blue-500/40",
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(0,0,0,0.06)_1px,transparent_1px)] [background-size:18px_18px] dark:bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)]"
        />

        <div className="relative mx-auto max-w-md space-y-3 rounded-2xl border border-black/[0.06] bg-white/95 p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#222227]/95">
          <div className="flex items-center justify-between">
            <Badge variant="secondary">
              {isZh ? "交互稿 v2.4" : "Draft v2.4"}
            </Badge>
            <span className="font-mono text-[11px] text-muted-foreground">
              {commentMode
                ? isZh
                  ? "点击画布放置评论"
                  : "Click canvas to drop pin"
                : isZh
                  ? "已实时同步"
                  : "Synced"}
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="h-4 w-3/4 rounded-md bg-foreground/10" />
            <div className="h-2.5 w-full rounded-md bg-foreground/6" />
            <div className="h-2.5 w-5/6 rounded-md bg-foreground/6" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <div className="h-16 rounded-xl border border-black/[0.06] bg-sky-500/10 dark:border-white/[0.08]" />
            <div className="h-16 rounded-xl border border-black/[0.06] bg-indigo-500/10 dark:border-white/[0.08]" />
          </div>
        </div>

        {COLLABORATORS.map((user, index) => {
          const pos = getCursorPosition(user, index);
          const isFollowed = followingId === user.id;
          return (
            <motion.div
              key={user.id}
              aria-hidden="true"
              animate={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              transition={{
                duration: reducedMotion ? 0 : 1.6,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute z-10 flex items-start gap-1"
            >
              <span
                className="block size-2.5 rotate-45 rounded-[2px] shadow-xs"
                style={{ backgroundColor: user.color }}
              />
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-medium text-white shadow-sm",
                  isFollowed && "ring-2 ring-white",
                )}
                style={{ backgroundColor: user.color }}
              >
                {user.name}
              </span>
            </motion.div>
          );
        })}

        {pins.map((pin, idx) => {
          const selected = pin.id === activePinId;
          return (
            <button
              key={pin.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActivePinId((prev) => (prev === pin.id ? null : pin.id));
              }}
              style={{
                left: `${pin.x}%`,
                top: `${pin.y}%`,
                backgroundColor: pin.color,
              }}
              className={cn(
                "absolute z-20 flex size-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[11px] font-semibold text-white shadow-md ring-2 ring-white motion-safe:transition-transform hover:scale-110",
                selected && "scale-115 ring-primary",
              )}
              aria-label={isZh ? `查看评论 ${idx + 1}` : `Open comment ${idx + 1}`}
            >
              {idx + 1}
            </button>
          );
        })}

        <AnimatePresence>
          {activePin ? (
            <motion.div
              key={activePin.id}
              onClick={(e) => e.stopPropagation()}
              initial={reducedMotion ? false : { opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute right-3 bottom-16 z-30 w-64 rounded-2xl border border-black/[0.08] bg-white/95 p-3 shadow-xl backdrop-blur-md dark:border-white/[0.12] dark:bg-[#202024]/95"
            >
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-semibold">
                  {activePin.author}
                </span>
                <button
                  type="button"
                  onClick={() => setActivePinId(null)}
                  className="cursor-pointer rounded-md p-0.5 text-muted-foreground hover:text-foreground"
                  aria-label={isZh ? "关闭评论" : "Close comment"}
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <div className="max-h-28 space-y-1.5 overflow-y-auto pb-2">
                {activePin.replies.map((reply, index) => (
                  <div
                    key={`${reply.author}-${index}`}
                    className="rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs"
                  >
                    <span className="font-medium">{reply.author}: </span>
                    <span className="text-muted-foreground">{reply.text}</span>
                  </div>
                ))}
              </div>
              <form onSubmit={handleReplySubmit} className="flex gap-1.5">
                <Input
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder={isZh ? "回复..." : "Reply..."}
                  className="h-7 text-xs"
                />
                <Button type="submit" size="icon-xs" aria-label="Send">
                  <Send className="size-3" />
                </Button>
              </form>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {reactions.map((item) => (
            <motion.span
              key={item.id}
              initial={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0, scale: 0.8 }
              }
              animate={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -90, scale: 1.35 }
              }
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ left: `${item.x}%` }}
              className="pointer-events-none absolute bottom-16 z-30 text-xl"
            >
              {item.emoji}
            </motion.span>
          ))}
        </AnimatePresence>

        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-0 bottom-3 z-20 mx-auto flex w-fit flex-col items-center gap-2"
        >
          <AnimatePresence>
            {reactOpen ? (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: 4 }}
                className="flex items-center gap-1 rounded-full border border-black/[0.08] bg-white/90 px-2 py-1 shadow-lg backdrop-blur-md dark:border-white/[0.12] dark:bg-[#232327]/90"
              >
                {REACTION_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => triggerReaction(emoji)}
                    className="cursor-pointer rounded-full p-1 text-base motion-safe:transition-transform hover:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="flex items-center gap-1 rounded-2xl border border-black/[0.08] bg-white/85 p-1.5 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.22)] backdrop-blur-xl dark:border-white/[0.12] dark:bg-[#1f1f24]/85">
            <Button
              type="button"
              size="sm"
              variant={commentMode ? "default" : "ghost"}
              onClick={() => {
                setCommentMode((prev) => !prev);
                setReactOpen(false);
              }}
            >
              <MessageSquarePlus className="size-3.5" />
              <span className="hidden @sm:inline">
                {isZh ? "评论" : "Comment"}
              </span>
            </Button>

            <Button
              type="button"
              size="sm"
              variant={reactOpen ? "secondary" : "ghost"}
              onClick={() => setReactOpen((prev) => !prev)}
            >
              <Smile className="size-3.5" />
              <span className="hidden @sm:inline">
                {isZh ? "互动" : "React"}
              </span>
            </Button>

            <Button
              type="button"
              size="sm"
              variant={huddleActive ? "default" : "ghost"}
              onClick={() => setHuddleActive((prev) => !prev)}
            >
              <Headphones className="size-3.5" />
              <span className="hidden @sm:inline">
                {huddleActive
                  ? isZh
                    ? "通话中 (3)"
                    : "Live (3)"
                  : isZh
                    ? "语音"
                    : "Huddle"}
              </span>
            </Button>

            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleShare}
            >
              {shared ? (
                <Check className="size-3.5 text-emerald-600" />
              ) : (
                <Share2 className="size-3.5" />
              )}
              <span className="hidden @sm:inline">
                {shared
                  ? isZh
                    ? "已复制"
                    : "Copied"
                  : isZh
                    ? "分享"
                    : "Share"}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
