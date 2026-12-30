"use client";

import {
  Activity,
  Suspense,
  startTransition,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { Play, SlidersHorizontal, Square } from "lucide-react";
import Loading from "@/components/Loading";
import { useI18n } from "@/components/i18n/I18nProvider";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import { TransitionLink, useRouteTransition } from "./RouteTransition";

const SyntheticCursorOverlay = dynamic(
  () => import("./DemoPlayer").then((mod) => mod.SyntheticCursorOverlay),
  { ssr: false },
);

function pickBySeed<T>(seed: string, choices: readonly T[]) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return choices[Math.abs(hash) % choices.length];
}

function isInteractiveTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      "button, a, input, select, textarea, label, [data-interactive], [role='button'], [role='switch'], [role='tab'], [role='radio'], [role='slider'], [role='checkbox'], [contenteditable='true']",
    ),
  );
}

const heights = {
  component: ["h-[340px]", "h-[260px]", "h-[300px]", "h-[250px]", "h-[320px]", "h-[280px]"],
  block: ["h-[360px]", "h-[290px]", "h-[330px]", "h-[270px]", "h-[350px]"],
};

type VisibilityHandler = (isIntersecting: boolean) => void;

const visibilityHandlers = new WeakMap<Element, VisibilityHandler>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver() {
  if (sharedObserver || typeof IntersectionObserver === "undefined") {
    return sharedObserver;
  }
  sharedObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        visibilityHandlers.get(entry.target)?.(entry.isIntersecting);
      }
    },
    { rootMargin: "120px 0px" },
  );
  return sharedObserver;
}

const mountQueue: Array<() => void> = [];
let mountRaf = 0;

function flushMountQueue() {
  mountRaf = 0;
  let budget = 2;
  while (budget > 0 && mountQueue.length > 0) {
    const task = mountQueue.shift();
    if (task) {
      task();
      budget--;
    }
  }
  if (mountQueue.length > 0) {
    mountRaf = requestAnimationFrame(flushMountQueue);
  }
}

function enqueueMount(task: () => void) {
  mountQueue.push(task);
  if (!mountRaf) mountRaf = requestAnimationFrame(flushMountQueue);
  return () => {
    const index = mountQueue.indexOf(task);
    if (index !== -1) mountQueue.splice(index, 1);
  };
}

type PreviewCardProps = {
  variant: "featured" | "component" | "block";
  id: string;
  title: string;
  path: string;
  playing: boolean;
  pauseOffscreen?: boolean;
  onPlayingChange: (playing: boolean) => void;
  className?: string;
  children: ReactNode;
};

export default function PreviewCard({
  variant,
  id,
  title,
  path,
  playing,
  pauseOffscreen = false,
  onPlayingChange,
  className,
  children,
}: PreviewCardProps) {
  const { lang, href } = useI18n();
  const zh = lang === "zh";
  const { navigate, activeKey, isTransitioning } = useRouteTransition();
  const cardRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"queued" | "visible" | "hidden" | null>(null);
  const key = `${variant === "block" ? "block" : "component"}:${id}`;
  const returning = isTransitioning && activeKey === key;
  const url = href(path);

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;
    const observer = getSharedObserver();
    if (!observer) return enqueueMount(() => setMode("visible"));

    let cancelPending: (() => void) | undefined;
    visibilityHandlers.set(node, (visible) => {
      cancelPending?.();
      cancelPending = undefined;
      if (visible) {
        setMode((current) => current ?? "queued");
        cancelPending = enqueueMount(() => {
          cancelPending = undefined;
          startTransition(() => setMode("visible"));
        });
      } else {
        startTransition(() => {
          setMode((current) =>
            variant === "block" && current && current !== "queued" ? "hidden" : null,
          );
        });
      }
    });
    observer.observe(node);
    return () => {
      cancelPending?.();
      visibilityHandlers.delete(node);
      observer.unobserve(node);
    };
  }, [variant]);

  return (
    <div
      ref={cardRef}
      data-vt-card={key}
      style={returning ? { viewTransitionName: "vt-card" } : undefined}
      onClick={(event) => {
        if (isInteractiveTarget(event.target)) return;
        playSound("softTap", { volume: 0.45 });
        navigate(url, { key });
      }}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-[28px] bg-[color-mix(in_srgb,var(--foreground)_4.5%,var(--background))] transition-all duration-150 dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))]",
        variant === "featured"
          ? "aspect-4/3 w-full"
          : ["mb-4 break-inside-avoid", pickBySeed(id, heights[variant])],
        className,
      )}
    >
      <div className="absolute inset-0 cursor-auto overflow-hidden">
        {mode === "queued" ? (
          <Loading />
        ) : mode && (
          <Suspense fallback={<Loading />}>
            {pauseOffscreen ? <Activity mode={mode}>{children}</Activity> : children}
          </Suspense>
        )}
      </div>
      {playing && mode === "visible" && (
        <SyntheticCursorOverlay
          containerRef={cardRef}
          playing
          seed={id}
          onStop={() => onPlayingChange(false)}
        />
      )}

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
          href={url}
          prefetch={false}
          transitionKey={key}
          onClick={(event) => {
            event.stopPropagation();
            playSound("softTap", { volume: 0.45 });
          }}
          className="pointer-events-auto inline-flex h-9 max-w-[60%] items-center rounded-full bg-background/95 px-4 text-xs font-medium text-foreground shadow-xs backdrop-blur-md transition-transform hover:scale-[0.98] active:scale-95"
        >
          <span className="truncate">{title}</span>
        </TransitionLink>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            aria-pressed={playing}
            onClick={(event) => {
              event.stopPropagation();
              playSound(playing ? "close" : "pop", { volume: variant === "featured" ? 0.45 : 0.5 });
              onPlayingChange(!playing);
            }}
            aria-label={
              playing
                ? zh
                  ? `停止演示 ${title}`
                  : `Stop ${title} demonstration`
                : zh
                  ? `自动演示 ${title}`
                  : `Show me how ${title} works`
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
            href={url}
            prefetch={false}
            transitionKey={key}
            onClick={(event) => {
              event.stopPropagation();
              playSound("softTap", { volume: 0.45 });
            }}
            aria-label={zh ? `打开 ${title} 详情` : `Open ${title}`}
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
