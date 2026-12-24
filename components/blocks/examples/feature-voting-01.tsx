"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Plus, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type FeatureStatus = "planned" | "in-progress" | "shipped";
type SortMode = "top" | "newest";

type FeatureItem = {
  id: string;
  title: { en: string; zh: string };
  description: { en: string; zh: string };
  status: FeatureStatus;
  votes: number;
  voted: boolean;
  createdAt: number;
  author: string;
};

const INITIAL_FEATURES: FeatureItem[] = [
  {
    id: "f-1",
    title: {
      en: "Keyboard-first command palette",
      zh: "全局快捷键命令面板",
    },
    description: {
      en: "Jump to any workspace view, toggle theme, or trigger actions with Cmd+K.",
      zh: "通过 Cmd+K 快速跳转任意视图、切换主题或触发常用操作。",
    },
    status: "in-progress",
    votes: 142,
    voted: true,
    createdAt: 3,
    author: "Lin",
  },
  {
    id: "f-2",
    title: {
      en: "Figma token sync",
      zh: "Figma 设计令牌同步",
    },
    description: {
      en: "Export color, radius, and glass blur variables straight into Tailwind v4.",
      zh: "一键将颜色、圆角与毛玻璃参数导出为 Tailwind v4 变量。",
    },
    status: "planned",
    votes: 118,
    voted: false,
    createdAt: 4,
    author: "Maya",
  },
  {
    id: "f-3",
    title: {
      en: "Interactive component playground",
      zh: "组件在线交互演练场",
    },
    description: {
      en: "Tweak props live and copy the resulting JSX snippet without leaving docs.",
      zh: "在文档中实时调整属性并直接复制生成的 JSX 代码。",
    },
    status: "shipped",
    votes: 96,
    voted: false,
    createdAt: 1,
    author: "Kai",
  },
  {
    id: "f-4",
    title: {
      en: "Multi-region edge preview links",
      zh: "多区域边缘预览链接",
    },
    description: {
      en: "Share password-protected preview URLs for every pull request automatically.",
      zh: "为每个 PR 自动生成带访问口令的预览地址，便于团队评审。",
    },
    status: "planned",
    votes: 64,
    voted: false,
    createdAt: 2,
    author: "Nora",
  },
];

const STATUS_STYLES: Record<FeatureStatus, string> = {
  planned:
    "bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300",
  "in-progress":
    "bg-sky-500/12 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300",
  shipped:
    "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300",
};

