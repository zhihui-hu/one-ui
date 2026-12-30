"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioLines,
  BookOpen,
  Box,
  ChevronRight,
  Download,
  HeartHandshake,
  History,
  LayoutGrid,
  Palette,
  PanelsTopLeft,
  Shapes,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { effectPages as EffectPages } from "@/components/effects/catalog";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { soundCategories as SoundCategories } from "@/components/sounds/catalog";
import type {
  BlockCategoryMeta,
  DocsModule,
  IconCategoryMeta,
} from "@/lib/catalog-modules";
import type {
  ComponentItem,
  localizeSections as LocalizeSections,
} from "@/lib/components";
import type { BlockId } from "@/lib/blocks";
import { DOC_TOPICS, GUIDE_PATHS } from "@/lib/guide-pages";
import { splitLocale } from "@/lib/i18n/config";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import { SCROLL_FADE, SCROLL_SELECTOR } from "./SidebarScroll";

type SidebarIconsModule = {
  blockIcons: Record<BlockId, LucideIcon>;
  componentIcons: Partial<Record<string, LucideIcon>>;
};

type IconClassifierModule = {
  classifyIconScenario: (pack: string, name: string) => string;
  isIconPack: (value: string) => boolean;
};

let cachedIcons: SidebarIconsModule | null = null;
let cachedBlocks: readonly BlockCategoryMeta[] | null = null;
let cachedIconCategories: readonly IconCategoryMeta[] | null = null;
let cachedTotalUnifiedIcons: number | null = null;
let cachedSounds: typeof SoundCategories | null = null;
let cachedEffects: typeof EffectPages | null = null;
let cachedLocalizeSections: typeof LocalizeSections | null = null;
let cachedIconClassifier: IconClassifierModule | null = null;

function resolveDocsModule(pathname: string): DocsModule {
  if (
    pathname === "/docs" ||
    pathname.startsWith("/docs/") ||
    pathname === "/mcp" ||
    pathname === "/changelog" ||
    pathname === "/sponsors"
  ) {
    return "docs";
  }
  if (pathname === "/blocks" || pathname.startsWith("/blocks/")) {
    return "blocks";
  }
  if (pathname === "/icons" || pathname.startsWith("/icons/")) {
    return "icons";
  }
  if (pathname === "/sounds" || pathname.startsWith("/sounds/")) {
    return "sounds";
  }
  if (pathname === "/effects" || pathname.startsWith("/effects/")) {
    return "effects";
  }
  return "components";
}

function componentSlug(href: string): string {
  return href.slice(href.lastIndexOf("/") + 1);
}

const ROW_CLASS =
  "nav-text flex min-h-8 items-center gap-2 rounded-lg px-2 py-1 text-sidebar-foreground motion-safe:transition-colors hover:bg-sidebar-accent/65 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sidebar-ring focus-visible:outline-none md:min-h-7.5";

const ICON_CLASS = "size-4 shrink-0 text-sidebar-primary";
const ACTIVE_ROW = "bg-sidebar-accent font-medium hover:bg-sidebar-accent";
const GROUP_LABEL = "group-label px-2 pb-1 text-sidebar-foreground/65";
const DOC_ICONS = {
  introduction: BookOpen,
  installation: Download,
  building: PanelsTopLeft,
  theming: Palette,
};

