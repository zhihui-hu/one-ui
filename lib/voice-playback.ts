"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionValue } from "motion/react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

type PlaybackOptions = {
  src?: string;
  duration: number;
  defaultPlaying: boolean;
  playing?: boolean;
  speeds: number[];
  onSpeedChange?: (speed: number) => void;
  onPlayingChange?: (playing: boolean) => void;
  onEnded?: () => void;
};

export function useVoicePlayback({
  src, duration, defaultPlaying, playing, speeds, onSpeedChange, onPlayingChange, onEnded,
}: PlaybackOptions) {
  const audioRef = useRef<HTMLAudioElement>(null);
  // performance.now() baseline for the clip that has no audio file behind it
  const startedAt = useRef(0);

  const [metaDuration, setMetaDuration] = useState<number | null>(null);
  const [playingState, setPlayingState] = useState(defaultPlaying);
  const [elapsed, setElapsed] = useState(0);
  const [failed, setFailed] = useState(false);
  const [selected, setSpeed] = useState(speeds[0] ?? 1);
  const speed = speeds.includes(selected) ? selected : (speeds[0] ?? 1);

  // a file has to report its length before the bar can be trusted, or pressed
  const loading = !!src && metaDuration === null && !failed;
  const blocked = loading || failed || (metaDuration ?? duration) <= 0;

  const total = metaDuration ?? duration;
  const isControlled = playing !== undefined;
  const isPlaying = !blocked && (isControlled ? playing : playingState);

  const progress = useMotionValue(0);
  // a new callback identity would otherwise restart the running clip
  const callbacks = useRef({ onEnded, onPlayingChange });
  useEffect(() => {
    callbacks.current = { onEnded, onPlayingChange };
  }, [onEnded, onPlayingChange]);

  const commitPlaying = useCallback(
    (next: boolean) => {
      if (!isControlled) setPlayingState(next);
      callbacks.current.onPlayingChange?.(next);
    },
    [isControlled],
  );

  const seekTo = useCallback(
    (ratio: number) => {
      const next = clamp(ratio);
      progress.set(next);
      setElapsed(Math.floor(next * total));
      startedAt.current = performance.now() - (next * total * 1000) / speed;
      const audio = audioRef.current;
      if (audio && Number.isFinite(total)) audio.currentTime = next * total;
    },
    [progress, total, speed],
  );

  const ended = useRef(false);
  const reset = useCallback(() => {
    // the frame loop and the audio element can both report the end of the same clip
    if (!isPlaying || ended.current) return;
    ended.current = true;
    progress.set(0);
    setElapsed(0);
    const audio = audioRef.current;
    if (audio) audio.currentTime = 0;
    commitPlaying(false);
    callbacks.current.onEnded?.();
  }, [progress, commitPlaying, isPlaying]);

  useEffect(() => {
    if (!isPlaying || total <= 0) return;
    ended.current = false;

    const audio = audioRef.current;
    if (audio) {
      try {
        audio.playbackRate = speed;
      } catch {
        audio.playbackRate = 1;
        setSpeed(1);
      }
    }
    let disposed = false;
    audio?.play().catch(() => {
      if (!disposed) commitPlaying(false);
    });
    startedAt.current =
      performance.now() - (progress.get() * total * 1000) / speed;

    let frame = 0;
    const tick = (now: number) => {
      const seconds = audio
        ? audio.currentTime
        : ((now - startedAt.current) / 1000) * speed;
      const ratio = clamp(seconds / total);
      progress.set(ratio);
      // whole seconds only, so the label is the one thing that re-renders
      setElapsed(Math.floor(seconds));
      if (ratio < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      reset();
    };

    frame = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      audio?.pause();
    };
  }, [isPlaying, total, speed, progress, commitPlaying, reset]);

  const cycleSpeed = () => {
    const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    setSpeed(next);
    onSpeedChange?.(next);
  };

  return {
    audioRef, progress, elapsed, total, isPlaying, loading, failed, blocked, speed,
    commitPlaying, seekTo, cycleSpeed, reset, setMetaDuration, setFailed,
  };
}
