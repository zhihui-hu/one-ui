import Link from "next/link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useLocalPath } from "@/components/i18n/useComponents";
import { DOC_TOPICS, GUIDE_PATHS, type GuidePageKey } from "@/lib/guide-pages";
import { cn } from "@/lib/utils";

export default function DocumentationNavigation({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate: () => void;
}) {
  const { m, href } = useI18n();
  const pathname = useLocalPath();
  const { guides } = m;
  const guideLink = (key: GuidePageKey) => ({
    path: GUIDE_PATHS[key],
    label: guides.pages[key].title,
    description: guides.pages[key].description,
  });
  const links = [
    ...DOC_TOPICS.map(guideLink),
    { path: "/mcp", label: m.common.nav.ai, description: m.mcp.description },
    guideLink("changelog"),
    guideLink("sponsors"),
  ];

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <ul className="min-h-0 overflow-y-auto overscroll-contain p-1.5 [scrollbar-gutter:stable]">
        {links.map(({ path, label, description }) => (
          <li key={path}>
            <Link
              href={href(path)}
              onClick={onNavigate}
              aria-current={pathname === path ? "page" : undefined}
              className="block rounded-lg px-2.5 py-1.5 hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-muted"
            >
              <span className="block text-[13px] font-medium leading-[18px]">{label}</span>
              <span className="line-clamp-1 text-xs leading-4 text-muted-foreground">
                {description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="shrink-0 border-t border-border/70 px-1.5 py-1">
        <a
          href="/llms.txt"
          onClick={onNavigate}
          className="flex items-baseline justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[13px] hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <span className="shrink-0 font-mono">llms.txt</span>
          <span className="text-right text-xs leading-4 text-muted-foreground">
            {guides.llmsDescription}
          </span>
        </a>
      </div>
    </div>
  );
}
