"use client";

import { X } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import { TransitionLink } from "./RouteTransition";

type CategoryNavProps<T extends string> = {
  label: string;
  categories: { id: T; label: string }[];
  selected?: T;
  className?: string;
} & ({ basePath: string } | { onSelect: (category?: T) => void });

export default function CategoryNav<T extends string>(props: CategoryNavProps<T>) {
  const { lang, href } = useI18n();
  const all = { id: undefined, label: lang === "zh" ? "全部" : "All" };

  return (
    <nav
      aria-label={props.label}
      className={cn("mb-6 flex flex-wrap items-center gap-1.5", props.className)}
    >
      {[all, ...props.categories].map(({ id, label }) => {
        const active = props.selected === id;
        const next = active ? undefined : id;
        const className = cn(
          "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-all duration-150 hover:scale-[0.97] active:scale-[0.94]",
          active
            ? "bg-foreground text-background"
            : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]",
        );
        const content = (
          <>
            <span>{label}</span>
            {active && id && <X aria-hidden className="size-3 opacity-80" />}
          </>
        );
        return "basePath" in props ? (
          <TransitionLink
            key={id ?? "all"}
            href={href(next ? `${props.basePath}/${next}` : props.basePath)}
            prefetch={false}
            scroll={false}
            aria-current={active ? "page" : undefined}
            className={className}
          >
            {content}
          </TransitionLink>
        ) : (
          <button
            key={id ?? "all"}
            type="button"
            aria-pressed={active}
            onClick={() => props.onSelect(next)}
            className={className}
          >
            {content}
          </button>
        );
      })}
    </nav>
  );
}
