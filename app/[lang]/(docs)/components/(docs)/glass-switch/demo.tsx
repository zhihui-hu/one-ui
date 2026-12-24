"use client";

import { useState } from "react";

import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassSwitch } from "@/components/liquid-glass/glass-switch";

export default function Demo() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [wifi, setWifi] = useState(true);
  const [focus, setFocus] = useState(true);
  const [haptics, setHaptics] = useState(false);

  return (
    <div className="grid h-full place-items-center px-6 py-8">
      <div className="relative grid aspect-4/3 w-full max-w-lg place-items-center overflow-hidden rounded-3xl bg-linear-to-br from-[#6ee7b7] via-[#3b82f6] to-[#9333ea] p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 left-6 size-44 rounded-full bg-[#fde047]/75 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 -bottom-8 size-48 rounded-full bg-[#f43f5e]/70 blur-2xl"
        />

        <GlassCard tint={0.62} blur={8} className="relative z-10 w-full max-w-xs space-y-4 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">{zh ? "无线局域网" : "Wi-Fi"}</p>
              <p className="text-xs opacity-70">{wifi ? "Studio 6G" : zh ? "已关闭" : "Off"}</p>
            </div>
            <GlassSwitch
              aria-label={zh ? "无线局域网" : "Wi-Fi"}
              checked={wifi}
              onCheckedChange={setWifi}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">{zh ? "专注模式" : "Focus Mode"}</p>
              <p className="text-xs opacity-70">
                {focus ? (zh ? "仅允许重要通知" : "Priority alerts only") : zh ? "已关闭" : "Off"}
              </p>
            </div>
            <GlassSwitch
              aria-label={zh ? "专注模式" : "Focus Mode"}
              checked={focus}
              onCheckedChange={setFocus}
              tintColor="#007AFF"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">{zh ? "触感反馈" : "Haptics"}</p>
              <p className="text-xs opacity-70">{zh ? "按住体验拉伸回弹" : "Hold to feel stretch"}</p>
            </div>
            <GlassSwitch
              aria-label={zh ? "触感反馈" : "Haptics"}
              checked={haptics}
              onCheckedChange={setHaptics}
              tintColor="#AF52DE"
            />
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
