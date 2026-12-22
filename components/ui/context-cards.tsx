"use client";

import { useId, useState, type ComponentProps } from "react";
import { ArrowUpRight, ChevronDown, FileText, Files } from "lucide-react";
import { cn } from "@/lib/utils";

export type ContextChunk = {
  id: string;
  title: string;
  body: string;
  source: string;
  href?: string;
};

export type ContextCardsProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  lang?: "en" | "zh";
  chunks?: ContextChunk[];
  activeId?: string | null;
  onActiveChange?: (id: string | null) => void;
};

export function ContextCards({
  lang = "en",
  chunks,
  activeId,
  onActiveChange,
  className,
  ...props
}: ContextCardsProps) {
  const zh = lang === "zh";
  const items = chunks ?? [
    {
      id: "study",
      source: "Research.pdf · 04",
      title: zh ? "影响留存的关键动作" : "What brings readers back",
      body: zh ? "首日保存过文章的读者更常在周末返回。访谈显示，读者希望能在地铁上离线阅读。" : "Readers who saved an article on day one returned more often on weekends. Interviewees wanted their reading list available offline on the train.",
    },
    {
      id: "roadmap",
      source: "Roadmap.md · Q3",
      title: zh ? "离线阅读计划" : "Offline reading rollout",
      body: zh ? "先为已收藏的文章保存正文和封面图，用户可在设置中限制本地存储空间。" : "Cache text and cover images for saved articles first. Let readers set a local storage limit in settings.",
    },
  ];
  const [selected, setSelected] = useState<string | null>(items[0]?.id ?? null);
  const current = activeId === undefined ? selected : activeId;
  const uid = useId();

  return (
    <div
      {...props}
      lang={lang}
      data-slot="context-cards"
      className={cn("w-full max-w-lg space-y-2 text-foreground", className)}
    >
      <div className="flex items-center gap-2 px-1 text-xs font-medium text-muted-foreground">
        <Files aria-hidden className="size-4" />
        {zh ? "参考片段" : "Retrieved passages"}
        <span className="ml-auto font-mono tabular-nums">{items.length}</span>
      </div>
      {!items.length && (
        <p className="px-1 text-sm text-muted-foreground">{zh ? "暂无相关片段" : "No matching passages"}</p>
      )}
      {items.map((item, index) => {
        const expanded = item.id === current;
        const id = uid + "-" + index;
        return (
          <div
            key={item.id}
            className={cn(
              "rounded-2xl border bg-background shadow-xs motion-safe:transition-colors dark:bg-neutral-900",
              expanded ? "border-primary/35" : "border-border hover:border-foreground/20",
            )}
          >
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={id}
              onClick={() => {
                const next = expanded ? null : item.id;
                if (activeId === undefined) setSelected(next);
                onActiveChange?.(next);
              }}
              className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-3 text-left focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                <FileText aria-hidden className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium [overflow-wrap:anywhere]">{item.title}</span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">{item.source}</span>
              </span>
              <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-muted-foreground motion-safe:transition-transform", expanded && "rotate-180")} />
            </button>
            <div id={id} hidden={!expanded} className="px-3.5 pb-3.5">
              <p className="rounded-xl bg-muted px-3 py-2.5 text-sm leading-relaxed whitespace-pre-line text-foreground/80 [overflow-wrap:anywhere]">
                {item.body}
              </p>
              {item.href && /^(https?:\/\/|\/|#)/i.test(item.href) && (
                <a href={item.href} target="_blank" rel="noreferrer" className="mt-2.5 inline-flex items-center gap-1 rounded-md text-xs font-medium text-accent-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                  {zh ? "打开原文" : "Open source"}
                  <ArrowUpRight aria-hidden className="size-3.5" />
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ContextCards;