export default function FeatureVotingBlock({
  isZh = false,
}: {
  isZh?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const [items, setItems] = React.useState<FeatureItem[]>(INITIAL_FEATURES);
  const [sortBy, setSortBy] = React.useState<SortMode>("top");
  const [statusFilter, setStatusFilter] = React.useState<
    "all" | FeatureStatus
  >("all");
  const [composerOpen, setComposerOpen] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState("");
  const [draftDesc, setDraftDesc] = React.useState("");

  const statusLabel = (status: FeatureStatus) => {
    if (status === "planned") return isZh ? "计划中" : "Planned";
    if (status === "in-progress") return isZh ? "开发中" : "In Progress";
    return isZh ? "已上线" : "Shipped";
  };

  const totalVotes = React.useMemo(
    () => items.reduce((sum, item) => sum + item.votes, 0),
    [items],
  );

  const visibleItems = React.useMemo(() => {
    const list =
      statusFilter === "all"
        ? items
        : items.filter((item) => item.status === statusFilter);
    return [...list].sort((a, b) =>
      sortBy === "top" ? b.votes - a.votes : b.createdAt - a.createdAt,
    );
  }, [items, sortBy, statusFilter]);

  const toggleVote = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextVoted = !item.voted;
        return {
          ...item,
          voted: nextVoted,
          votes: item.votes + (nextVoted ? 1 : -1),
        };
      }),
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const title = draftTitle.trim();
    if (!title) return;
    const desc =
      draftDesc.trim() ||
      (isZh ? "由社区提交的新功能建议。" : "Community-submitted feature idea.");

    const nextItem: FeatureItem = {
      id: `f-${Date.now()}`,
      title: { en: title, zh: title },
      description: { en: desc, zh: desc },
      status: "planned",
      votes: 1,
      voted: true,
      createdAt: Date.now(),
      author: isZh ? "你" : "You",
    };

    setItems((prev) => [nextItem, ...prev]);
    setDraftTitle("");
    setDraftDesc("");
    setComposerOpen(false);
    setSortBy("newest");
    setStatusFilter("all");
  };

  return (
    <div className="@container rounded-3xl border border-black/[0.08] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-10px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:bg-[#161618] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_14px_34px_-10px_rgba(0,0,0,0.6)] @md:p-6">
      <div className="flex flex-col gap-3 border-b border-black/[0.06] pb-4 dark:border-white/[0.08] @sm:flex-row @sm:items-center @sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="size-3" />
              {isZh ? "路线图投票" : "Roadmap Poll"}
            </Badge>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {totalVotes} {isZh ? "总票数" : "votes"}
            </span>
          </div>
          <h3 className="mt-1.5 font-runde text-lg font-semibold tracking-tight @sm:text-xl">
            {isZh ? "投票决定下一批上线功能" : "Vote on what we ship next"}
          </h3>
        </div>

        <Button
          type="button"
          size="sm"
          variant={composerOpen ? "outline" : "default"}
          onClick={() => setComposerOpen((prev) => !prev)}
        >
          {composerOpen ? (
            <>
              <X className="size-3.5" />
              {isZh ? "收起建议" : "Close"}
            </>
          ) : (
            <>
              <Plus className="size-3.5" />
              {isZh ? "提交功能建议" : "Suggest a feature"}
            </>
          )}
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {composerOpen ? (
          <motion.form
            onSubmit={handleSubmit}
            initial={reducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-4 grid gap-2.5 rounded-2xl border border-black/[0.07] bg-muted/40 p-3.5 dark:border-white/[0.09]">
              <Input
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder={
                  isZh ? "输入功能标题..." : "Feature title (e.g. Offline mode)"
                }
                required
              />
              <Textarea
                value={draftDesc}
                onChange={(e) => setDraftDesc(e.target.value)}
                placeholder={
                  isZh
                    ? "补充使用场景或预期效果（可选）..."
                    : "Describe the use case or expected outcome (optional)..."
                }
                className="min-h-16 text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setComposerOpen(false)}
                >
                  {isZh ? "取消" : "Cancel"}
                </Button>
                <Button type="submit" size="sm">
                  {isZh ? "发布并投票" : "Post & upvote"}
                </Button>
              </div>
            </div>
          </motion.form>
        ) : null}
      </AnimatePresence>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(["all", "planned", "in-progress", "shipped"] as const).map(
            (status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium motion-safe:transition-colors",
                    active
                      ? "bg-foreground text-background"
                      : "bg-muted/70 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {status === "all"
                    ? isZh
                      ? "全部"
                      : "All"
                    : statusLabel(status)}
                </button>
              );
            },
          )}
        </div>

        <div className="inline-flex rounded-xl bg-muted/70 p-0.5">
          {(["top", "newest"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSortBy(mode)}
              className={cn(
                "cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium motion-safe:transition-colors",
                sortBy === mode
                  ? "bg-white text-foreground shadow-xs dark:bg-[#26262a]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {mode === "top"
                ? isZh
                  ? "按票数"
                  : "Top"
                : isZh
                  ? "最新"
                  : "Newest"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-2.5">
        {visibleItems.map((item) => (
          <motion.div
            key={item.id}
            layout={!reducedMotion}
            transition={{ duration: 0.2 }}
            className="flex items-start gap-3 rounded-2xl border border-black/[0.07] bg-[#fafafa] p-3.5 dark:border-white/[0.08] dark:bg-[#1c1c1f]"
          >
            <button
              type="button"
              aria-pressed={item.voted}
              onClick={() => toggleVote(item.id)}
              className={cn(
                "flex w-13 shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border py-2 motion-safe:transition-all motion-safe:active:scale-95",
                item.voted
                  ? "border-primary/40 bg-primary/10 text-primary shadow-xs"
                  : "border-black/[0.08] bg-white text-muted-foreground hover:border-black/[0.16] hover:text-foreground dark:border-white/[0.1] dark:bg-[#232327]",
              )}
            >
              <ArrowUp className="size-3.5" />
              <motion.span
                key={item.votes}
                initial={reducedMotion ? false : { y: -4, opacity: 0.4 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.16 }}
                className="font-mono text-xs font-semibold tabular-nums"
              >
                {item.votes}
              </motion.span>
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm font-semibold text-foreground">
                  {isZh ? item.title.zh : item.title.en}
                </h4>
                <Badge
                  variant="ghost"
                  className={cn("text-[11px]", STATUS_STYLES[item.status])}
                >
                  {statusLabel(item.status)}
                </Badge>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {isZh ? item.description.zh : item.description.en}
              </p>
              <p className="mt-2 text-[11px] text-muted-foreground/80">
                {isZh ? `提议者：${item.author}` : `Suggested by ${item.author}`}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
