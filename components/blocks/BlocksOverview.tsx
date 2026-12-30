"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CatalogPageTransition } from "@/components/catalog/CatalogStage";
import { AutoScalePreview } from "@/components/catalog/DemoPlayer";
import PreviewCard from "@/components/catalog/PreviewCard";
import { TransitionLink } from "@/components/catalog/RouteTransition";
import { PreviewBoundary } from "@/components/gallery/PreviewFallback";
import { useI18n } from "@/components/i18n/I18nProvider";
import { BLOCKS, type BlockId } from "@/lib/blocks";
import { BLOCK_CATEGORIES } from "@/lib/catalog-modules";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import { previews } from "./previews";

// hiding an activity runs effect cleanups, including recorder and in-flight request teardown
const pausablePreviews = new Set<BlockId>([
  "appearance-01",
  "collab-toolbar-01",
  "gravity-letters-01",
]);

export default function BlocksOverview({
  initialCategory,
}: {
  initialCategory?: string;
}) {
  const { lang, href } = useI18n();
  const zh = lang === "zh";
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const block of BLOCKS) {
      counts.set(block.category, (counts.get(block.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const categoryLabelMap = useMemo(() => {
    const map = new Map<string, { en: string; zh: string }>();
    for (const cat of BLOCK_CATEGORIES) {
      map.set(cat.slug, cat.label);
    }
    return map;
  }, []);

  const categoryBlocks = useMemo(() => {
    if (!initialCategory) return BLOCKS;
    return BLOCKS.filter((block) => block.category === initialCategory);
  }, [initialCategory]);

  const trimmedQuery = query.trim().toLowerCase();

  const filteredBlocks = useMemo(() => {
    if (!trimmedQuery) return categoryBlocks;
    return categoryBlocks.filter((block) => {
      const catLabel = categoryLabelMap.get(block.category);
      const haystack = [
        block.id,
        block.category,
        block.title.en,
        block.title.zh,
        block.label.en,
        block.label.zh,
        block.description.en,
        block.description.zh,
        catLabel?.en ?? "",
        catLabel?.zh ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(trimmedQuery);
    });
  }, [categoryBlocks, trimmedQuery, categoryLabelMap]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;
      if (event.key === "/" && !isEditable) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const categories = [
    {
      id: undefined as string | undefined,
      label: zh ? "全部" : "All",
      count: BLOCKS.length,
    },
    ...BLOCK_CATEGORIES.map(({ slug, label }) => ({
      id: slug as string | undefined,
      label: label[lang],
      count: categoryCounts.get(slug) ?? 0,
    })),
  ];

  return (
    <CatalogPageTransition
      pageKey={`blocks-${initialCategory ?? "all"}`}
      className="@container mx-auto w-full max-w-6xl px-3 py-4 md:px-6 md:py-5"
    >
      <h1 className="sr-only">{zh ? "代码块" : "Blocks"}</h1>

      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  if (query) {
                    setQuery("");
                  } else {
                    event.currentTarget.blur();
                  }
                }
              }}
              placeholder={
                zh
                  ? "搜索代码块名称、描述或 ID..."
                  : "Search blocks by title, id, or topic..."
              }
              aria-label={zh ? "搜索代码块" : "Search blocks"}
              className="h-9 w-full rounded-full border border-black/[0.08] bg-foreground/[0.03] pl-9 pr-16 text-xs text-foreground placeholder:text-muted-foreground/75 outline-none transition-colors focus:border-foreground/25 focus:bg-background dark:border-white/[0.1] dark:bg-white/[0.05] dark:focus:border-white/25 dark:focus:bg-background [&::-webkit-search-cancel-button]:hidden"
            />
            <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    playSound("softTap", { volume: 0.4 });
                    setQuery("");
                    searchRef.current?.focus();
                  }}
                  aria-label={zh ? "清除搜索" : "Clear search"}
                  className="grid size-6 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              ) : (
                <kbd className="pointer-events-none hidden h-5 items-center rounded-full border border-foreground/10 bg-background/80 px-1.5 font-mono text-[10px] text-muted-foreground sm:inline-flex">
                  /
                </kbd>
              )}
            </div>
          </div>

          <div
            aria-live="polite"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.06] bg-foreground/[0.03] px-3 text-xs text-muted-foreground dark:border-white/[0.08] dark:bg-white/[0.04]"
          >
            <SlidersHorizontal aria-hidden className="size-3 opacity-70" />
            <span className="font-mono font-medium tabular-nums text-foreground">
              {filteredBlocks.length}
            </span>
            <span>
              {trimmedQuery
                ? zh
                  ? `/ ${categoryBlocks.length} 匹配`
                  : `/ ${categoryBlocks.length} matching`
                : zh
                  ? "个代码块"
                  : filteredBlocks.length === 1
                    ? "block"
                    : "blocks"}
            </span>
          </div>
        </div>

        <nav
          aria-label={zh ? "代码块分类" : "Block categories"}
          className="flex flex-wrap items-center gap-1.5"
        >
          {categories.map(({ id, label, count }) => {
            const active = initialCategory === id;
            const next = active ? undefined : id;
            return (
              <TransitionLink
                key={id ?? "all"}
                href={href(next ? `/blocks/${next}` : "/blocks")}
                prefetch={false}
                scroll={false}
                aria-current={active ? "page" : undefined}
                onClick={() => playSound("softTap", { volume: 0.4 })}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-all duration-150 hover:scale-[0.97] active:scale-[0.94]",
                  active
                    ? "bg-foreground text-background"
                    : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]",
                )}
              >
                <span>{label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 font-mono text-[10px] tabular-nums",
                    active
                      ? "bg-background/15 text-background/90"
                      : "bg-foreground/[0.07] text-muted-foreground dark:bg-white/[0.09]",
                  )}
                >
                  {count}
                </span>
                {active && id && <X aria-hidden className="size-3 opacity-80" />}
              </TransitionLink>
            );
          })}
        </nav>
      </div>

      <div className="columns-1 gap-4 @[38rem]:columns-2 @[64rem]:columns-3">
        {filteredBlocks.map((block) => {
          const Preview = previews[block.id];
          return (
            <PreviewCard
              key={block.id}
              variant="block"
              pauseOffscreen={pausablePreviews.has(block.id)}
              id={block.id}
              title={block.title[lang]}
              path={block.href}
              playing={playingId === block.id}
              onPlayingChange={(playing) => setPlayingId(playing ? block.id : null)}
            >
              <AutoScalePreview padding={20} minScale={0.32}>
                <div
                  className={cn(
                    "@container flex min-w-[320px] max-w-[680px] items-center justify-center p-2",
                    block.category === "errors" ? "w-[480px]" : "w-max",
                  )}
                >
                  <PreviewBoundary
                    fallback={
                      <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
                        {zh ? "暂时无法预览" : "Preview unavailable"}
                      </div>
                    }
                  >
                    <Preview isZh={zh} />
                  </PreviewBoundary>
                </div>
              </AutoScalePreview>
            </PreviewCard>
          );
        })}
      </div>

      {!filteredBlocks.length && (
        <div
          role="status"
          className="mx-auto my-10 flex max-w-md flex-col items-center gap-3 rounded-3xl border border-dashed border-foreground/15 bg-foreground/[0.02] px-6 py-10 text-center"
        >
          <span className="grid size-10 place-items-center rounded-2xl bg-foreground/[0.06] text-muted-foreground">
            <Search aria-hidden className="size-4" />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              {zh ? "没有找到匹配的代码块" : "No matching blocks found"}
            </p>
            <p className="text-xs text-muted-foreground">
              {trimmedQuery
                ? zh
                  ? `未找到与 "${query.trim()}" 相关的结果，请尝试其他关键词或重置筛选。`
                  : `Nothing matched "${query.trim()}". Try another keyword or reset filters.`
                : zh
                  ? "当前分类暂无可用代码块。"
                  : "No blocks available in this category."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {query && (
              <button
                type="button"
                onClick={() => {
                  playSound("reset", { volume: 0.5 });
                  setQuery("");
                }}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-3.5 text-xs font-medium text-background transition-transform hover:scale-[0.98] active:scale-95"
              >
                <X className="size-3.5" />
                {zh ? "清除搜索" : "Clear search"}
              </button>
            )}
            {initialCategory && (
              <TransitionLink
                href={href("/blocks")}
                onClick={() => {
                  playSound("softTap", { volume: 0.4 });
                  setQuery("");
                }}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-foreground/15 bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-foreground/[0.05]"
              >
                {zh ? "查看全部分类" : "Show all categories"}
              </TransitionLink>
            )}
          </div>
        </div>
      )}
    </CatalogPageTransition>
  );
}
