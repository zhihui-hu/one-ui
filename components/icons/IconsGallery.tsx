"use client";

import { useMemo, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { CatalogPageTransition } from "@/components/catalog/CatalogStage";
import {
  TransitionLink,
  useRouteTransition,
} from "@/components/catalog/RouteTransition";
import { useI18n } from "@/components/i18n/I18nProvider";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";
import { cn } from "@/lib/utils";
import {
  ICON_CATEGORY_LIST,
  ICONS,
  formatIconSnippet,
  type CategoryFilter,
} from "./catalog";

export default function IconsGallery({
  initialCategory = "all",
}: {
  initialCategory?: CategoryFilter;
}) {
  const { lang, href } = useI18n();
  const isZh = lang === "zh";
  const { activeKey, isTransitioning } = useRouteTransition();

  const [copiedName, setCopiedName] = useState<string | null>(null);
  const { copied, copy } = useClipboard(1400);

  const category = initialCategory;
  const currentCategory = ICON_CATEGORY_LIST.find((item) => item.id === category);

  const filteredIcons = useMemo(() => {
    if (category === "all") return ICONS;
    return ICONS.filter((icon) => icon.category === category);
  }, [category]);

  const quickCopy = async (event: React.MouseEvent, name: string) => {
    event.preventDefault();
    event.stopPropagation();
    const snippet = formatIconSnippet(name, "jsx", 20, 2);
    if (await copy(snippet)) {
      playSound("copy", { volume: 0.5 });
      setCopiedName(name);
    }
  };

  return (
    <CatalogPageTransition
      pageKey={`icons-${category}`}
      className="@container mx-auto w-full max-w-6xl px-3 py-4 md:px-6 md:py-5"
    >
      <h1 className="sr-only">
        {category === "all"
          ? isZh
            ? "图标"
            : "Icons"
          : isZh
            ? currentCategory?.zh
            : currentCategory?.en}
      </h1>

      <nav
        aria-label={isZh ? "图标分类" : "Icon categories"}
        className="mb-6 flex flex-wrap items-center gap-1.5"
      >
        {ICON_CATEGORY_LIST.map((item) => {
          const active = item.id === category;
          const targetHref =
            item.id === "all" || active ? "/icons" : `/icons/${item.id}`;
          return (
            <TransitionLink
              key={item.id}
              href={href(targetHref)}
              prefetch={false}
              scroll={false}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-all duration-150 hover:scale-[0.97] active:scale-[0.94]",
                active
                  ? "bg-foreground text-background"
                  : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]",
              )}
            >
              <span>{isZh ? item.zh : item.en}</span>
              {active && item.id !== "all" && <X className="size-3 opacity-80" />}
            </TransitionLink>
          );
        })}
      </nav>

      {filteredIcons.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {filteredIcons.map((entry) => {
            const Icon = entry.component;
            const vtKey = `icon:${entry.name}`;
            const returning = isTransitioning && activeKey === vtKey;
            const isCopied = copied && copiedName === entry.name;

            return (
              <TransitionLink
                key={entry.name}
                href={href(`/icons/${entry.category}/${entry.name}`)}
                prefetch={false}
                transitionKey={vtKey}
                onClick={() => playSound("softTap", { volume: 0.45 })}
                data-vt-card={vtKey}
                style={returning ? { viewTransitionName: "vt-card" } : undefined}
                aria-label={
                  isZh ? `打开 ${entry.name} 详情` : `Open ${entry.name}`
                }
                className="group relative flex h-32 cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-[24px] bg-[color-mix(in_srgb,var(--foreground)_4.5%,var(--background))] px-3 outline-none transition-transform duration-150 hover:scale-[0.985] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))]"
              >
                <span
                  data-vt-hero={vtKey}
                  style={returning ? { viewTransitionName: "vt-hero" } : undefined}
                  className="flex size-11 items-center justify-center rounded-xl text-foreground"
                >
                  <Icon size={24} strokeWidth={1.9} />
                </span>

                <span className="max-w-full truncate font-mono text-[11px] font-medium text-muted-foreground group-hover:text-foreground">
                  {entry.name}
                </span>

                <button
                  type="button"
                  onClick={(event) => void quickCopy(event, entry.name)}
                  aria-label={
                    isZh ? `快速复制 ${entry.name}` : `Quick copy ${entry.name}`
                  }
                  className="absolute right-2.5 top-2.5 grid size-7 cursor-pointer place-items-center rounded-full bg-background/95 text-muted-foreground opacity-0 shadow-xs transition-all duration-150 hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100"
                >
                  {isCopied ? (
                    <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </TransitionLink>
            );
          })}
        </div>
      ) : (
        <p
          role="status"
          className="py-12 text-center text-sm text-muted-foreground"
        >
          {isZh ? "未找到匹配的图标" : "No matching icons."}
        </p>
      )}
    </CatalogPageTransition>
  );
}
