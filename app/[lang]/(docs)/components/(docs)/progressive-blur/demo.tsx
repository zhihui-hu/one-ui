"use client";

import { useState } from "react";

import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassSegmented, GlassSegmentedItem } from "@/components/liquid-glass/glass-segmented";
import { ProgressiveBlur, type ProgressiveBlurPosition } from "@/components/ui/progressive-blur";

const CARDS = [
  { title: "Big Sur Coast", titleZh: "大瑟尔海岸", tag: "California", gradient: "from-[#ff7e5f] to-[#feb47b]" },
  { title: "Dolomites Dawn", titleZh: "多洛米蒂黎明", tag: "Italy", gradient: "from-[#6a11cb] to-[#2575fc]" },
  { title: "Kyoto Moss", titleZh: "京都苔寺", tag: "Japan", gradient: "from-[#11998e] to-[#38ef7d]" },
  { title: "Reykjavik Mist", titleZh: "雷克雅未克薄雾", tag: "Iceland", gradient: "from-[#4568dc] to-[#b06ab3]" },
  { title: "Atacama Dusk", titleZh: "阿塔卡马黄昏", tag: "Chile", gradient: "from-[#f857a6] to-[#ff5858]" },
  { title: "Lofoten Ridge", titleZh: "罗弗敦山脊", tag: "Norway", gradient: "from-[#00b4db] to-[#0083b0]" },
];

export default function Demo() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [position, setPosition] = useState<ProgressiveBlurPosition>("both");

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 py-6">
      <GlassSegmented
        aria-label={zh ? "模糊边缘位置" : "Blur edge position"}
        value={position}
        onValueChange={(next) => setPosition(next as ProgressiveBlurPosition)}
        size="sm"
      >
        <GlassSegmentedItem value="top">{zh ? "顶部" : "Top"}</GlassSegmentedItem>
        <GlassSegmentedItem value="bottom">{zh ? "底部" : "Bottom"}</GlassSegmentedItem>
        <GlassSegmentedItem value="both">{zh ? "上下" : "Both"}</GlassSegmentedItem>
      </GlassSegmented>

      <div className="relative h-72 w-full max-w-md overflow-hidden rounded-3xl border border-black/10 bg-neutral-100 shadow-lg dark:border-white/15 dark:bg-neutral-900">
        <ProgressiveBlur position={position} height={72} blur={14} layers={6} />

        <div className="h-full space-y-3 overflow-y-auto px-4 py-12">
          {CARDS.map((card) => (
            <div
              key={card.title}
              className={`flex h-24 items-end justify-between rounded-2xl bg-linear-to-r p-4 text-white shadow-xs ${card.gradient}`}
            >
              <div>
                <p className="text-sm font-semibold">{zh ? card.titleZh : card.title}</p>
                <p className="text-xs text-white/80">{card.tag}</p>
              </div>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-xs">
                RAW
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
