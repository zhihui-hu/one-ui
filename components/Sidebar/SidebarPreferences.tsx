import LanguageSelect from "@/components/i18n/LanguageSelect";
import SoundToggle from "@/components/SoundToggle";
import ThemeToggle from "@/components/ThemeToggle";

export default function SidebarPreferences() {
  return (
    <div className="mt-1.5 flex shrink-0 items-center justify-end gap-1 border-t border-sidebar-border pt-1.5">
      <LanguageSelect
        side="top"
        className="h-8 rounded-lg px-2 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground [&>svg]:size-4"
      />
      <SoundToggle className="size-8 rounded-lg bg-transparent p-2 text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground [&_svg]:size-4" />
      <ThemeToggle className="size-8 bg-transparent p-2 hover:bg-sidebar-accent [&_svg]:size-4" />
    </div>
  );
}
