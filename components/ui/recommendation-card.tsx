"use client";

import { useId, useState, type ComponentProps } from "react";
import { Check, Lightbulb, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export type Recommendation = {
  id: string;
  label: string;
  reason: string;
  confidence: number;
};

export type RecommendationCardProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  lang?: "zh" | "en";
  options?: Recommendation[];
  selectedId?: string;
  onSelectedChange?: (id: string) => void;
  onAccept?: (item: Recommendation) => void;
};

export function RecommendationCard({
  lang = "en",
  options,
  selectedId,
  onSelectedChange,
  onAccept,
  className,
  ...props
}: RecommendationCardProps) {
  const zh = lang === "zh";
  const items = options ?? [
    {
      id: "read",
      label: zh ? "优先支持离线阅读" : "Prioritize offline reading",
      reason: zh ? "最近 20 条反馈中有 12 条提到了通勤场景。先从已收藏文章开始，可以缩小开发范围。" : "Commuting came up in 12 of the last 20 requests. Start with saved articles to keep the first release small.",
      confidence: 92,
    },
    {
      id: "tags",
      label: zh ? "添加标签筛选" : "Add tag filters",
      reason: zh ? "重度读者希望更快找到收藏内容。可以复用搜索栏中的筛选菜单。" : "Frequent readers want a faster way to find their saves. Reuse the filters already in search.",
      confidence: 74,
    },
    {
      id: "share",
      label: zh ? "分享阅读清单" : "Share reading lists",
      reason: zh ? "只有少量访谈提到这个需求。先用可分享的单篇链接验证想法。" : "A few interviews mentioned this need. Start with shareable article links to test demand.",
      confidence: 48,
    },
  ];
  const group = useId();
  const [local, setLocal] = useState<string>();
  const [acceptedId, setAcceptedId] = useState<string>();
  const current = items.find((item) => item.id === (selectedId ?? local)) ?? items[0];
  const confidence = current && Number.isFinite(current.confidence) ? Math.max(0, Math.min(100, Math.round(current.confidence))) : 0;
  const accepted = !!current && acceptedId === current.id;

  return (
    <div
      {...props}
      lang={lang}
      data-slot="recommendation-card"
      className={cn("w-full max-w-md rounded-3xl border border-border bg-background p-4 text-sm text-foreground shadow-sm dark:bg-neutral-900", className)}
    >
      <fieldset className="min-w-0 space-y-1" disabled={accepted || (selectedId !== undefined && !onSelectedChange)}>
        <legend className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Lightbulb aria-hidden className="size-4 text-amber-600 dark:text-amber-400" />
          {zh ? "建议方案" : "Recommendations"}
        </legend>
        {items.map((item) => (
          <label
            key={item.id}
            className={cn(
              "flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 has-enabled:cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-ring motion-safe:transition-colors",
              current === item ? "bg-accent font-medium text-accent-foreground" : "hover:bg-muted",
            )}
          >
            <input
              type="radio"
              name={group}
              checked={current === item}
              className="size-4 shrink-0 cursor-pointer accent-primary disabled:cursor-default"
              onChange={() => {
                if (selectedId === undefined) setLocal(item.id);
                onSelectedChange?.(item.id);
              }}
            />
            <span className="[overflow-wrap:anywhere]">{item.label}</span>
          </label>
        ))}
      </fieldset>
      {current ? (
        <>
          <div aria-live="polite" className="mt-3 space-y-2 rounded-2xl bg-muted p-3">
            <div className="flex items-center gap-3 text-xs font-medium">
              <span>{zh ? "置信度" : "Confidence"}</span>
              <div aria-hidden className="flex flex-1 gap-1">
                {Array.from({ length: 12 }, (_, i) => (
                  <span
                    key={i}
                    className="h-2 flex-1 overflow-hidden rounded-full bg-foreground/10"
                  >
                    <span
                      className="block h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-300"
                      style={{ width: Math.max(0, Math.min(100, confidence * 12 - i * 100)) + "%" }}
                    />
                  </span>
                ))}
              </div>
              <span className="font-mono tabular-nums">{confidence}%</span>
            </div>
            <p className="text-sm leading-relaxed text-foreground/75 [overflow-wrap:anywhere]">{current.reason}</p>
          </div>
          <div className="mt-4 flex items-center justify-end gap-2">
            {accepted && (
              <span role="status" className="mr-auto flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                <Check aria-hidden className="size-4" /> {zh ? "已采纳" : "Accepted"}
              </span>
            )}
            <button
              type="button"
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring motion-safe:transition-colors"
              onClick={() => {
                if (onAccept) onAccept(current);
                else setAcceptedId(accepted ? undefined : current.id);
              }}
            >
              {accepted && <RotateCcw aria-hidden className="size-3.5" />}
              {accepted ? (zh ? "重新选择" : "Choose again") : (zh ? "采纳方案" : "Accept suggestion")}
            </button>
          </div>
        </>
      ) : (
        <p className="text-muted-foreground">{zh ? "暂无可用建议" : "No recommendations available"}</p>
      )}
    </div>
  );
}

export default RecommendationCard;