const SidebarGroup = ({
  label,
  items,
  activeHref,
  componentIcons,
  onNavigate,
}: {
  label: string;
  items: (Pick<ComponentItem, "href" | "name"> & { Icon?: LucideIcon })[];
  activeHref: string;
  componentIcons?: Partial<Record<string, LucideIcon>>;
  onNavigate?: () => void;
}) => {
  const { href } = useI18n();
  const listRef = useRef<HTMLUListElement>(null);
  const [intentHref, setIntentHref] = useState<string>();

  // reveals the active row when landing straight on a page whose entry sits off-screen
  useEffect(() => {
    const item = listRef.current?.querySelector('[aria-current="page"]');
    const scroller = item?.closest<HTMLElement>(SCROLL_SELECTOR);
    if (!item || !scroller) return;

    const group = item.closest("details");
    if (group) group.open = true;
    const itemBox = item.getBoundingClientRect();
    const scrollBox = scroller.getBoundingClientRect();
    const above = itemBox.top - (scrollBox.top + SCROLL_FADE);
    const below = itemBox.bottom - (scrollBox.bottom - SCROLL_FADE);

    if (above < 0) scroller.scrollTop += above;
    else if (below > 0) scroller.scrollTop += below;
  }, [activeHref]);

  return (
    <details open className="group/section">
      <summary className="group-label flex min-h-7 cursor-pointer list-none items-center gap-1.5 rounded-lg px-2 text-sidebar-foreground/70 hover:bg-sidebar-accent/60 focus-visible:outline-2 focus-visible:outline-sidebar-ring [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="font-mono text-[11px] tracking-normal tabular-nums">{items.length}</span>
        <ChevronRight aria-hidden className="size-3.5 group-open/section:rotate-90 motion-safe:transition-transform" />
      </summary>
      <ul ref={listRef} className="flex flex-col gap-px">
        {items.map((item) => {
          const isActive = item.href === activeHref;
          const Icon = item.Icon ?? componentIcons?.[componentSlug(item.href)] ?? Box;

          return (
            <li key={item.href}>
              <Link
                href={href(item.href)}
                prefetch={intentHref === item.href ? null : false}
                onClick={() => {
                  if (!isActive) playSound("softTap", { volume: 0.45 });
                  onNavigate?.();
                }}
                onMouseEnter={() => setIntentHref(item.href)}
                onFocus={() => setIntentHref(item.href)}
                aria-current={isActive ? "page" : undefined}
                className={cn(ROW_CLASS, isActive && ACTIVE_ROW)}
              >
                <Icon aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </details>
  );
};

const SidebarNav = ({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
}) => {
  const pathname = splitLocale(usePathname()).path;
  const { m, lang, href } = useI18n();
  const isZh = lang === "zh";
  const activeModule = resolveDocsModule(pathname);
  const navRef = useRef<HTMLElement>(null);

  const [iconsMod, setIconsMod] = useState<SidebarIconsModule | null>(() => cachedIcons);
  const [blockCategories, setBlockCategories] = useState<readonly BlockCategoryMeta[] | null>(
    () => cachedBlocks,
  );
  const [iconCategories, setIconCategories] = useState<readonly IconCategoryMeta[] | null>(
    () => cachedIconCategories,
  );
  const [totalUnifiedIcons, setTotalUnifiedIcons] = useState<number | null>(
    () => cachedTotalUnifiedIcons,
  );
  const [sounds, setSounds] = useState<typeof SoundCategories | null>(() => cachedSounds);
  const [effects, setEffects] = useState<typeof EffectPages | null>(() => cachedEffects);
  const [localizeFn, setLocalizeFn] = useState<typeof LocalizeSections | null>(
    () => cachedLocalizeSections,
  );
  const [iconClassifier, setIconClassifier] = useState<IconClassifierModule | null>(
    () => cachedIconClassifier,
  );

  const isIconDetail =
    activeModule === "icons" &&
    pathname.startsWith("/icons/") &&
    pathname.slice("/icons/".length).split("/").length === 2;

  useEffect(() => {
    let cancelled = false;

    if ((activeModule === "blocks" || activeModule === "components") && !cachedIcons) {
      void import("./icons").then((mod) => {
        cachedIcons = { blockIcons: mod.blockIcons, componentIcons: mod.componentIcons };
        if (!cancelled) setIconsMod(cachedIcons);
      });
    }

    if (activeModule === "blocks" && !cachedBlocks) {
      void import("@/lib/catalog-modules").then((mod) => {
        cachedBlocks = mod.BLOCK_CATEGORIES;
        cachedIconCategories = mod.ICON_CATEGORIES;
        cachedTotalUnifiedIcons = mod.TOTAL_UNIFIED_ICONS;
        if (!cancelled) setBlockCategories(cachedBlocks);
      });
    }

    if (activeModule === "icons" && !cachedIconCategories) {
      void import("@/lib/catalog-modules").then((mod) => {
        cachedBlocks = mod.BLOCK_CATEGORIES;
        cachedIconCategories = mod.ICON_CATEGORIES;
        cachedTotalUnifiedIcons = mod.TOTAL_UNIFIED_ICONS;
        if (!cancelled) {
          setIconCategories(cachedIconCategories);
          setTotalUnifiedIcons(cachedTotalUnifiedIcons);
        }
      });
    }

    if (isIconDetail && !cachedIconClassifier) {
      void Promise.all([
        import("@/lib/icon-classifier"),
        import("@/components/icons/packs"),
      ]).then(([classifierMod, packsMod]) => {
        cachedIconClassifier = {
          classifyIconScenario: classifierMod.classifyIconScenario,
          isIconPack: packsMod.isIconPack,
        };
        if (!cancelled) setIconClassifier(cachedIconClassifier);
      });
    }

    if (activeModule === "sounds" && !cachedSounds) {
      void import("@/components/sounds/catalog").then((mod) => {
        cachedSounds = mod.soundCategories;
        if (!cancelled) setSounds(cachedSounds);
      });
    }

    if (activeModule === "effects" && !cachedEffects) {
      void import("@/components/effects/catalog").then((mod) => {
        cachedEffects = mod.effectPages;
        if (!cancelled) setEffects(cachedEffects);
      });
    }

    if (activeModule === "components" && !cachedLocalizeSections) {
      void import("@/lib/components").then((mod) => {
        cachedLocalizeSections = mod.localizeSections;
        if (!cancelled) setLocalizeFn(() => cachedLocalizeSections);
      });
    }

    return () => {
      cancelled = true;
    };
  }, [activeModule, isIconDetail]);

  const groups = useMemo(
    () => (localizeFn ? localizeFn(m.components) : []),
    [localizeFn, m.components],
  );

  const siteGroups = [
    {
      label: m.guides.getStarted,
      links: [
        ...DOC_TOPICS.map((topic) => ({
          path: GUIDE_PATHS[topic],
          label: m.guides.pages[topic].title,
          Icon: DOC_ICONS[topic],
        })),
        { path: "/mcp", label: m.common.nav.ai, Icon: Sparkles },
      ],
    },
    {
      label: m.guides.resources,
      links: [
        { path: GUIDE_PATHS.changelog, label: m.common.nav.changelog, Icon: History },
        { path: GUIDE_PATHS.sponsors, label: m.common.nav.sponsors, Icon: HeartHandshake },
      ],
    },
  ];

  useEffect(() => {
    if (
      pathname.startsWith("/components/") ||
      pathname.startsWith("/blocks/") ||
      pathname.startsWith("/icons/") ||
      pathname.startsWith("/sounds/") ||
      pathname.startsWith("/effects/")
    ) return;
    navRef.current?.closest<HTMLElement>(SCROLL_SELECTOR)?.scrollTo({ top: 0 });
  }, [pathname]);

  const detailParts =
    activeModule === "icons" && pathname.startsWith("/icons/")
      ? pathname.slice("/icons/".length).split("/")
      : [];
  const detailScenario =
    iconClassifier &&
    detailParts.length === 2 &&
    iconClassifier.isIconPack(detailParts[0])
      ? iconClassifier.classifyIconScenario(detailParts[0], detailParts[1])
      : null;

  return (
    <nav
      ref={navRef}
      aria-label={m.guides.contents}
      data-slot="sidebar-nav"
      className={cn("flex flex-col gap-2.5", className)}
    >
      {activeModule === "docs" ? (
        siteGroups.map(({ label, links }) => (
          <div key={label}>
            <p className={GROUP_LABEL}>{label}</p>
            <ul className="flex flex-col gap-px">
              {links.map(({ path, label, Icon }) => (
                <li key={path}>
                  <Link
                    href={href(path)}
                    onClick={() => {
                      if (pathname !== path) playSound("softTap", { volume: 0.45 });
                      onNavigate?.();
                    }}
                    aria-current={pathname === path ? "page" : undefined}
                    className={cn(ROW_CLASS, pathname === path && ACTIVE_ROW)}
                  >
                    <Icon aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : activeModule === "blocks" ? (
        <>
          <div>
            <p className={GROUP_LABEL}>{isZh ? "概览" : "Overview"}</p>
            <Link
              href={href("/blocks")}
              onClick={() => {
                if (pathname !== "/blocks") playSound("softTap", { volume: 0.45 });
                onNavigate?.();
              }}
              aria-current={pathname === "/blocks" ? "page" : undefined}
              className={cn(ROW_CLASS, pathname === "/blocks" && ACTIVE_ROW)}
            >
              <LayoutGrid aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
              <span className="min-w-0 flex-1 truncate">
                {isZh ? "全部代码块" : "All Blocks"}
              </span>
            </Link>
          </div>
          {blockCategories?.map(({ slug, label, items }) => (
            <SidebarGroup
              key={slug}
              label={label[lang]}
              items={items.map((item) => ({
                href: item.href,
                name: item.label[lang],
                Icon: iconsMod?.blockIcons[item.id],
              }))}
              activeHref={pathname}
              onNavigate={onNavigate}
            />
          ))}
        </>
      ) : activeModule === "sounds" ? (
        <>
          <div>
            <p className={GROUP_LABEL}>{isZh ? "概览" : "Overview"}</p>
            <Link
              href={href("/sounds")}
              onClick={() => {
                if (pathname !== "/sounds") playSound("softTap", { volume: 0.45 });
                onNavigate?.();
              }}
              aria-current={pathname === "/sounds" ? "page" : undefined}
              className={cn(ROW_CLASS, pathname === "/sounds" && ACTIVE_ROW)}
            >
              <AudioLines aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
              <span className="min-w-0 flex-1 truncate">
                {isZh ? "全部音效" : "All Sounds"}
              </span>
            </Link>
          </div>
          {sounds?.map(({ slug, label, items }) => (
            <SidebarGroup
              key={slug}
              label={label[lang]}
              items={items.map((item) => ({
                href: item.path,
                name: item.label[lang],
                Icon: AudioLines,
              }))}
              activeHref={pathname}
              onNavigate={onNavigate}
            />
          ))}
        </>
      ) : activeModule === "effects" ? (
        <div>
          <p className={GROUP_LABEL}>{m.common.nav.effects}</p>
          <ul className="flex flex-col gap-px">
            {effects?.map((item, index) => {
              const isActive =
                pathname === item.path ||
                (pathname === "/effects" && index === 0);
              return (
                <li key={item.slug}>
                  <Link
                    href={href(item.path)}
                    prefetch={false}
                    onClick={() => {
                      if (!isActive) playSound("softTap", { volume: 0.45 });
                      onNavigate?.();
                    }}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(ROW_CLASS, isActive && ACTIVE_ROW)}
                  >
                    <Sparkles aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
                    <span className="min-w-0 flex-1 truncate">
                      {item.label[lang]}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : activeModule === "icons" ? (
        <>
          <div>
            <p className={GROUP_LABEL}>{isZh ? "概览" : "Overview"}</p>
            <Link
              href={href("/icons")}
              onClick={() => {
                if (pathname !== "/icons") playSound("softTap", { volume: 0.45 });
                onNavigate?.();
              }}
              aria-current={pathname === "/icons" ? "page" : undefined}
              className={cn(ROW_CLASS, pathname === "/icons" && ACTIVE_ROW)}
            >
              <Shapes aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
              <span className="min-w-0 flex-1 truncate">
                {isZh ? "全部图标" : "All Icons"}
              </span>
              {totalUnifiedIcons !== null && (
                <span className="font-mono text-[11px] tabular-nums text-sidebar-foreground/55">
                  {totalUnifiedIcons.toLocaleString()}
                </span>
              )}
            </Link>
          </div>

          {iconCategories && (
            <details open className="group/section">
              <summary className="group-label flex min-h-7 cursor-pointer list-none items-center gap-1.5 rounded-lg px-2 text-sidebar-foreground/70 hover:bg-sidebar-accent/60 focus-visible:outline-2 focus-visible:outline-sidebar-ring [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1 truncate">
                  {isZh ? "使用场景" : "By Scenario"}
                </span>
                <span className="font-mono text-[11px] tracking-normal tabular-nums">
                  {iconCategories.length}
                </span>
                <ChevronRight
                  aria-hidden
                  className="size-3.5 group-open/section:rotate-90 motion-safe:transition-transform"
                />
              </summary>
              <ul className="flex flex-col gap-px">
                {iconCategories.map(({ slug, href: catHref, label, Icon, count }) => {
                  const isActive =
                    pathname === catHref ||
                    pathname.startsWith(`${catHref}/`) ||
                    detailScenario === slug;
                  return (
                    <li key={slug}>
                      <Link
                        href={href(catHref)}
                        prefetch={false}
                        onClick={() => {
                          if (!isActive) playSound("softTap", { volume: 0.45 });
                          onNavigate?.();
                        }}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(ROW_CLASS, isActive && ACTIVE_ROW)}
                      >
                        <Icon aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
                        <span className="min-w-0 flex-1 truncate">
                          {isZh ? label.zh : label.en}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-sidebar-foreground/55">
                          {count.toLocaleString()}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          )}
        </>
      ) : (
        <>
          <div>
            <p className={GROUP_LABEL}>{m.common.nav.components}</p>
            <Link
              href={href("/components")}
              onClick={onNavigate}
              aria-current={pathname === "/components" ? "page" : undefined}
              className={cn(ROW_CLASS, pathname === "/components" && ACTIVE_ROW)}
            >
              <LayoutGrid aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
              {m.common.viewAll}
            </Link>
          </div>
          {groups.map((group) => (
            <SidebarGroup
              key={group.id}
              label={m.common.categories[group.id]}
              items={group.items}
              activeHref={pathname}
              componentIcons={iconsMod?.componentIcons}
              onNavigate={onNavigate}
            />
          ))}
        </>
      )}
    </nav>
  );
};

export default SidebarNav;
