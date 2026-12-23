"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useLocalPath } from "@/components/i18n/useComponents";
import { CommandMenuTrigger } from "@/components/CommandMenuTrigger";
import GitHubLink from "@/components/GitHubLink";
import NavLogo from "@/components/NavLogo";
import {
  resolveDocsModule,
  type DocsModule,
} from "@/lib/catalog-modules";
import { GUIDE_PATHS } from "@/lib/guide-pages";
import SidebarModuleSelect from "./SidebarModuleSelect";

export default function SidebarHeader({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const { href } = useI18n();
  const pathname = useLocalPath();
  const router = useRouter();
  const activeModule = resolveDocsModule(pathname);

  const handleModuleChange = (next: DocsModule) => {
    const target =
      next === "docs" ? GUIDE_PATHS.introduction : `/${next}`;
    router.push(href(target));
    onNavigate?.();
  };

  return (
    <div className="flex shrink-0 flex-col gap-2">
      <div className="flex min-h-9 items-center justify-between gap-2 pl-11">
        <Link
          href={href("/")}
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-1.5 rounded-md focus-visible:outline-2 focus-visible:outline-sidebar-ring"
        >
          <NavLogo />
          <span className="font-runde text-base leading-tight font-semibold whitespace-nowrap">
            One UI
          </span>
        </Link>
        <GitHubLink
          rel="noopener"
          className="grid size-8 shrink-0 place-items-center rounded-xl hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-ring"
        />
      </div>
      <div className="flex items-center gap-1.5">
        <SidebarModuleSelect
          value={activeModule}
          onValueChange={handleModuleChange}
        />
        <CommandMenuTrigger onClick={onNavigate} className="min-w-0 flex-1" />
      </div>
    </div>
  );
}
