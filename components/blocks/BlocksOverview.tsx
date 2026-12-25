"use client";

import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Play, SlidersHorizontal, Square, X } from "lucide-react";
import { CatalogPageTransition } from "@/components/catalog/CatalogStage";
import {
  AutoScalePreview,
  SyntheticCursorOverlay,
  isInteractiveTarget,
} from "@/components/catalog/DemoPlayer";
import {
  TransitionLink,
  useRouteTransition,
} from "@/components/catalog/RouteTransition";
import { useI18n } from "@/components/i18n/I18nProvider";
import { BLOCKS, type Block } from "@/lib/blocks";
import { BLOCK_CATEGORIES } from "@/lib/catalog-modules";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import { previews } from "./previews";

const BLOCK_MASONRY_HEIGHTS = [
  "h-[360px]",
  "h-[290px]",
  "h-[330px]",
  "h-[270px]",
  "h-[350px]",
] as const;

function heightForBlock(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return BLOCK_MASONRY_HEIGHTS[Math.abs(hash) % BLOCK_MASONRY_HEIGHTS.length];
}

class BlockCardBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
          Preview unavailable
        </div>
      );
    }
    return this.props.children;
  }
}

function LazyBlockTile({ block, zh }: { block: Block; zh: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const Preview = previews[block.id];

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={ref} className="absolute inset-0 cursor-auto overflow-hidden">
      {visible ? (
        <AutoScalePreview padding={20} minScale={0.32}>
          <div
            className={cn(
              "@container flex min-w-[320px] max-w-[680px] items-center justify-center p-2",
              block.category === "errors" ? "w-[480px]" : "w-max",
            )}
          >
            <BlockCardBoundary>
              <Preview isZh={zh} />
            </BlockCardBoundary>
          </div>
        </AutoScalePreview>
      ) : (
        <div className="flex size-full items-center justify-center">
          <span className="size-6 rounded-full bg-foreground/[0.06]" />
        </div>
      )}
    </div>
  );
}

function BlockMasonryCard({
  block,
  isPlaying,
  onTogglePlay,
  onStopPlay,
}: {
  block: Block;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStopPlay: () => void;
}) {
  const { lang, href } = useI18n();
  const zh = lang === "zh";
  const { navigate, activeKey, isTransitioning } = useRouteTransition();
  const cardRef = useRef<HTMLDivElement>(null);

  const vtKey = `block:${block.id}`;
  const returning = isTransitioning && activeKey === vtKey;

  return (
    <div
      ref={cardRef}
      data-vt-card={vtKey}
      style={returning ? { viewTransitionName: "vt-card" } : undefined}
      onClick={(event) => {
        if (isInteractiveTarget(event.target)) return;
        playSound("softTap", { volume: 0.45 });
        navigate(href(block.href), { key: vtKey });
      }}
      className={cn(
        "group relative mb-4 break-inside-avoid cursor-pointer overflow-hidden rounded-[28px] bg-[color-mix(in_srgb,var(--foreground)_4.5%,var(--background))] transition-all duration-150 dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))]",
        heightForBlock(block.id),
      )}
    >
      <LazyBlockTile block={block} zh={zh} />

      <SyntheticCursorOverlay
        containerRef={cardRef}
        playing={isPlaying}
        seed={block.id}
        onStop={onStopPlay}
      />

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
          href={href(block.href)}
          prefetch={false}
          transitionKey={vtKey}
          onClick={(event) => {
            event.stopPropagation();
            playSound("softTap", { volume: 0.45 });
          }}
          className="pointer-events-auto inline-flex h-9 max-w-[60%] items-center rounded-full bg-background/95 px-4 text-xs font-medium text-foreground shadow-xs backdrop-blur-md transition-transform hover:scale-[0.98] active:scale-95"
        >
          <span className="truncate">{block.title[lang]}</span>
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
                  ? `停止演示 ${block.title.zh}`
                  : `Stop ${block.title.en} demonstration`
                : zh
                  ? `自动演示 ${block.title.zh}`
                  : `Show me how ${block.title.en} works`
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
            href={href(block.href)}
            prefetch={false}
            transitionKey={vtKey}
            onClick={(event) => {
              event.stopPropagation();
              playSound("softTap", { volume: 0.45 });
            }}
            aria-label={
              zh ? `打开 ${block.title.zh} 详情` : `Open ${block.title.en}`
            }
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

export default function BlocksOverview({
  initialCategory,
}: {
  initialCategory?: string;
}) {
  const { lang, href } = useI18n();
  const zh = lang === "zh";
  const [playingId, setPlayingId] = useState<string | null>(null);

  const filteredBlocks = useMemo(() => {
    if (!initialCategory) return BLOCKS;
    return BLOCKS.filter((block) => block.category === initialCategory);
  }, [initialCategory]);

  return (
    <CatalogPageTransition
      pageKey={`blocks-${initialCategory ?? "all"}`}
      className="@container mx-auto w-full max-w-6xl px-3 py-4 md:px-6 md:py-5"
    >
      <h1 className="sr-only">{zh ? "代码块" : "Blocks"}</h1>

      <nav
        aria-label={zh ? "代码块分类" : "Block categories"}
        className="mb-6 flex flex-wrap items-center gap-1.5"
      >
        <TransitionLink
          href={href("/blocks")}
          prefetch={false}
          scroll={false}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-all duration-150 hover:scale-[0.97] active:scale-[0.94]",
            !initialCategory
              ? "bg-foreground text-background"
              : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]",
          )}
        >
          {zh ? "全部" : "All"}
        </TransitionLink>
        {BLOCK_CATEGORIES.map((category) => {
          const active = initialCategory === category.slug;
          return (
            <TransitionLink
              key={category.slug}
              href={href(active ? "/blocks" : `/blocks/${category.slug}`)}
              prefetch={false}
              scroll={false}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-all duration-150 hover:scale-[0.97] active:scale-[0.94]",
                active
                  ? "bg-foreground text-background"
                  : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]",
              )}
            >
              <span>{category.label[lang]}</span>
              {active && <X className="size-3 opacity-80" />}
            </TransitionLink>
          );
        })}
      </nav>

      <div className="columns-1 gap-4 @[38rem]:columns-2 @[64rem]:columns-3">
        {filteredBlocks.map((block) => (
          <BlockMasonryCard
            key={block.id}
            block={block}
            isPlaying={playingId === block.id}
            onTogglePlay={() =>
              setPlayingId((current) =>
                current === block.id ? null : block.id,
              )
            }
            onStopPlay={() => setPlayingId(null)}
          />
        ))}
      </div>

      {!filteredBlocks.length && (
        <p
          role="status"
          className="py-12 text-center text-sm text-muted-foreground"
        >
          {zh ? "没有匹配的代码块" : "No matching blocks."}
        </p>
      )}
    </CatalogPageTransition>
  );
}
