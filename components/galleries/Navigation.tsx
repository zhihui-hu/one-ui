import Link from "next/link";
import { ArrowRight, AudioLines, Sparkles } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useLocalPath } from "@/components/i18n/useComponents";
import { galleries, type GalleryId } from "./catalog";
import { cn } from "@/lib/utils";

export default function GalleryNavigation({ group, className, onNavigate }: {
  group: GalleryId;
  className?: string;
  onNavigate: () => void;
}) {
  const { m, lang, href } = useI18n();
  const path = useLocalPath();
  const Icon = group === "sounds" ? AudioLines : Sparkles;
  const gallery = galleries.find((item) => item.id === group)!;
  return (
    <div className={cn("overflow-y-auto overscroll-contain p-2", className)}>
      <Link href={href(gallery.path)} onClick={onNavigate}
        className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium hover:bg-muted">
        <Icon className="size-4" aria-hidden />
        {m.common.nav[group]}
        <span className="text-xs text-muted-foreground">{gallery.count}</span>
        <span className="ml-auto text-xs">{m.common.viewAll}</span>
        <ArrowRight className="size-3.5" aria-hidden />
      </Link>
      <ul className="mt-1 grid gap-1 border-t pt-2 sm:grid-cols-2 xl:grid-cols-3">
        {gallery.items.map((item) => (
          <li key={item.path}>
            <Link href={href(item.path)} prefetch={false} onClick={onNavigate}
              aria-current={item.path === path ? "page" : path.startsWith(item.path + "/") ? "location" : undefined}
              className="nav-text flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 hover:bg-muted focus-visible:outline-ring aria-[current]:bg-muted xl:min-h-9">
              {item.label[lang]}
              {"items" in item && <span className="font-mono text-xs text-muted-foreground">{item.items.length}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
