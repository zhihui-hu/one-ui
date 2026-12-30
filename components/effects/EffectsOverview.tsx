"use client";

import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { ArrowUpRight } from "lucide-react";
import CategoryNav from "@/components/catalog/CategoryNav";
import { CatalogPageTransition } from "@/components/catalog/CatalogStage";
import {
  TransitionLink,
  useRouteTransition,
} from "@/components/catalog/RouteTransition";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  VisualEffect,
  type VisualEffectProps,
} from "@/components/ui/visual-effect";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import {
  EFFECT_CATALOG,
  EFFECT_CATEGORIES,
  type EffectArtwork,
  type EffectCategory,
  type EffectMeta,
} from "./catalog";

type VisualEffectWithArtwork = ComponentType<
  VisualEffectProps & { artwork?: EffectArtwork }
>;
const EffectCanvas = VisualEffect as VisualEffectWithArtwork;

function EffectPreviewCard({ item }: { item: EffectMeta }) {
  const { lang, href } = useI18n();
  const zh = lang === "zh";
  const { activeKey, isTransitioning } = useRouteTransition();
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: "160px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const vtKey = `effect:${item.slug}`;
  const returning = isTransitioning && activeKey === vtKey;
  const title = item.label[lang];

  return (
    <article
      ref={hostRef}
      data-vt-card={vtKey}
      style={returning ? { viewTransitionName: "vt-card" } : undefined}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[30px] [corner-shape:squircle]",
        "bg-[color-mix(in_srgb,var(--foreground)_4.5%,var(--background))] p-2.5",
        "ring-1 ring-black/[0.04] transition-all duration-200",
        "hover:ring-black/[0.1] hover:shadow-[0_14px_34px_-22px_rgba(0,0,0,0.28)]",
        "dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))] dark:ring-white/[0.06] dark:hover:ring-white/[0.14]",
      )}
    >
      <div
        data-vt-hero={vtKey}
        style={returning ? { viewTransitionName: "vt-hero" } : undefined}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-[#101114] [corner-shape:squircle]"
      >
        {inView ? (
          <EffectCanvas
            effect={item.slug}
            speed={item.defaults.speed}
            intensity={item.defaults.intensity}
            text={item.defaults.text}
            artwork={item.defaults.artwork}
            aria-label={zh ? `${title} 实时预览，点击交互` : `${title} live preview, click to interact`}
            className="size-full rounded-none"
          />
        ) : (
          <div
            aria-hidden="true"
            className="size-full bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.06),transparent_68%)]"
          />
        )}

        <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 inline-flex items-center rounded-full border border-white/[0.12] bg-black/45 px-2.5 py-1 text-[10px] font-medium tracking-wide text-white/90 backdrop-blur-md">
          {item.categoryLabel[lang]}
        </span>

        <TransitionLink
          href={href(item.path)}
          prefetch={false}
          transitionKey={vtKey}
          onClick={() => playSound("softTap", { volume: 0.45 })}
          aria-label={zh ? `打开 ${title} 详情` : `Open ${title} details`}
          className="absolute right-2.5 top-2.5 z-10 grid size-8 place-items-center rounded-full border border-white/[0.14] bg-black/45 text-white/90 opacity-0 backdrop-blur-md transition-all duration-150 hover:scale-95 hover:bg-black/65 active:scale-90 group-hover:opacity-100 group-focus-within:opacity-100"
        >
          <ArrowUpRight className="size-3.5" />
        </TransitionLink>
      </div>

      <TransitionLink
        href={href(item.path)}
        prefetch={false}
        transitionKey={vtKey}
        onClick={() => playSound("softTap", { volume: 0.45 })}
        className="flex items-start justify-between gap-3 px-2.5 pb-2 pt-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-2xl"
      >
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-runde text-[15px] font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {item.description[lang]}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-foreground/[0.05] text-muted-foreground transition-all duration-150 group-hover:bg-foreground group-hover:text-background dark:bg-white/[0.07]"
        >
          <ArrowUpRight className="size-3.5" />
        </span>
      </TransitionLink>
    </article>
  );
}

export default function EffectsOverview({
  initialCategory,
}: {
  initialCategory?: EffectCategory;
}) {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [category, setCategory] = useState<EffectCategory | undefined>(
    initialCategory,
  );

  const items = useMemo(() => {
    if (!category) return EFFECT_CATALOG;
    return EFFECT_CATALOG.filter((item) => item.category === category);
  }, [category]);

  return (
    <CatalogPageTransition
      pageKey={`effects-${category ?? "all"}`}
      className="@container mx-auto w-full max-w-6xl px-3 py-4 md:px-6 md:py-5"
    >
      <h1 className="sr-only">{zh ? "交互动效" : "Visual Effects"}</h1>

      <CategoryNav<EffectCategory>
        label={zh ? "动效分类" : "Effect categories"}
        categories={EFFECT_CATEGORIES.map(({ slug, label, count }) => ({
          id: slug,
          label: `${label[lang]} · ${count}`,
        }))}
        selected={category}
        onSelect={(next) => {
          playSound("tab", { volume: 0.45 });
          setCategory(next);
        }}
        className="mb-5"
      />

      <div className="grid grid-cols-1 gap-4 @[36rem]:grid-cols-2 @[62rem]:grid-cols-3">
        {items.map((item) => (
          <EffectPreviewCard key={item.slug} item={item} />
        ))}
      </div>

      {!items.length && (
        <p
          role="status"
          className="py-12 text-center text-sm text-muted-foreground"
        >
          {zh ? "没有匹配的动效" : "No matching effects."}
        </p>
      )}

      <p className="mt-6 text-xs text-muted-foreground">
        {zh
          ? "所有动效均由原生 Canvas 实时渲染，支持鼠标、触控与减弱动态效果偏好。"
          : "Rendered live on HTML Canvas with pointer, touch, and reduced-motion support."}
      </p>
    </CatalogPageTransition>
  );
}
