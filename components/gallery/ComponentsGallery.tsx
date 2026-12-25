"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Play, SlidersHorizontal, Square, X } from "lucide-react";
import { CatalogPageTransition } from "@/components/catalog/CatalogStage";
import {
  SyntheticCursorOverlay,
  isInteractiveTarget,
} from "@/components/catalog/DemoPlayer";
import {
  TransitionLink,
  useRouteTransition,
} from "@/components/catalog/RouteTransition";
import LiveComponentPreview from "@/components/demos/LiveComponentPreview";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  componentSlug,
  type ComponentCategory,
  type ComponentItem,
} from "@/lib/components";
import { format } from "@/lib/i18n/format";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type Section = {
  id: ComponentCategory;
  items: ComponentItem[];
};

const MASONRY_HEIGHTS = [
  "h-[340px]",
  "h-[260px]",
  "h-[300px]",
  "h-[250px]",
  "h-[320px]",
  "h-[280px]",
] as const;

function heightForSlug(slug: string) {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) | 0;
  }
  return MASONRY_HEIGHTS[Math.abs(hash) % MASONRY_HEIGHTS.length];
}

function ComponentMasonryCard({
  item,
  isPlaying,
  onTogglePlay,
  onStopPlay,
}: {
  item: ComponentItem;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStopPlay: () => void;
}) {
  const { lang, href } = useI18n();
  const zh = lang === "zh";
  const { navigate, activeKey, isTransitioning } = useRouteTransition();
  const cardRef = useRef<HTMLDivElement>(null);

  const slug = componentSlug(item.href);
  const vtKey = `component:${slug}`;
  const returning = isTransitioning && activeKey === vtKey;

  return (
    <div
      ref={cardRef}
      data-vt-card={vtKey}
      style={returning ? { viewTransitionName: "vt-card" } : undefined}
      onClick={(event) => {
        if (isInteractiveTarget(event.target)) return;
        playSound("softTap", { volume: 0.45 });
        navigate(href(item.href), { key: vtKey });
      }}
      className={cn(
        "group relative mb-4 break-inside-avoid cursor-pointer overflow-hidden rounded-[28px] bg-[color-mix(in_srgb,var(--foreground)_4.5%,var(--background))] transition-all duration-150 dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))]",
        heightForSlug(slug),
      )}
    >
      {/* live component is directly interactive at all times */}
      <div className="absolute inset-0 cursor-auto overflow-hidden">
        <LiveComponentPreview slug={slug} compact />
      </div>

      {/* synthetic cursor demonstration */}
      <SyntheticCursorOverlay
        containerRef={cardRef}
        playing={isPlaying}
        seed={slug}
        onStop={onStopPlay}
      />

      {/* hover bottom controls */}
      <div
        data-chrome
        className={cn(
          "pointer-events-none absolute inset-x-3.5 bottom-3.5 z-20 flex items-center justify-between gap-2 transition-all duration-200 ease-[cubic-bezier(0.28,1.3,0.36,1)]",
          isPlaying
            ? "translate-y-0 opacity-100"
            : "translate-y-1.5 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100",
        )}
      >
        <TransitionLink
          href={href(item.href)}
          prefetch={false}
          transitionKey={vtKey}
          onClick={(event) => {
            event.stopPropagation();
            playSound("softTap", { volume: 0.45 });
          }}
          className="pointer-events-auto inline-flex h-9 max-w-[60%] items-center rounded-full bg-background/95 px-4 text-xs font-medium text-foreground shadow-xs backdrop-blur-md transition-transform hover:scale-[0.98] active:scale-95"
        >
          <span className="truncate">{item.name}</span>
        </TransitionLink>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            aria-pressed={isPlaying}
            onClick={(event) => {
              event.stopPropagation();
              playSound(isPlaying ? "close" : "pop", { volume: 0.5 });
              onTogglePlay();
            }}
            aria-label={
              isPlaying
                ? zh
                  ? `停止演示 ${item.name}`
                  : `Stop ${item.name} demonstration`
                : zh
                  ? `自动演示 ${item.name}`
                  : `Show me how ${item.name} works`
            }
            title={
              isPlaying
                ? zh
                  ? "停止演示"
                  : "Stop demonstration"
                : zh
                  ? "演示交互"
                  : "Show me how"
            }
            className={cn(
              "grid size-9 cursor-pointer place-items-center rounded-full bg-background/95 text-foreground shadow-xs backdrop-blur-md transition-transform hover:scale-95 active:scale-90",
              isPlaying && "bg-foreground text-background",
            )}
          >
            {isPlaying ? (
              <Square className="size-3 fill-current" />
            ) : (
              <Play className="size-3.5 translate-x-[0.5px] fill-current" />
            )}
          </button>

          <TransitionLink
            href={href(item.href)}
            prefetch={false}
            transitionKey={vtKey}
            onClick={(event) => {
              event.stopPropagation();
              playSound("softTap", { volume: 0.45 });
            }}
            aria-label={zh ? `打开 ${item.name} 详情` : `Open ${item.name}`}
            title={zh ? "打开详情" : "Open detail"}
            className="grid size-9 place-items-center rounded-full bg-background/95 text-foreground shadow-xs backdrop-blur-md transition-transform hover:scale-95 active:scale-90"
          >
            <SlidersHorizontal className="size-3.5" />
          </TransitionLink>
        </div>
      </div>
    </div>
  );
}

