"use client";

import { useEffect, useRef, useState } from "react";
import { ListMusic, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AudioLevel } from "@/components/ui/audio-level";
import { Button } from "@/components/ui/button";
import { studyClip, timestamp, waveFile } from "@/lib/audio-clip";
import { cn } from "@/lib/utils";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

const chapters = [
  { start: 0, en: "First light", zh: "初光", shade: "bg-primary/55" },
  { start: 8, en: "On the water", zh: "水面", shade: "bg-primary/70" },
  { start: 20, en: "Cloud cover", zh: "云层", shade: "bg-primary/85" },
  { start: 28, en: "Afterglow", zh: "余晖", shade: "bg-primary" },
];
const duration = 40;

export default function ChapterScrubber({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [time, setTime] = useState(0);
  const [hover, setHover] = useState<number>();
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const chapterAt = (value: number) => chapters.filter((chapter) => chapter.start <= value).length - 1;
  const current = chapterAt(time);
  const lang = isZh ? "zh" : "en";

  useEffect(() => {
    const player = audio.current;
    return () => {
      player?.pause();
      if (player?.src) URL.revokeObjectURL(player.src);
    };
  }, []);

  function seek(value: number) {
    if (audio.current?.src) audio.current.currentTime = value;
    setTime(value);
  }

  function toggle() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      return;
    }
    setFailed(false);
    if (!player.src) player.src = URL.createObjectURL(waveFile(studyClip(duration)));
    player.currentTime = time >= duration ? 0 : time;
    void player.play().catch((err) => {
      if (err?.name !== "AbortError") setFailed(true);
    });
  }

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="mx-auto w-full max-w-md space-y-5 rounded-3xl border border-border/70 bg-background p-5 text-sm text-foreground shadow-xs"
    >
      <header className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
          <ListMusic className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{isZh ? "琶音练习 · 原创合成" : "Arpeggios · Synth study"}</p>
          <strong className="text-base font-semibold tracking-tight">{chapters[current][lang]}</strong>
        </div>
        <AudioLevel className="ml-auto text-primary" level={playing ? 0.85 : 0} pulse={playing} />
      </header>

      <audio
        ref={audio}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setPlaying(false);
          seek(0);
        }}
      />

      <div className="pt-2">
        <div className="relative flex h-7 items-center gap-1">
          {chapters.map((chapter, index) => {
            const width = (chapters[index + 1]?.start ?? duration) - chapter.start;
            return (
              <span key={chapter.en} className="h-2 overflow-hidden rounded-full bg-muted" style={{ flex: width }}>
                <span
                  className={cn("block h-full rounded-full", chapter.shade)}
                  style={{ width: `${Math.max(0, Math.min(1, (time - chapter.start) / width)) * 100}%` }}
                />
              </span>
            );
          })}
          <span
            className="pointer-events-none absolute h-4 w-1 -translate-x-1/2 rounded-full bg-foreground"
            style={{ left: `${(time / duration) * 100}%` }}
          />
          {hover !== undefined && (
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-full -translate-x-1/2 rounded-lg bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background shadow-xs"
              style={{ left: `clamp(4.5rem, ${(hover / duration) * 100}%, 100% - 4.5rem)` }}
            >
              {chapters[chapterAt(hover)][lang]} · {timestamp(hover)}
            </span>
          )}
          <input
            type="range"
            className="absolute inset-0 w-full cursor-pointer appearance-none rounded-full bg-transparent text-transparent opacity-0 focus-visible:opacity-100 focus-visible:accent-primary"
            aria-label={isZh ? "章节进度" : "Track position"}
            aria-valuetext={chapters[current][lang] + " " + timestamp(time)}
            value={time}
            min={0}
            max={duration}
            step={0.1}
            onPointerMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              setHover(Math.min(duration, Math.max(0, ((event.clientX - rect.left) * duration) / rect.width)));
            }}
            onPointerLeave={() => setHover(undefined)}
            onPointerUp={() => setHover(undefined)}
            onChange={(event) => seek(event.target.valueAsNumber)}
          />
        </div>
        <div className="flex justify-between font-mono text-xs text-muted-foreground tabular-nums">
          <span>{timestamp(time)}</span>
          <span>{timestamp(duration)}</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="rounded-full"
          aria-label={isZh ? "上一章" : "Previous chapter"}
          disabled={time === 0}
          onClick={() => seek(chapters[Math.max(0, current - 1)].start)}
        >
          <SkipBack className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon-lg"
          className="rounded-full"
          aria-label={playing ? (isZh ? "暂停" : "Pause") : (isZh ? "播放" : "Play")}
          onClick={toggle}
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="rounded-full"
          aria-label={isZh ? "下一章" : "Next chapter"}
          disabled={current === chapters.length - 1}
          onClick={() => seek(chapters[current + 1].start)}
        >
          <SkipForward className="size-4" />
        </Button>
      </div>

      {failed && (
        <p role="alert" className="text-center text-xs text-destructive">
          {isZh ? "无法播放音频，请重试。" : "Playback failed. Try again."}
        </p>
      )}

      <ol className="divide-y divide-border/60 border-t border-border/60 pt-1">
        {chapters.map((chapter, index) => (
          <motion.li
            key={chapter.en}
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduced ? { duration: 0 } : { ...SPRING, delay: 0.05 + index * 0.04 }}
          >
            <button
              type="button"
              aria-current={index === current ? "step" : undefined}
              onClick={() => seek(chapter.start)}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left text-muted-foreground hover:bg-muted/60 hover:text-foreground aria-current:font-medium aria-current:text-foreground motion-safe:transition-colors"
            >
              <span className={cn("size-2 rounded-full", index === current ? "bg-primary" : "bg-muted-foreground/35")} />
              {chapter[lang]}
              <span className="ml-auto font-mono text-xs tabular-nums">{timestamp(chapter.start)}</span>
            </button>
          </motion.li>
        ))}
      </ol>
    </motion.section>
  );
}
