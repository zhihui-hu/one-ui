"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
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
import { effectPages } from "@/components/effects/catalog";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useComponentSections, useLocalPath } from "@/components/i18n/useComponents";
import { soundCategories } from "@/components/sounds/catalog";
import {
  BLOCK_CATEGORIES,
  ICON_CATEGORIES,
  TOTAL_UNIFIED_ICONS,
  resolveDocsModule,
} from "@/lib/catalog-modules";
import { classifyIconScenario } from "@/lib/icon-classifier";
import { isIconPack } from "@/components/icons/packs";
import { componentSlug, type ComponentItem } from "@/lib/components";
import { DOC_TOPICS, GUIDE_PATHS } from "@/lib/guide-pages";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import { blockIcons, componentIcons } from "./icons";
import { SCROLL_FADE, SCROLL_SELECTOR } from "./SidebarScroll";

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
  onNavigate,
}: {
  label: string;
  items: (Pick<ComponentItem, "href" | "name"> & { Icon?: LucideIcon })[];
  activeHref: string;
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
          const Icon = item.Icon ?? componentIcons[componentSlug(item.href)] ?? Box;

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
  const pathname = useLocalPath();
  const { m, lang, href } = useI18n();
  const isZh = lang === "zh";
  const activeModule = resolveDocsModule(pathname);
  const groups = useComponentSections();
  const navRef = useRef<HTMLElement>(null);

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
          {BLOCK_CATEGORIES.map(({ slug, label, items }) => (
            <SidebarGroup
              key={slug}
              label={label[lang]}
              items={items.map((item) => ({
                href: item.href,
                name: item.label[lang],
                Icon: blockIcons[item.id],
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
          {soundCategories.map(({ slug, label, items }) => (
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
            {effectPages.map((item, index) => {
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
              <span className="font-mono text-[11px] tabular-nums text-sidebar-foreground/55">
                {TOTAL_UNIFIED_ICONS.toLocaleString()}
              </span>
            </Link>
          </div>

          <details open className="group/section">
            <summary className="group-label flex min-h-7 cursor-pointer list-none items-center gap-1.5 rounded-lg px-2 text-sidebar-foreground/70 hover:bg-sidebar-accent/60 focus-visible:outline-2 focus-visible:outline-sidebar-ring [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1 truncate">
                {isZh ? "使用场景" : "By Scenario"}
              </span>
              <span className="font-mono text-[11px] tracking-normal tabular-nums">
                {ICON_CATEGORIES.length}
              </span>
              <ChevronRight
                aria-hidden
                className="size-3.5 group-open/section:rotate-90 motion-safe:transition-transform"
              />
            </summary>
            <ul className="flex flex-col gap-px">
              {ICON_CATEGORIES.map(({ slug, href: catHref, label, Icon, count }) => {
                // Highlight the matching scenario both on /icons/[scenario] and on /icons/[pack]/[name] detail pages
                const detailParts = pathname.startsWith("/icons/")
                  ? pathname.slice("/icons/".length).split("/")
                  : [];
                const detailScenario =
                  detailParts.length === 2 && isIconPack(detailParts[0])
                    ? classifyIconScenario(detailParts[0], detailParts[1])
                    : null;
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
              onNavigate={onNavigate}
            />
          ))}
        </>
      )}
    </nav>
  );
};

export default SidebarNav;
