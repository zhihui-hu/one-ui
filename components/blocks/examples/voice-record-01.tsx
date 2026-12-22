"use client";

import { useRef, useState } from "react";
import { Download, Mic, Pause, Play, RotateCcw, Square } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AudioLevel } from "@/components/ui/audio-level";
import { Button } from "@/components/ui/button";
import { VoiceNote } from "@/components/ui/voice-note";
import { playSound } from "@/lib/sounds";
import { useVoiceRecorder } from "@/lib/use-voice-recorder";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

export default function VoiceRecorder({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const { stage, error, clip, active, busy, recording, level, seconds, label, start, stop, pauseOrResume, discard } =
    useVoiceRecorder(isZh);
  const hold = useRef<{ id: number; startX: number; time: number } | null>(null);
  const [holding, setHolding] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  function endHold(id: number, cancel: boolean) {
    const pressed = hold.current;
    if (pressed?.id !== id) return;
    hold.current = null;
    setHolding(false);
    setCancelling(false);
    if (cancel) {
      discard();
    } else if (performance.now() - pressed.time >= 300) {
      if (active) stop();
      else if (stage === "requesting") discard();
    }
  }

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="mx-auto flex w-full max-w-md flex-col items-center gap-5 rounded-3xl border border-border/70 bg-background p-5 text-sm text-foreground shadow-xs"
    >
      <header className="flex w-full items-center justify-between gap-3">
        <strong className="flex items-center gap-2 font-semibold">
          <Mic className="size-4 text-primary" />
          {isZh ? "语音备忘" : "Voice memo"}
        </strong>
        <span role="status" className="text-xs text-muted-foreground">
          {label}
        </span>
      </header>

      {clip ? (
        <VoiceNote
          className="w-full"
          src={clip.url}
          duration={clip.duration}
          waveform={clip.waveform}
          labels={
            isZh
              ? {
                  play: "播放",
                  pause: "暂停",
                  seek: "播放进度",
                  position: (elapsed, total) => `${elapsed}，共 ${total}`,
                  speed: (speed) => `播放速度 ${speed} 倍，点击切换`,
                }
              : undefined
          }
        />
      ) : (
        <>
          <AudioLevel
            bars={32}
            level={recording ? level : 0}
            className="h-14 w-full max-w-72 text-primary"
            aria-label={isZh ? "麦克风音量" : "Microphone level"}
          />
          <span className="font-mono text-4xl font-medium tracking-tight tabular-nums">
            {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
          </span>
        </>
      )}

      {error && (
        <p role="alert" className="text-center text-xs text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        {(holding || (!clip && !busy && !active)) && (
          <Button
            type="button"
            variant={cancelling ? "secondary" : "default"}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0 || hold.current) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              hold.current = { id: event.pointerId, startX: event.clientX, time: performance.now() };
              setHolding(true);
              void start();
            }}
            onPointerMove={(event) => {
              const pressed = hold.current;
              if (pressed?.id === event.pointerId) setCancelling(event.clientX < pressed.startX - 56);
            }}
            onPointerUp={(event) => endHold(event.pointerId, event.clientX < (hold.current?.startX ?? 0) - 56)}
            onPointerCancel={(event) => endHold(event.pointerId, true)}
            onLostPointerCapture={(event) => endHold(event.pointerId, true)}
            onContextMenu={(event) => event.preventDefault()}
            onClick={(event) => {
              if (event.detail === 0) void start();
            }}
            className="touch-none rounded-full select-none"
          >
            <Mic />
            {holding
              ? cancelling
                ? isZh ? "松开取消" : "Release to cancel"
                : isZh ? "左滑取消，松开试听" : "Slide left to cancel, release to review"
              : isZh ? "轻点或按住录音" : "Tap or hold to record"}
          </Button>
        )}
        {!holding &&
          (clip ? (
            <>
              <Button type="button" variant="secondary" className="rounded-full" onClick={discard}>
                <RotateCcw />
                {isZh ? "重录" : "Retake"}
              </Button>
              <Button asChild className="rounded-full">
                <a
                  download={`memo.${clip.extension}`}
                  href={clip.url}
                  onClick={() => playSound("downloadComplete", { volume: 0.5 })}
                >
                  <Download />
                  {isZh ? "下载" : "Download"}
                </a>
              </Button>
            </>
          ) : active ? (
            <>
              <Button type="button" variant="secondary" className="rounded-full" onClick={pauseOrResume}>
                {recording ? <Pause /> : <Play />}
                {recording ? (isZh ? "暂停" : "Pause") : (isZh ? "继续" : "Resume")}
              </Button>
              <Button type="button" className="rounded-full" onClick={stop}>
                <Square fill="currentColor" className="size-3.5" />
                {isZh ? "结束录音" : "Finish"}
              </Button>
            </>
          ) : stage === "requesting" ? (
            <Button type="button" variant="secondary" className="rounded-full" onClick={discard}>
              {isZh ? "取消" : "Cancel"}
            </Button>
          ) : null)}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        {isZh ? "录音仅保存在当前页面，关闭前请下载。" : "Audio stays on this page. Download it before leaving."}
      </p>
    </motion.section>
  );
}
