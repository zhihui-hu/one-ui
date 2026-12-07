"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Box, LayoutGrid } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useComponents, useLocalPath } from "@/components/i18n/useComponents";
import {
  CATEGORY_ORDER,
  componentSlug,
  type ComponentCategory,
  type ComponentItem,
} from "@/lib/components";
import { cn } from "@/lib/utils";
import { componentIcons } from "./icons";
import { SCROLL_FADE, SCROLL_SELECTOR } from "./SidebarScroll";

const ROW_CLASS =
  "flex min-h-9 items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm text-sidebar-foreground motion-safe:transition-colors hover:bg-sidebar-accent/65 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sidebar-ring focus-visible:outline-none";

const ICON_CLASS = "size-4 shrink-0 text-sidebar-primary";

const rank = (category: ComponentCategory) => {
  const index = CATEGORY_ORDER.indexOf(category);
  return index === -1 ? CATEGORY_ORDER.length : index;
};

// bucketing keeps a category that is missing from CATEGORY_ORDER in the nav
function groupByCategory(components: ComponentItem[]) {
  const buckets = new Map<ComponentCategory, ComponentItem[]>();
  for (const component of components) {
    const bucket = buckets.get(component.category);
    if (bucket) bucket.push(component);
    else buckets.set(component.category, [component]);
  }
  return [...buckets.entries()]
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([category, items]) => ({ category, items }));
}

const SidebarGroup = ({
  label,
  items,
  activeHref,
  onNavigate,
}: {
  label: string;
  items: ComponentItem[];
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

    const itemBox = item.getBoundingClientRect();
    const scrollBox = scroller.getBoundingClientRect();
    const above = itemBox.top - (scrollBox.top + SCROLL_FADE);
    const below = itemBox.bottom - (scrollBox.bottom - SCROLL_FADE);

    if (above < 0) scroller.scrollTop += above;
    else if (below > 0) scroller.scrollTop += below;
  }, [activeHref]);

  return (
    <div className="flex flex-col">
      <p className="px-2.5 pb-1.5 text-xs font-semibold text-sidebar-foreground/60">
        {label}
      </p>
      <ul ref={listRef} className="flex flex-col gap-0.5">
        {items.map((item) => {
          const isActive = item.href === activeHref;
          const Icon = componentIcons[componentSlug(item.href)] ?? Box;

          return (
            <li key={item.href}>
              <Link
                href={href(item.href)}
                prefetch={intentHref === item.href ? null : false}
                onClick={onNavigate}
                onMouseEnter={() => setIntentHref(item.href)}
                onFocus={() => setIntentHref(item.href)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  ROW_CLASS,
                  isActive &&
                    "bg-sidebar-accent font-semibold hover:bg-sidebar-accent",
                )}
              >
                <Icon aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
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
  const { m, href } = useI18n();
  const components = useComponents();
  const groups = useMemo(() => groupByCategory(components), [components]);

  return (
    <nav
      aria-label={m.common.nav.components}
      data-slot="sidebar-nav"
      className={cn("flex flex-col gap-4", className)}
    >
      <Link href={href("/components")} onClick={onNavigate} className={ROW_CLASS}>
        <LayoutGrid aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
        {m.common.nav.components}
      </Link>
      {groups.map((group) => (
        <SidebarGroup
          key={group.category}
          label={m.common.categories[group.category]}
          items={group.items}
          activeHref={pathname}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
};

export default SidebarNav;
