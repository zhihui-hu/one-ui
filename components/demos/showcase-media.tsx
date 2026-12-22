"use client";

import { useState, type ComponentType } from "react";
import { AudioLevel } from "@/components/ui/audio-level";

function AudioLevelDemo({ isZh = false }: { isZh?: boolean }) {
  const [level, setLevel] = useState(70);
  const [pulse, setPulse] = useState(true);
  const label = isZh ? "输入强度" : "Input level";

  return (
    <div className="flex w-full max-w-64 flex-col items-center gap-5">
      <AudioLevel level={level / 100} pulse={pulse} bars={9} className="h-16 w-24 text-emerald-500" aria-label={label} />
      <label className="flex w-full items-center gap-3 text-xs">
        {label}
        <input className="min-w-0 flex-1 accent-emerald-500" type="range" value={level} onChange={e => setLevel(e.target.valueAsNumber)} />
        <span className="w-8 text-right tabular-nums">{level}%</span>
      </label>
      <button type="button" className="rounded-full bg-muted px-4 py-2 text-xs font-medium" aria-pressed={pulse} onClick={() => setPulse(!pulse)}>
        {isZh ? "模拟发言" : "Simulate speech"} · {pulse ? (isZh ? "开" : "On") : (isZh ? "关" : "Off")}
      </button>
    </div>
  );
}

export const demos: Record<string, ComponentType<{ isZh?: boolean }>> = {
  "audio-level": AudioLevelDemo,
};