const INITIAL_BATCH = 15;
const BATCH_STEP = 15;

export default function ComponentsGallery({
  sections,
  totalCount,
}: {
  sections: Section[];
  totalCount: number;
}) {
  const { lang, m } = useI18n();
  const zh = lang === "zh";
  const [selectedCategory, setSelectedCategory] = useState<
    ComponentCategory | "all"
  >("all");
  const [playingSlug, setPlayingSlug] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const allItems = useMemo(
    () => sections.flatMap((section) => section.items),
    [sections],
  );

  const filteredItems = useMemo(() => {
    if (selectedCategory === "all") return allItems;
    return allItems.filter((item) => item.category === selectedCategory);
  }, [allItems, selectedCategory]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );
  const hasMore = visibleCount < filteredItems.length;

  useEffect(() => {
    if (!hasMore) return;
    const node = loadMoreRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((count) =>
            Math.min(filteredItems.length, count + BATCH_STEP),
          );
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, filteredItems.length]);

  return (
    <CatalogPageTransition
      pageKey={`components-${selectedCategory}`}
      className="@container mx-auto w-full max-w-6xl px-3 py-4 md:px-6 md:py-5"
    >
      <h1 className="sr-only">
        {format(m.common.componentsCount, { count: totalCount })}
      </h1>

      <nav
        aria-label={zh ? "组件分类" : "Component categories"}
        className="mb-6 flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          onClick={() => {
            setSelectedCategory("all");
            setVisibleCount(INITIAL_BATCH);
          }}
          className={cn(
            "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-all duration-150 hover:scale-[0.97] active:scale-[0.94]",
            selectedCategory === "all"
              ? "bg-foreground text-background"
              : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]",
          )}
        >
          {zh ? "全部" : "All"}
        </button>
        {sections.map((section) => {
          const active = selectedCategory === section.id;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => {
                setSelectedCategory(active ? "all" : section.id);
                setVisibleCount(INITIAL_BATCH);
              }}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-all duration-150 hover:scale-[0.97] active:scale-[0.94]",
                active
                  ? "bg-foreground text-background"
                  : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]",
              )}
            >
              <span>{m.common.categories[section.id]}</span>
              {active && <X className="size-3 opacity-80" />}
            </button>
          );
        })}
      </nav>

      {/* bounded-height masonry waterfall */}
      <div className="columns-1 gap-4 @[36rem]:columns-2 @[60rem]:columns-3">
        {visibleItems.map((item) => {
          const slug = componentSlug(item.href);
          return (
            <ComponentMasonryCard
              key={item.href}
              item={item}
              isPlaying={playingSlug === slug}
              onTogglePlay={() =>
                setPlayingSlug((current) => (current === slug ? null : slug))
              }
              onStopPlay={() => setPlayingSlug(null)}
            />
          );
        })}
      </div>

      {hasMore && <div ref={loadMoreRef} aria-hidden="true" className="h-4 w-full" />}

      {!filteredItems.length && (
        <p
          role="status"
          className="py-12 text-center text-sm text-muted-foreground"
        >
          {zh ? "没有匹配的组件" : "No matching components."}
        </p>
      )}
    </CatalogPageTransition>
  );
}
