"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Play, Square } from "lucide-react";
import { Squircle } from "@squircle-js/react";
import {
  SyntheticCursorOverlay,
  isInteractiveTarget,
} from "@/components/catalog/DemoPlayer";
import type { ComponentItem } from "@/lib/components";
import { componentSlug } from "@/lib/components";
import { cn } from "@/lib/utils";
import LiveComponentPreview from "@/components/demos/LiveComponentPreview";
import { useI18n } from "@/components/i18n/I18nProvider";
import { playSound } from "@/lib/sounds";

const ArrowIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    aria-hidden="true"
  >
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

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
  const stageRef = useRef<HTMLDivElement>(null);
  const { lang, href } = useI18n();
  const zh = lang === "zh";
  const slug = componentSlug(item.href);

  return (
    <div
      className={cn(
        "group relative drop-shadow-[0_1px_2px_rgba(0,0,0,0.04)] drop-shadow-[0_4px_14px_rgba(0,0,0,0.05)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]",
        large && "lg:h-full",
        className,
      )}
    >
      <Squircle asChild cornerRadius={28} cornerSmoothing={1}>
        <div
          className={cn(
            "relative flex size-full flex-col bg-[#F5F5F7] p-2 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.04)] transition-colors duration-200 ease-out dark:bg-[#121212] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)] dark:hover:bg-muted",
            large && "lg:h-full",
          )}
        >
          <Squircle asChild cornerRadius={20} cornerSmoothing={1}>
            <div
              ref={stageRef}
              onClick={(event) => {
                if (isInteractiveTarget(event.target)) return;
              }}
              className={cn(
                "relative aspect-4/3 w-full overflow-hidden bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] dark:bg-neutral-950 dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]",
                large && "lg:aspect-auto lg:flex-1",
              )}
            >
              <LiveComponentPreview slug={slug} compact />

              <SyntheticCursorOverlay
                containerRef={stageRef}
                playing={playing}
                seed={slug}
                onStop={() => setPlaying(false)}
              />

              <button
                type="button"
                data-chrome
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
                className={cn(
                  "absolute bottom-2.5 right-2.5 z-30 grid size-8 cursor-pointer place-items-center rounded-full bg-background/95 text-foreground shadow-xs backdrop-blur-md transition-all duration-150 hover:scale-95 active:scale-90",
                  playing
                    ? "bg-foreground text-background opacity-100"
                    : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
                )}
              >
                {playing ? (
                  <Square className="size-3 fill-current" />
                ) : (
                  <Play className="size-3.5 translate-x-[0.5px] fill-current" />
                )}
              </button>
            </div>
          </Squircle>

          <div className="flex items-center justify-between gap-3 px-3 pb-1 pt-2">
            <div className="min-w-0">
              <h3 className="card-title flex items-center gap-2">
                <Link
                  href={href(item.href)}
                  prefetch={false}
                  className="outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.name}
                </Link>
              </h3>
            </div>
            <Link
              href={href(item.href)}
              aria-label={item.name}
              className="flex shrink-0 items-center justify-center text-accent-foreground"
            >
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </Squircle>
    </div>
  );
}
