"use client";

import { useEffect, useRef, useState } from "react";
import { renderSound, SOUNDS, type SoundName } from "@/lib/sounds";

const columns = 104;

export default function Waveform({ name, pitch, echo, volume, replay }: {
  name: SoundName; pitch: number; echo: number; volume: number; replay: number;
}) {
  const indicator = useRef<HTMLSpanElement>(null);
  const [levels, setLevels] = useState<number[]>([]);
  const ms = Math.max(...SOUNDS[name].map((note) => note.ms + ("at" in note ? note.at ?? 0 : 0))) + (echo ? 95 : 0);

  useEffect(() => {
    if (!replay || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const motion = indicator.current?.animate?.([{ left: "0%" }, { left: "100%" }], { duration: ms, fill: "forwards" });
    return () => motion?.cancel();
  }, [ms, replay]);

  useEffect(() => {
    if (!window.OfflineAudioContext) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const context = new OfflineAudioContext(1, Math.ceil(ms * 44.1), 44100);
        renderSound(context, name, 0, { pitch, echo, volume });
        const samples = (await context.startRendering()).getChannelData(0);
        if (cancelled) return;
        setLevels(Array.from({ length: columns }, (_, i) => {
          const end = Math.floor((i + 1) * samples.length / columns);
          let peak = 0;
          for (let j = Math.floor(i * samples.length / columns); j < end; j++) {
            peak = Math.max(peak, Math.abs(samples[j]));
          }
          return Math.min(1, Math.sqrt(peak * 10));
        }));
      } catch {
        if (!cancelled) setLevels([]);
      }
    }, 50);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [name, ms, pitch, echo, volume]);

  return (
    <div className="relative my-6 flex h-28 items-center justify-between gap-px overflow-hidden">
      {levels.map((v, i) => (
        <span key={i} aria-hidden className="min-w-px flex-1 rounded-full bg-white/80" style={{ height: Math.max(2, v * 94) + "%" }} />
      ))}
      {replay > 0 && <span key={replay} aria-hidden className="absolute inset-y-0 left-0 w-px bg-orange-400 motion-reduce:hidden"
        ref={indicator} />}
      <span className="absolute bottom-0 right-0 rounded bg-neutral-950/70 px-1 font-mono text-[10px] text-white/80">{ms} ms</span>
    </div>
  );
}
