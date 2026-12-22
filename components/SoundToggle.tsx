"use client";

import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  isSoundEnabled,
  playSound,
  subscribeSoundEnabled,
  toggleSound,
} from "@/lib/sounds";
import { cn } from "@/lib/utils";

const serverEnabled = () => true;

export default function SoundToggle({
  className = "",
}: {
  className?: string;
}) {
  const { lang } = useI18n();
  const enabled = useSyncExternalStore(
    subscribeSoundEnabled,
    isSoundEnabled,
    serverEnabled,
  );
  const label =
    lang === "zh"
      ? enabled
        ? "关闭交互音效"
        : "开启交互音效"
      : enabled
        ? "Mute UI sounds"
        : "Enable UI sounds";

  function handleClick() {
    const next = toggleSound();
    if (next) {
      playSound("toggleOn", { volume: 0.85, force: true });
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
      className={cn(
        "cursor-pointer rounded-lg bg-secondary p-2 text-foreground/80 transition-colors hover:text-foreground",
        !enabled && "text-muted-foreground/70",
        className,
      )}
    >
      {enabled ? (
        <Volume2 aria-hidden="true" className="h-5 w-5" />
      ) : (
        <VolumeX aria-hidden="true" className="h-5 w-5" />
      )}
    </button>
  );
}
