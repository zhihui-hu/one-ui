"use client";

import { useState } from "react";
import {
  ContextMeter,
  type ContextMeterSegment,
} from "@/components/ui/context-meter";
import { useI18n } from "@/components/i18n/I18nProvider";

const FULL_SEGMENTS: ContextMeterSegment[] = [
  { id: "chat", label: "Chat", tokens: 108.6 },
  { id: "files", label: "Files", tokens: 46.1 },
  { id: "tools", label: "Tools", tokens: 12.8 },
  { id: "system", label: "System", tokens: 4.2 },
  { id: "memory", label: "Memory", tokens: 3.9 },
];

export default function ContextMeterDemo() {
  const { m } = useI18n();
  const t = m.demos.contextmeter;
  const [compacted, setCompacted] = useState(false);

  const segments = FULL_SEGMENTS.map((seg) => ({
    ...seg,
    label: t.segments[seg.id as keyof typeof t.segments] ?? seg.label,
    tokens: seg.id === "chat" && compacted ? 30.4 : seg.tokens,
  }));

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 font-runde">
      <ContextMeter
        segments={segments}
        total={200}
        sound
        canCompact={!compacted}
        onCompact={() => setCompacted(true)}
        labels={t.labels}
      />
      {compacted && (
        <button
          type="button"
          onClick={() => setCompacted(false)}
          className="cursor-pointer rounded-full bg-[#F4F4F9] px-3.5 py-1.5 text-[12px] font-medium text-neutral-700 transition-colors hover:bg-[#EAEAEE] dark:bg-[#262626] dark:text-neutral-200 dark:hover:bg-[#303030]"
        >
          {t.reset}
        </button>
      )}
    </div>
  );
}
