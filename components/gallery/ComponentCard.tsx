"use client";

import { useState } from "react";
import Link from "next/link";
import { Squircle } from "@squircle-js/react";
import type { ComponentItem } from "@/lib/components";
import { componentSlug } from "@/lib/components";
import { cn } from "@/lib/utils";
import { BaseComponentDemo, hasBaseDemo } from "@/components/demos/base";
import Showcase from "@/components/demos/Showcase";
import { hasShowcase } from "@/lib/showcase";
import { AgentDemo } from "@/components/demos/agent";
import { isAgentSlug } from "@/lib/agent-components";
import PreviewFallback from "./PreviewFallback";
import PreviewVideo from "./PreviewVideo";
import { useI18n } from "@/components/i18n/I18nProvider";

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
  autoPlay = false,
  className,
}: {
  item: ComponentItem;
  large?: boolean;
  autoPlay?: boolean;
  className?: string;
}) {
  const [active, setActive] = useState(false);
  const { m, href } = useI18n();
  const slug = componentSlug(item.href);
  const hasLivePreview = !item.preview && hasBaseDemo(slug);

  return (
    <div
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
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
              className={cn(
                "relative aspect-4/3 w-full overflow-hidden bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] dark:bg-neutral-950 dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]",
                large && "lg:aspect-auto lg:flex-1",
              )}
            >
              {item.preview ? (
                <PreviewVideo
                  src={item.preview}
                  scale={item.previewScale}
                  playing={active}
                  autoPlay={autoPlay}
                />
              ) : hasShowcase(slug) ? (
                <Showcase slug={slug} compact />
              ) : isAgentSlug(slug) ? (
                <AgentDemo slug={slug} compact />
              ) : hasLivePreview ? (
                <div
                  aria-hidden="true"
                  inert
                  className="pointer-events-none flex h-full w-full items-center justify-center overflow-hidden bg-white p-3 select-none dark:bg-neutral-950"
                >
                  <div className={cn(
                    "flex shrink-0 items-center justify-center motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
                    slug === "field"
                      ? "size-[245%] scale-[0.4] group-hover:scale-[0.42]"
                      : "size-[135%] scale-[0.74] group-hover:scale-[0.78]",
                  )}>
                    <BaseComponentDemo slug={slug} />
                  </div>
                </div>
              ) : (
                <PreviewFallback />
              )}
            </div>
          </Squircle>

          <div className="flex items-center justify-between gap-3 px-3 pb-1 pt-2">
            <div className="min-w-0">
              <h3 className="card-title flex items-center gap-2">
                <Link
                  href={href(item.href)}
                  prefetch={active ? null : false}
                  onFocus={() => setActive(true)}
                  onBlur={() => setActive(false)}
                  className="outline-none after:absolute after:inset-0 after:rounded-[28px] focus-visible:after:ring-2 focus-visible:after:ring-ring"
                >
                  {item.name}
                </Link>
                {item.isNew && (
                  <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-accent-foreground">
                    {m.common.new}
                  </span>
                )}
              </h3>
            </div>
            <span className="flex shrink-0 items-center justify-center text-accent-foreground">
              <ArrowIcon />
            </span>
          </div>
        </div>
      </Squircle>
    </div>
  );
}
