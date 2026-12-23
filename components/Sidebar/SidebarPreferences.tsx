import LanguageSelect from "@/components/i18n/LanguageSelect";
import SoundToggle from "@/components/SoundToggle";
import ThemeToggle from "@/components/ThemeToggle";
import { buildVersion } from "@/components/ui/app-info";

const version = buildVersion(
  process.env.NEXT_PUBLIC_BUILD_TIME,
  "Asia/Shanghai",
);

export default function SidebarPreferences() {
  return (
    <div className="mt-1.5 flex shrink-0 items-center justify-between gap-2 border-t border-sidebar-border pt-1.5">
      {version !== "unknown" ? (
        <span
          className="truncate pl-1.5 font-mono text-[11px] leading-none text-sidebar-foreground/40 select-none"
          title={version}
        >
          {version}
        </span>
      ) : (
        <span />
      )}
      <div className="flex shrink-0 items-center gap-1">
        <LanguageSelect
          side="top"
          className="h-8 rounded-lg px-2 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground [&>svg]:size-4"
        />
        <SoundToggle className="size-8 rounded-lg bg-transparent p-2 text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground [&_svg]:size-4" />
        <ThemeToggle className="size-8 bg-transparent p-2 hover:bg-sidebar-accent [&_svg]:size-4" />
      </div>
    </div>
  );
}
