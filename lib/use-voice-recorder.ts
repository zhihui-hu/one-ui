"use client";

import { useEffect, useRef, useState } from "react";

type Stage = "idle" | "requesting" | "recording" | "paused" | "saving" | "ready" | "error";
type Clip = { url: string; duration: number; extension: string; waveform?: number[] };

export function useVoiceRecorder(isZh: boolean) {
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState("");
  const [level, setLevel] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [clip, setClip] = useState<Clip>();
  const recorder = useRef<MediaRecorder | null>(null);
  const release = useRef<() => void>(() => {});
  const request = useRef(0);
  const started = useRef(false);
  const recording = stage === "recording";
  const active = recording || stage === "paused";
  const busy = stage === "requesting" || stage === "saving";
  const labels = isZh
    ? { idle: "准备录音", requesting: "等待麦克风权限", recording: "录音中", paused: "已暂停", saving: "正在保存", ready: "录音已就绪", error: "无法录音" }
    : { idle: "Ready to record", requesting: "Waiting for permission", recording: "Recording", paused: "Paused", saving: "Saving", ready: "Ready to review", error: "Recording unavailable" };

  useEffect(() => () => {
    request.current++;
    release.current();
  }, []);

  useEffect(() => {
    if (clip) return () => URL.revokeObjectURL(clip.url);
  }, [clip]);

  async function start() {
    if (started.current) return;
    started.current = true;
    const token = ++request.current;
    setStage("requesting");
    setError("");
    setSeconds(0);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      started.current = false;
      setStage("error");
      setError(isZh ? "请使用支持录音的浏览器，并通过 HTTPS 或本机地址打开页面。" : "Use a browser with recording support on HTTPS or localhost.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const stopTracks = () => stream.getTracks().forEach((track) => track.stop());
      if (token !== request.current) {
        stopTracks();
        return;
      }
      release.current = stopTracks;
      const media = new MediaRecorder(stream);
      recorder.current = media;
      const chunks: Blob[] = [];
      const peaks: number[] = [];
      let context: AudioContext | undefined;
      let analyser: AnalyserNode | undefined;
      let timer = 0;
      let elapsed = 0;
      let last = performance.now();

      release.current = () => {
        clearInterval(timer);
        media.ondataavailable = null;
        media.onstop = null;
        media.onerror = null;
        if (media.state !== "inactive") media.stop();
        stopTracks();
        if (context) void context.close().catch(() => {});
        recorder.current = null;
        release.current = () => {};
      };
      try {
        context = new AudioContext();
        analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        context.createMediaStreamSource(stream).connect(analyser);
        void context.resume().catch(() => {});
      } catch {
        analyser = undefined;
      }
      const samples = new Uint8Array(1024);
      const tick = () => {
        const now = performance.now();
        if (media.state === "recording") {
          elapsed += now - last;
          setSeconds(Math.floor(elapsed / 1000));
          if (analyser) {
            analyser.getByteTimeDomainData(samples);
            const energy = samples.reduce((sum, byte) => sum + ((byte - 128) / 128) ** 2, 0);
            const strength = Math.min(1, Math.sqrt(energy / samples.length) * 5);
            peaks.push(strength);
            setLevel(strength);
          }
        }
        last = now;
      };
      media.ondataavailable = ({ data }) => {
        if (data.size) chunks.push(data);
      };
      const fail = () => {
        release.current();
        started.current = false;
        setStage("error");
        setError(isZh ? "没有录到音频，请检查麦克风后重试。" : "No audio was captured. Check your microphone and try again.");
      };
      media.onerror = fail;
      media.onstop = () => {
        if (token !== request.current) return;
        if (!chunks.length) return fail();
        const type = media.mimeType || chunks[0].type;
        const url = URL.createObjectURL(new Blob(chunks, { type }));
        const waveform = peaks.length ? Array.from({ length: 40 }, (_, i) => {
          const start = Math.floor(peaks.length * i / 40);
          const end = Math.ceil(peaks.length * (i + 1) / 40);
          return peaks.slice(start, end).reduce((max, n) => Math.max(max, n), 0.12);
        }) : undefined;
        release.current();
        setClip({ url, duration: Math.max(0.1, elapsed / 1000), extension: type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm", waveform });
        started.current = false;
        setStage("ready");
      };
      media.start();
      last = performance.now();
      setStage("recording");
      timer = window.setInterval(tick, 80);
    } catch (err) {
      if (token !== request.current) return;
      release.current();
      started.current = false;
      setStage("error");
      setError(err instanceof DOMException && err.name === "NotAllowedError"
        ? (isZh ? "麦克风权限被拒绝。请在网站设置中允许访问后重试。" : "Microphone access was denied. Allow it in site settings and try again.")
        : (isZh ? "无法打开麦克风，请检查设备是否可用。" : "Could not open the microphone. Check your audio device."));
    }
  }

  function pauseOrResume() {
    const media = recorder.current;
    if (!media || media.state === "inactive") return;
    if (media.state === "recording") {
      media.pause();
      setStage("paused");
    } else {
      media.resume();
      setStage("recording");
    }
  }

  function stop() {
    const media = recorder.current;
    if (!media || media.state === "inactive") return;
    setStage("saving");
    media.stop();
    media.stream.getTracks().forEach((track) => track.stop());
  }

  function discard() {
    request.current++;
    started.current = false;
    release.current();
    setClip(undefined);
    setError("");
    setSeconds(0);
    setLevel(0);
    setStage("idle");
  }

  return {
    stage, error, clip, active, busy, recording, level, seconds,
    label: labels[stage], start, stop, pauseOrResume, discard,
  };
}
