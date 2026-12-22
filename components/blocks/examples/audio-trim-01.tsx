"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Pause, Play, RotateCcw, Scissors, Upload } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { peaksOf, studyClip, waveFile, type AudioClip } from "@/lib/audio-clip";
import { playSound } from "@/lib/sounds";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

export default function AudioTrim({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [clip, setClip] = useState(() => studyClip(12));
  const [name, setName] = useState("Arpeggio.wav");
  const [range, setRange] = useState([2, 9]);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const current = useRef(0);
  const audio = useRef<HTMLAudioElement>(null);
  const downloads = useRef(new Map<string, number>());
  const peaks = useMemo(() => peaksOf(clip, 88), [clip]);
  const duration = clip.channels[0].length / clip.rate;
  const [start, end] = range;
  const text = isZh ? ["起点", "终点"] : ["Start", "End"];

  useEffect(() => {
    const pending = downloads.current;
    return () => {
      current.current++;
      pending.forEach((timer, url) => {
        clearTimeout(timer);
        URL.revokeObjectURL(url);
      });
    };
  }, []);

  function stop() {
    const player = audio.current;
    if (player) {
      player.pause();
      if (player.src) URL.revokeObjectURL(player.src);
      player.removeAttribute("src");
    }
    setPlaying(false);
    setPosition(0);
  }

  useEffect(() => {
    const player = audio.current;
    return () => {
      player?.pause();
      if (player?.src) URL.revokeObjectURL(player.src);
    };
  }, []);

  async function load(file: File) {
    const request = ++current.current;
    stop();
    setError("");
    setLoading(true);
    let decoder: AudioContext | undefined;
    try {
      if (file.size > 12 * 1024 * 1024) throw new RangeError();
      decoder = new AudioContext();
      const decoded = await decoder.decodeAudioData(await file.arrayBuffer());
      if (request !== current.current) return;
      if (decoded.duration < 0.2 || decoded.duration > 180 || decoded.numberOfChannels > 2) throw new RangeError();
      const next: AudioClip = {
        rate: decoded.sampleRate,
        channels: Array.from({ length: decoded.numberOfChannels }, (_, i) => decoded.getChannelData(i)),
      };
      setName(file.name);
      setClip(next);
      setRange([0, decoded.duration]);
    } catch {
      if (request === current.current) {
        setError(
          isZh
            ? "请选择可解码的单声道或立体声音频，0.2 到 180 秒，最大 12 MiB。"
            : "Choose a supported mono or stereo clip, 0.2 to 180 seconds, up to 12 MiB.",
        );
      }
    } finally {
      if (decoder) void decoder.close().catch(() => {});
      if (request === current.current) setLoading(false);
    }
  }

  function toggle() {
    const player = audio.current;
    if (!player) return;
    if (playing) {
      player.pause();
      setPlaying(false);
      return;
    }
    if (!player.src) player.src = URL.createObjectURL(waveFile(clip, start, end));
    const url = player.src;
    setPlaying(true);
    void player.play().catch((err) => {
      if (url !== player.src || err?.name === "AbortError") return;
      stop();
      setError(isZh ? "无法播放，请重试。" : "Playback failed. Try again.");
    });
  }

  function save() {
    const link = document.createElement("a");
    const url = URL.createObjectURL(waveFile(clip, start, end));
    link.download = name.replace(/\.[^.]+$/, "") + "-trim.wav";
    link.href = url;
    link.click();
    playSound("downloadComplete", { volume: 0.5 });
    downloads.current.set(
      url,
      window.setTimeout(() => {
        URL.revokeObjectURL(url);
        downloads.current.delete(url);
      }, 30000),
    );
  }

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="mx-auto w-full max-w-lg space-y-4 rounded-3xl border border-border/70 bg-background p-5 text-sm text-foreground shadow-xs"
    >
      <header className="flex items-center gap-2">
        <Scissors className="size-4 shrink-0 text-primary" />
        <strong className="min-w-0 flex-1 truncate font-semibold">{name}</strong>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-medium hover:bg-muted/80 focus-within:ring-2 focus-within:ring-ring motion-safe:transition-colors">
          <Upload className="size-3.5" />
          {loading ? (isZh ? "解码中" : "Decoding") : (isZh ? "本地音频" : "Open file")}
          <input
            type="file"
            className="sr-only"
            disabled={loading}
            accept="audio/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void load(file);
              e.target.value = "";
            }}
          />
        </label>
      </header>

      <div className="relative flex h-24 items-center gap-[0.4%] overflow-hidden rounded-xl bg-muted/50 px-1" aria-hidden>
        {peaks.map((peak, i) => {
          const t = ((i + 0.5) * duration) / peaks.length;
          return (
            <i
              key={i}
              className={`flex-1 rounded-full ${t >= start && t <= end ? "bg-primary" : "bg-foreground/15"}`}
              style={{ height: `${peak * 86}%` }}
            />
          );
        })}
        <div
          className="absolute inset-y-0 rounded-md border-x-2 border-primary bg-primary/10"
          style={{ left: `${(start / duration) * 100}%`, right: `${(1 - end / duration) * 100}%` }}
        />
        <i className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: `${((start + position) / duration) * 100}%` }} />
      </div>

      {range.map((value, index) => (
        <label key={index} className="flex items-center gap-3 text-xs">
          <span className="w-10 text-muted-foreground">{text[index]}</span>
          <input
            className="min-w-0 flex-1 accent-primary"
            type="range"
            max={duration}
            step={0.01}
            value={value}
            aria-valuetext={value.toFixed(2) + "s"}
            onChange={(event) => {
              stop();
              const next = event.target.valueAsNumber;
              setRange(index === 0 ? [Math.min(next, end - 0.1), end] : [start, Math.max(next, start + 0.1)]);
            }}
            onPointerUp={() => playSound("dragSnap", { volume: 0.4 })}
          />
          <span className="w-16 text-right font-mono tabular-nums">{value.toFixed(2)}s</span>
        </label>
      ))}

      <audio ref={audio} onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)} onEnded={stop} />

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="rounded-full"
          aria-label={playing ? (isZh ? "暂停" : "Pause") : (isZh ? "试听选区" : "Preview selection")}
          onClick={toggle}
        >
          {playing ? <Pause /> : <Play />}
          <span className="font-mono text-xs tabular-nums">{(end - start).toFixed(2)}s</span>
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="secondary"
          className="rounded-full"
          aria-label={isZh ? "选中整段" : "Select all"}
          onClick={() => {
            stop();
            setRange([0, duration]);
          }}
        >
          <RotateCcw />
        </Button>
        <Button type="button" size="sm" className="ml-auto rounded-full" onClick={save}>
          <Download />
          {isZh ? "导出 WAV" : "Save WAV"}
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </motion.section>
  );
}
