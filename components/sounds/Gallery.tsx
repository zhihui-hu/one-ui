"use client";

import { useCallback, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { CatalogPageTransition } from "@/components/catalog/CatalogStage";
import {
  TransitionLink,
  useRouteTransition,
} from "@/components/catalog/RouteTransition";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useGallerySettings } from "@/components/galleries/Settings";
import { playSound, type SoundName } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import {
  groups,
  library,
  soundCategories,
  soundPages,
  type SoundGroup,
} from "./catalog";
import SoundDetailStage from "./SoundDetailStage";
import SoundOrb from "./SoundOrb";

export default function Gallery({
  group,
  cue,
}: {
  group?: SoundGroup;
  cue?: SoundName;
}) {
  const { lang, href } = useI18n();
  const zh = lang === "zh";
  const { activeKey, isTransitioning } = useRouteTransition();
  const category = soundCategories.find((item) => item.slug === group);
  const key = group ?? "all";
  const { settings } = useGallerySettings();
  const [replayMap, setReplayMap] = useState<Partial<Record<SoundName, number>>>(
    {},
  );

  const matches = category?.items ?? soundPages;

  const audition = useCallback(
    (name: SoundName) => {
      setReplayMap((prev) => ({ ...prev, [name]: (prev[name] ?? 0) + 1 }));
      playSound(name, { ...settings, force: true });
    },
    [settings],
  );

  if (cue) {
    return (
      <SoundDetailStage
        name={cue}
        group={group}
        replay={replayMap[cue] ?? 0}
        onPlay={() => audition(cue)}
      />
    );
  }

  return (
    <CatalogPageTransition
      pageKey={`sounds-${key}`}
      className="@container mx-auto w-full max-w-6xl px-3 py-4 md:px-6 md:py-5"
    >
      <h1 className="sr-only">{zh ? "交互音效" : "UI Sound Effects"}</h1>

      <nav
        aria-label={zh ? "音效分类" : "Sound categories"}
        className="mb-5 flex flex-wrap items-center gap-1.5"
      >
        {[
          { slug: undefined, path: "/sounds", label: { en: "All", zh: "全部" } },
          ...soundCategories,
        ].map((item) => {
          const active = item.slug === group;
          return (
            <TransitionLink
              key={item.path}
              href={href(active && item.slug ? "/sounds" : item.path)}
              prefetch={false}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-all duration-150 hover:scale-[0.97] active:scale-[0.94]",
                active
                  ? "bg-foreground text-background"
                  : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]",
              )}
            >
              <span>{item.label[lang]}</span>
              {active && item.slug && <X className="size-3 opacity-80" />}
            </TransitionLink>
          );
        })}
      </nav>

      <div className="grid grid-cols-1 gap-3 @[28rem]:grid-cols-2 @[48rem]:grid-cols-3 @[68rem]:grid-cols-4">
        {matches.map(({ name, path, label: title }) => {
          const groupLabel = groups[library[name][0]][zh ? 1 : 0];
          const vtKey = `sound:${name}`;
          const returning = isTransitioning && activeKey === vtKey;
          return (
            <div
              key={name}
              data-vt-card={vtKey}
              style={returning ? { viewTransitionName: "vt-card" } : undefined}
              className="group relative grid min-h-[240px] place-items-center overflow-hidden rounded-[28px] bg-[color-mix(in_srgb,var(--foreground)_4.5%,var(--background))] p-6 transition-transform duration-150 active:scale-[0.985] dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))]"
            >
              <button
                type="button"
                onClick={() => audition(name)}
                aria-label={zh ? `试听 ${title.zh}` : `Play ${title.en}`}
                className="absolute inset-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              />

              <div
                data-vt-hero={vtKey}
                style={returning ? { viewTransitionName: "vt-hero" } : undefined}
                onClick={() => audition(name)}
                className="relative z-10 cursor-pointer"
              >
                <SoundOrb
                  name={name}
                  size={92}
                  replay={replayMap[name] ?? 0}
                  draggable
                />
              </div>

              <div className="pointer-events-none absolute inset-x-4 bottom-3.5 z-20 flex items-center justify-between gap-2 opacity-0 translate-y-1 transition-all duration-200 ease-[cubic-bezier(0.28,1.3,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <div className="min-w-0">
                  <span className="block truncate text-xs font-medium text-foreground">
                    {groupLabel}{" "}
                    <span className="font-normal text-muted-foreground">
                      {title[lang]}
                    </span>
                  </span>
                </div>
                <TransitionLink
                  href={href(path)}
                  prefetch={false}
                  transitionKey={vtKey}
                  onClick={() => audition(name)}
                  aria-label={
                    zh ? `打开 ${title.zh} 详情` : `Open ${title.en}`
                  }
                  className="pointer-events-auto grid size-8 shrink-0 place-items-center rounded-full bg-background/95 text-foreground shadow-xs transition-transform hover:scale-95 active:scale-90"
                >
                  <SlidersHorizontal className="size-3.5" />
                </TransitionLink>
              </div>
            </div>
          );
        })}
      </div>

      {!matches.length && (
        <p
          role="status"
          className="py-10 text-center text-sm text-muted-foreground"
        >
          {zh ? "没有匹配的声音" : "No sounds found."}
        </p>
      )}

      <p className="mt-6 text-xs text-muted-foreground">
        {zh
          ? "所有声音均由浏览器 Web Audio API 实时合成，无需下载音频文件。"
          : "Synthesized locally with the Web Audio API. No audio files are downloaded."}
      </p>
    </CatalogPageTransition>
  );
}
