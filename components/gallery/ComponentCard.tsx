"use client";

import { useRef, useState } from "react";
import { Play, SlidersHorizontal, Square } from "lucide-react";
import {
  SyntheticCursorOverlay,
  isInteractiveTarget,
} from "@/components/catalog/DemoPlayer";
import {
  TransitionLink,
  useRouteTransition,
} from "@/components/catalog/RouteTransition";
import type { ComponentItem } from "@/lib/components";
import { componentSlug } from "@/lib/components";
import { cn } from "@/lib/utils";
import LiveComponentPreview from "@/components/demos/LiveComponentPreview";
import { useI18n } from "@/components/i18n/I18nProvider";
import { playSound } from "@/lib/sounds";

export default function ComponentCard({
  item,
  large = false,
  className,
}: {
  item: ComponentItem;
  large?: boolean;
  autoPlay?: boolean;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const { lang, href } = useI18n();
  const zh = lang === "zh";
  const { navigate, activeKey, isTransitioning } = useRouteTransition();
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
        "group relative aspect-4/3 w-full cursor-pointer overflow-hidden rounded-[28px] bg-[color-mix(in_srgb,var(--foreground)_4.5%,var(--background))] transition-all duration-150 dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))]",
        large && "lg:aspect-auto lg:h-full",
        className,
      )}
    >
      {/* live component is directly interactive at all times */}
      <div className="absolute inset-0 cursor-auto overflow-hidden">
        <LiveComponentPreview slug={slug} compact />
      </div>

      {/* synthetic cursor demonstration */}
      <SyntheticCursorOverlay
        containerRef={cardRef}
        playing={playing}
        seed={slug}
        onStop={() => setPlaying(false)}
      />

      {/* hover-only bottom controls matching ComponentsGallery */}
      <div
        data-chrome
        className={cn(
          "pointer-events-none absolute inset-x-3.5 bottom-3.5 z-20 flex items-center justify-between gap-2 transition-all duration-200 ease-[cubic-bezier(0.28,1.3,0.36,1)]",
          playing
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
            aria-pressed={playing}
            onClick={(event) => {
              event.stopPropagation();
              playSound(playing ? "close" : "pop", { volume: 0.45 });
              setPlaying((v) => !v);
            }}
            aria-label={
              playing
                ? zh
                  ? `停止演示 ${item.name}`
                  : `Stop ${item.name} demo`
                : zh
                  ? `自动演示 ${item.name}`
                  : `Demonstrate ${item.name}`
            }
            title={
              playing
                ? zh
                  ? "停止演示"
                  : "Stop demonstration"
                : zh
                  ? "演示交互"
                  : "Show me how"
            }
            className={cn(
              "grid size-9 cursor-pointer place-items-center rounded-full bg-background/95 text-foreground shadow-xs backdrop-blur-md transition-transform hover:scale-95 active:scale-90",
              playing && "bg-foreground text-background",
            )}
          >
            {playing ? (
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
