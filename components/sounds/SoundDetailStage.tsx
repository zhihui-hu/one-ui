"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  Copy,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CatalogStage } from "@/components/catalog/CatalogStage";
import CatalogCodeAccordion from "@/components/catalog/CatalogCodeAccordion";
import { useI18n } from "@/components/i18n/I18nProvider";
import InstallCommand from "@/components/Description/InstallCommand";
import {
  initialSound,
  useGallerySettings,
} from "@/components/galleries/Settings";
import { GlassSlider } from "@/components/ui/glass-slider";
import { Switch } from "@/components/ui/switch";
import { useClipboard } from "@/lib/use-clipboard";
import {
  isSoundEnabled,
  playSound,
  subscribeSoundEnabled,
  toggleSound,
  type SoundName,
} from "@/lib/sounds";
import { cn } from "@/lib/utils";
import { groups, library, soundPages, type SoundGroup } from "./catalog";
import SoundExample from "./SoundExample";
import SoundOrb from "./SoundOrb";
import Waveform from "./Waveform";
import { getSoundDescription, getSoundMetrics } from "./sound-visuals";

const CONTROLS = [
  ["volume", "Volume", "音量", 0, 1],
  ["pitch", "Pitch", "音高", 0.5, 2],
  ["echo", "Echo", "回声", 0, 1],
] as const;

const TOOL_BTN =
  "grid size-9 cursor-pointer place-items-center rounded-full border border-black/[0.07] bg-white/88 text-foreground shadow-xs backdrop-blur-xl transition-transform hover:scale-95 active:scale-90 dark:border-white/[0.1] dark:bg-[#1e1e21]/90";

const STORAGE_KEY = "one-ui:saved-sounds";
const savedListeners = new Set<() => void>();
let savedCacheRaw: string | null = null;
let savedCacheList: SoundName[] = [];

function getSavedSnapshot(): SoundName[] {
  if (typeof window === "undefined") return savedCacheList;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== savedCacheRaw) {
      savedCacheRaw = raw;
      savedCacheList = raw ? (JSON.parse(raw) as SoundName[]) : [];
    }
    return savedCacheList;
  } catch {
    return savedCacheList;
  }
}

function getSavedServerSnapshot(): SoundName[] {
  return savedCacheList;
}

function subscribeSaved(listener: () => void) {
  savedListeners.add(listener);
  return () => {
    savedListeners.delete(listener);
  };
}

function toggleSavedSound(name: SoundName) {
  const list = getSavedSnapshot();
  const next = list.includes(name)
    ? list.filter((item) => item !== name)
    : [...list, name];
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    savedCacheRaw = raw;
    savedCacheList = next;
  } catch {
    // ignore storage quota errors
  }
  savedListeners.forEach((listener) => listener());
}

