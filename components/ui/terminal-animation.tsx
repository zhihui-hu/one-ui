"use client";

import * as React from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type TerminalLine = {
  text: string;
  type?: "output" | "success" | "error" | "info" | "muted";
  delay?: number;
};

export type TerminalStep = {
  command: string;
  prompt?: string;
  output?: readonly TerminalLine[];
  delay?: number;
};

export type TerminalAnimationProps = Omit<React.ComponentProps<"div">, "children"> & {
  steps: readonly TerminalStep[];
  title?: string;
  typingSpeed?: number;
  autoPlay?: boolean;
  loop?: boolean;
  showCopy?: boolean;
  showReplay?: boolean;
  onComplete?: () => void;
};

const LINE_COLORS: Record<NonNullable<TerminalLine["type"]>, string> = {
  output: "text-zinc-200",
  success: "text-emerald-400",
  error: "text-rose-400",
  info: "text-sky-400",
  muted: "text-zinc-500",
};

type ProgressState = {
  stepIndex: number;
  typedChars: number;
  visibleLines: number;
  done: boolean;
};

function getCompleteState(steps: readonly TerminalStep[]): ProgressState {
  const lastIndex = Math.max(0, steps.length - 1);
  const lastStep = steps[lastIndex];
  return {
    stepIndex: lastIndex,
    typedChars: lastStep?.command.length ?? 0,
    visibleLines: lastStep?.output?.length ?? 0,
    done: true,
  };
}

export function TerminalAnimation({
  steps,
  title = "Terminal",
  typingSpeed = 38,
  autoPlay = true,
  loop = false,
  showCopy = true,
  showReplay = true,
  onComplete,
  className,
  ...props
}: TerminalAnimationProps) {
  const reduced = Boolean(useReducedMotion());
  const [runId, setRunId] = React.useState(0);
  const [copied, setCopied] = React.useState(false);
  const copyTimerRef = React.useRef<number | null>(null);
  const onCompleteRef = React.useRef(onComplete);

  React.useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const showInstant = reduced || steps.length === 0 || (!autoPlay && runId === 0);

  const [progress, setProgress] = React.useState<ProgressState>(() => ({
    stepIndex: 0,
    typedChars: 0,
    visibleLines: 0,
    done: false,
  }));

  React.useEffect(() => {
    if (showInstant) return;

    let cancelled = false;
    const timers: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    const run = async () => {
      await wait(0);
      if (cancelled) return;
      setProgress({ stepIndex: 0, typedChars: 0, visibleLines: 0, done: false });

      for (let s = 0; s < steps.length; s++) {
        if (cancelled) return;
        const step = steps[s];
        if (step.delay && step.delay > 0) {
          await wait(step.delay);
          if (cancelled) return;
        }

        for (let c = 0; c <= step.command.length; c++) {
          if (cancelled) return;
          setProgress({ stepIndex: s, typedChars: c, visibleLines: 0, done: false });
          if (c < step.command.length) {
            await wait(typingSpeed);
          }
        }

        const lines = step.output ?? [];
        if (lines.length > 0) {
          await wait(160);
          for (let l = 0; l < lines.length; l++) {
            if (cancelled) return;
            const lineDelay = lines[l].delay ?? 120;
            if (l > 0 || lines[l].delay) await wait(lineDelay);
            if (cancelled) return;
            setProgress({
              stepIndex: s,
              typedChars: step.command.length,
              visibleLines: l + 1,
              done: false,
            });
          }
        }

        if (s < steps.length - 1) {
          await wait(280);
        }
      }

      if (cancelled) return;
      setProgress(getCompleteState(steps));
      onCompleteRef.current?.();

      if (loop) {
        await wait(1800);
        if (!cancelled) setRunId((prev) => prev + 1);
      }
    };

    run();

    return () => {
      cancelled = true;
      for (const id of timers) window.clearTimeout(id);
    };
  }, [steps, typingSpeed, loop, showInstant, runId]);

  const effectiveProgress = showInstant ? getCompleteState(steps) : progress;

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const allCommands = React.useMemo(
    () => steps.map((step) => step.command).join("\n"),
    [steps],
  );

  const handleCopy = async () => {
    if (!allCommands) return;
    try {
      await navigator.clipboard.writeText(allCommands);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const handleReplay = () => {
    setRunId((prev) => prev + 1);
  };

  return (
    <div
      {...props}
      data-slot="terminal-animation"
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-lg",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-zinc-800/80 bg-zinc-900/70 px-3.5 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-700" />
        </div>

        <span className="truncate font-mono text-xs text-zinc-400">{title}</span>

        <div className="flex items-center gap-1">
          {showCopy && (
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? "Copied commands" : "Copy commands"}
              title={copied ? "Copied" : "Copy"}
              className={cn(
                "grid size-7 cursor-pointer place-items-center rounded-md text-zinc-400 outline-none hover:bg-zinc-800 hover:text-zinc-100 focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-colors",
                copied && "text-emerald-400 hover:text-emerald-300",
              )}
            >
              {copied ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5" aria-hidden="true" />
              )}
            </button>
          )}
          {showReplay && (
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay terminal animation"
              title="Replay"
              className="grid size-7 cursor-pointer place-items-center rounded-md text-zinc-400 outline-none hover:bg-zinc-800 hover:text-zinc-100 focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-colors"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div
        role="region"
        aria-label={title}
        className="flex flex-col gap-2 p-4 font-mono text-[13px] leading-relaxed"
      >
        {steps.map((step, index) => {
          if (!showInstant && index > effectiveProgress.stepIndex) return null;

          const isCurrent = !showInstant && index === effectiveProgress.stepIndex;
          const commandText = isCurrent
            ? step.command.slice(0, effectiveProgress.typedChars)
            : step.command;
          const isTypingCommand =
            isCurrent && !effectiveProgress.done && effectiveProgress.typedChars < step.command.length;
          const outputLines = step.output ?? [];
          const shownLineCount = isCurrent ? effectiveProgress.visibleLines : outputLines.length;

          return (
            <div key={`${index}-${step.command}`} className="flex flex-col gap-1">
              <div className="flex items-start gap-2">
                <span className="shrink-0 text-emerald-400 select-none">
                  {step.prompt ?? "$"}
                </span>
                <span className="min-w-0 break-all text-zinc-100">
                  {commandText}
                  {isTypingCommand && (
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-[1.1em] w-[0.5em] translate-y-[0.15em] bg-zinc-200 align-baseline"
                    />
                  )}
                </span>
              </div>

              {shownLineCount > 0 && (
                <div className="flex flex-col gap-0.5 pl-4">
                  {outputLines.slice(0, shownLineCount).map((line, lineIdx) => (
                    <div
                      key={`${index}-${lineIdx}`}
                      className={cn(
                        "break-words whitespace-pre-wrap",
                        LINE_COLORS[line.type ?? "output"],
                      )}
                    >
                      {line.text}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
