"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { playSound, type SoundName } from "@/lib/sounds";
import { soundPages } from "./catalog";
import SoundOrb from "./SoundOrb";

const CATEGORY_SOUNDS: Record<string, readonly SoundName[]> = {
  glass: ["glint", "plop", "waveRipple"],
  actions: ["softTap", "clack", "toggleOn"],
  inputs: ["tick", "notch", "softTap"],
  navigation: ["tab", "pop", "close"],
  layout: ["glide", "pop", "close"],
  display: ["softTap", "glint", "hush"],
  overlays: ["pop", "close", "hush"],
  feedback: ["success", "copy", "error"],
  ai: ["agentWaiting", "agentDone", "answerReady"],
  agent: ["agentWaiting", "agentDone", "perk"],
  motion: ["slideGrab", "slideTick", "dragSnap"],
  project: ["cardPlace", "success", "tab"],
  // block categories
  "ai-chat": ["send", "answerReady", "agentDone"],
  "audio-collab": ["voiceJoin", "hush", "perk"],
  knowledge: ["tab", "copy", "glint"],
  "agent-ops": ["agentWaiting", "agentDone", "success"],
  workspace: ["tab", "pop", "softTap"],
  analytics: ["glint", "tick", "softTap"],
  auth: ["toggleOn", "success", "error"],
  billing: ["paid", "till", "success"],
  settings: ["toggleOn", "toggleOff", "reset"],
  marketing: ["pop", "glint", "softTap"],
};

const DEFAULT_SOUNDS: readonly SoundName[] = ["softTap", "pop", "glint"];

export function soundsForCategory(category?: string): readonly SoundName[] {
  if (!category) return DEFAULT_SOUNDS;
  return CATEGORY_SOUNDS[category] ?? DEFAULT_SOUNDS;
}

export default function SoundPills({
  sounds,
}: {
  sounds: readonly SoundName[];
}) {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [replayMap, setReplayMap] = useState<Partial<Record<SoundName, number>>>(
    {},
  );

  if (!sounds.length) return null;

  return (
    <div className="space-y-2.5">
      <h3 className="text-xs font-semibold text-foreground">
        {zh ? "声音" : "Sounds"}
      </h3>
      <div className="flex flex-wrap items-center gap-2">
        {sounds.map((name) => {
          const entry = soundPages.find((item) => item.name === name);
          const label = entry ? entry.label[lang] : name;
          return (
            <button
              key={name}
              type="button"
              onClick={() => {
                setReplayMap((prev) => ({
                  ...prev,
                  [name]: (prev[name] ?? 0) + 1,
                }));
                playSound(name, { force: true });
              }}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full bg-background pl-2 pr-3.5 text-xs font-medium text-foreground shadow-2xs transition-transform hover:scale-[0.98] active:scale-95"
            >
              <SoundOrb name={name} size={20} replay={replayMap[name] ?? 0} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