export default function SoundDetailStage({
  name,
  group,
  replay,
  onPlay,
}: {
  name: SoundName;
  group?: SoundGroup;
  replay: number;
  onPlay: () => void;
}) {
  const { lang, m, href } = useI18n();
  const zh = lang === "zh";
  const [tab, setTab] = useState<"sound" | "preview">("sound");
  const { single, setSingle, settings, setSettings } = useGallerySettings();
  const { copied, copy } = useClipboard();

  const soundEnabled = useSyncExternalStore(
    subscribeSoundEnabled,
    isSoundEnabled,
    () => true,
  );
  const savedList = useSyncExternalStore(
    subscribeSaved,
    getSavedSnapshot,
    getSavedServerSnapshot,
  );
  const saved = savedList.includes(name);

  const page = soundPages.find((item) => item.name === name)!;
  const resolvedGroup = group ?? library[name][0];
  const groupLabel = groups[resolvedGroup][zh ? 1 : 0];
  const title = page.label[lang];
  const description = getSoundDescription(name)[lang];
  const { lengthMs, pitchHz } = getSoundMetrics(
    name,
    settings.pitch,
    settings.echo,
  );

  const action = single
    ? "play" + name[0].toUpperCase() + name.slice(1)
    : "playSound";
  const modulePath = single ? "sound-" + page.slug : "sounds";
  const snippet = `import { ${action} } from "@/lib/${modulePath}"

${action}(${single ? "" : '"' + name + '", '}{ volume: ${settings.volume}, pitch: ${settings.pitch}, echo: ${settings.echo} })`;

  return (
    <CatalogStage
      backHref={href(group ? `/sounds/${group}` : "/sounds")}
      backLabel={zh ? "返回音效库" : "All sounds"}
      transitionKey={`sound:${name}`}
      registry={single ? "sounds/" + name : "sounds"}
      tabs={[
        { value: "sound", label: zh ? "音效" : "Sound" },
        { value: "preview", label: zh ? "交互" : "Preview" },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      tabsAriaLabel={zh ? "音效视图" : "Sound view"}
      panelCategory={groupLabel}
      panelTitle={title}
      panelSize="compact"
      codeContent={
        <CatalogCodeAccordion
          key={`sound-code-${name}-${single}`}
          registry={single ? "sounds/" + name : "sounds"}
          usage={snippet}
          howItWorks={description}
          defaultSection="usage"
        />
      }
      stageContent={
        tab === "sound" ? (
          <button
            type="button"
            onClick={onPlay}
            aria-label={zh ? `播放 ${title}` : `Play ${title}`}
            style={{ viewTransitionName: "vt-hero" }}
            className="group relative grid cursor-pointer place-items-center rounded-full outline-none transition-transform duration-150 hover:scale-[1.02] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
          >
            <SoundOrb name={name} size={236} replay={replay} />
          </button>
        ) : (
          <div
            key={`preview-${name}`}
            className="sfx-view-in flex w-full items-center justify-center px-4 py-8"
          >
            <SoundExample name={name} label={title} zh={zh} play={onPlay} />
          </div>
        )
      }
      stageFooter={
        <>
          <button
            type="button"
            aria-pressed={saved}
            aria-label={
              saved
                ? zh
                  ? "取消收藏"
                  : "Remove bookmark"
                : zh
                  ? "收藏音效"
                  : "Bookmark sound"
            }
            onClick={() => toggleSavedSound(name)}
            className={cn(TOOL_BTN, saved && "text-primary")}
          >
            <Bookmark className={cn("size-4", saved && "fill-current")} />
          </button>
          <button
            type="button"
            aria-pressed={!soundEnabled}
            aria-label={
              soundEnabled
                ? zh
                  ? "静音全局音效"
                  : "Mute sounds"
                : zh
                  ? "开启全局音效"
                  : "Unmute sounds"
            }
            onClick={() => toggleSound()}
            className={TOOL_BTN}
          >
            {soundEnabled ? (
              <Volume2 className="size-4" />
            ) : (
              <VolumeX className="size-4 text-muted-foreground" />
            )}
          </button>
        </>
      }
      panelContent={
        <div className="space-y-5">
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            {description}
          </p>

          <div className="space-y-1.5">
            <div className="flex h-9 items-center justify-between rounded-[10px] bg-foreground/[0.045] px-3 text-xs dark:bg-white/[0.06]">
              <span className="text-muted-foreground">
                {zh ? "时长" : "Length"}
              </span>
              <span className="font-mono font-medium tabular-nums text-foreground">
                {lengthMs}ms
              </span>
            </div>
            <div className="flex h-9 items-center justify-between rounded-[10px] bg-foreground/[0.045] px-3 text-xs dark:bg-white/[0.06]">
              <span className="text-muted-foreground">
                {zh ? "音高" : "Pitch"}
              </span>
              <span className="font-mono font-medium tabular-nums text-foreground">
                {pitchHz}Hz
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl bg-neutral-950 px-3 py-0.5 text-white">
            <Waveform name={name} {...settings} replay={replay} />
          </div>

          <div className="space-y-3 border-t border-border/60 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                {zh ? "声音参数" : "Parameters"}
              </span>
              <button
                type="button"
                onClick={() => {
                  playSound("reset", { volume: 0.55 });
                  setSettings(initialSound);
                }}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3" />
                {zh ? "重置" : "Reset"}
              </button>
            </div>
            {CONTROLS.map(([key, en, cnLabel, min, max]) => (
              <div key={key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {zh ? cnLabel : en}
                  </span>
                  <span className="font-mono text-[11px] font-medium tabular-nums text-foreground">
                    {settings[key].toFixed(2)}
                  </span>
                </div>
                <GlassSlider
                  aria-label={zh ? cnLabel : en}
                  min={min}
                  max={max}
                  step={0.01}
                  value={settings[key]}
                  onValueChange={(value) =>
                    setSettings({ ...settings, [key]: value })
                  }
                />
              </div>
            ))}
          </div>

          <div className="space-y-3 border-t border-border/60 pt-4">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="inline-flex items-center gap-2 text-muted-foreground">
                <Switch
                  size="sm"
                  aria-label={zh ? "只安装当前音效" : "Install only this cue"}
                  checked={single}
                  onCheckedChange={setSingle}
                />
                <span>{zh ? "只安装当前音效" : "Install only this cue"}</span>
              </div>
              <Link
                className="ml-auto text-muted-foreground underline underline-offset-2 hover:text-foreground"
                href={href("/terms")}
              >
                {zh ? "使用条款" : "Terms"}
              </Link>
            </div>
            <InstallCommand
              item={{ registry: single ? "sounds/" + name : "sounds" }}
            />
          </div>
        </div>
      }
      panelFooter={
        <button
          type="button"
          onClick={() => {
            playSound("copy", { volume: 0.5 });
            void copy(snippet);
          }}
          className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground text-xs font-medium text-background transition-transform hover:scale-[0.985] active:scale-[0.96]"
        >
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {copied ? m.common.copied : zh ? "复制调用代码" : "Copy code"}
        </button>
      }
    />
  );
}
