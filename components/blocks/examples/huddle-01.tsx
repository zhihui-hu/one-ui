"use client";

import * as React from "react";
import { Headphones, Mic, MicOff, PhoneOff } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AudioLevel } from "@/components/ui/audio-level";
import { Avatar, AvatarGroup } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const PARTICIPANTS = [
  { id: "ines", name: "Ines", initials: "IN", bg: "linear-gradient(135deg, #F97316, #EC4899)" },
  { id: "tom", name: "Tom", initials: "TM", bg: "linear-gradient(135deg, #3B82F6, #06B6D4)" },
];

export default function HuddleBlock({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [joined, setJoined] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [seconds, setSeconds] = React.useState(0);
  const [beat, setBeat] = React.useState(0);
  const speaker = Math.floor(seconds / 6) % PARTICIPANTS.length;
  const volume = reduced ? 0.7 : [0.35, 0.9, 0.55, 0.8, 0.2, 0.6, 0.45, 0.75][beat];

  React.useEffect(() => {
    if (!joined || reduced) return;
    const timer = window.setInterval(() => setBeat(n => (n + 1) % 8), 145);
    return () => window.clearInterval(timer);
  }, [joined, reduced]);

  React.useEffect(() => {
    if (!joined) return;
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [joined]);

  const formattedTime = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60,
  ).padStart(2, "0")}`;

  return (
    <Card
      cornerRadius={28}
      className="mx-auto w-full max-w-[380px]"
      style={{ padding: "1.75rem 1.5rem", alignItems: "center", textAlign: "center", gap: "0" }}
    >
        <AvatarGroup className="items-center justify-center space-x-0">
          {PARTICIPANTS.map((person, index) => (
            <motion.div
              key={person.id}
              layout={reduced ? false : "position"}
              initial={reduced ? false : { opacity: 0, scale: 0.65 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 360, damping: 24, delay: index * 0.08 }
              }
              className={cn(
                "relative flex focus-within:z-20 hover:z-20 size-12 items-center justify-center rounded-full text-xs font-semibold text-white ring-[3px] ring-white dark:ring-[#1C1C1E]",
                index > 0 && (joined ? "ml-1" : "-ml-2.5"),
              )}
              style={{ background: person.bg }}
            >
              {joined && index === speaker && (
                <span aria-hidden className="pointer-events-none absolute -inset-1 rounded-full border-2 border-emerald-400 motion-safe:transition-transform"
                  style={{ transform: `scale(${1 + volume * 0.16})`, opacity: 0.5 + volume * 0.5 }} />
              )}
              <Avatar
                className="size-full items-center justify-center"
                hint={joined && index === speaker ? person.name + (isZh ? " · 发言中" : " · Speaking") : person.name}
              >
                {person.initials}
                {joined && index === speaker && (
                  <AudioLevel
                    bars={3}
                    level={volume}
                    className="absolute -right-0.5 -bottom-0.5 size-4 rounded-full bg-emerald-500 p-[3px] text-white ring-2 ring-white dark:ring-[#161618]"
                  />
                )}
              </Avatar>
            </motion.div>
          ))}

          <AnimatePresence initial={false}>
            {joined && (
              <motion.div
                initial={reduced ? false : { opacity: 0, scale: 0.4, marginLeft: -48 }}
                animate={{ opacity: 1, scale: 1, marginLeft: 4 }}
                exit={reduced ? undefined : { opacity: 0, scale: 0.4, marginLeft: -48 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 360, damping: 26 }
                }
                className="relative flex focus-within:z-20 hover:z-20 size-12 items-center justify-center rounded-full text-xs font-semibold text-white ring-[3px] ring-white dark:ring-[#161618]"
                style={{
                  background: "conic-gradient(from 140deg, #6366F1, #A855F7, #EC4899, #6366F1)",
                }}
              >
                {isZh ? "你" : "You"}
                {muted && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full bg-neutral-900 text-white ring-2 ring-white dark:ring-[#161618]"
                  >
                    <MicOff className="size-2.5" />
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </AvatarGroup>

        <div className="mt-4">
          <div className="flex items-center justify-center gap-2">
            <span className="text-[15px] font-semibold tracking-tight text-foreground">
              {isZh ? "设计评审语音房" : "Design sync huddle"}
            </span>
            {joined && (
              <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                {formattedTime}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {joined
              ? isZh
                ? `${PARTICIPANTS[speaker].name} 正在发言 · 3 人在线`
                : `${PARTICIPANTS[speaker].name} is speaking · 3 in huddle`
              : isZh
                ? "Ines 与 Tom 正在讨论 · 点击加入"
                : "Ines and Tom are live · Click to join"}
          </p>
        </div>

        <div className="mt-5 flex h-10 items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            {!joined ? (
              <motion.button
                key="join"
                type="button"
                initial={reduced ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.16 }}
                onClick={() => {
                  playSound("voiceJoin", { volume: 0.7 });
                  setJoined(true);
                  setMuted(false);
                }}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#141416] px-5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#232327] dark:bg-white dark:text-[#111113] dark:hover:bg-neutral-200"
              >
                <Headphones className="size-3.5" />
                {isZh ? "加入语音" : "Join huddle"}
              </motion.button>
            ) : (
              <motion.div
                key="controls"
                initial={reduced ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.16 }}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  aria-pressed={muted}
                  onClick={() => {
                    playSound(muted ? "toggleOn" : "toggleOff", { volume: 0.6 });
                    setMuted((m) => !m);
                  }}
                  className={cn(
                    "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors",
                    muted
                      ? "border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300"
                      : "border-black/[0.08] bg-black/[0.03] text-foreground hover:bg-black/[0.06] dark:border-white/[0.1] dark:bg-white/[0.06]",
                  )}
                >
                  {muted ? <MicOff className="size-3.5" /> : <Mic className="size-3.5" />}
                  {muted ? (isZh ? "取消静音" : "Unmute") : isZh ? "静音" : "Mute"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSound("voiceLeave", { volume: 0.65 });
                    setJoined(false);
                    setSeconds(0);
                  }}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#DC4444] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#C63838]"
                >
                  <PhoneOff className="size-3.5" />
                  {isZh ? "离开" : "Leave"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
    </Card>
  );
}
