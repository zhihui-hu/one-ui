"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, Clock3, Filter, Hash, Play, Sparkles, Square, Workflow, Zap } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ActionApproval, type ApprovalStatus } from "@/components/ui/action-approval";
import { AiStatus } from "@/components/ui/ai-status";
import { AutomationSentence, type AutomationRule } from "@/components/ui/automation-sentence";
import { Button } from "@/components/ui/button";
import { playSound } from "@/lib/sounds";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

export default function AutomationFlow({ isZh = false }: { isZh?: boolean }) {
  const lang = isZh ? "zh" : "en";
  const reduced = useReducedMotion() ?? false;
  const [rule, setRule] = useState<AutomationRule>(() => ({
    trigger: isZh ? "收到一条 Google 评价" : "a review lands in Google Reviews",
    filter: isZh ? "配送延迟" : "late delivery",
    actions: [isZh ? "起草回复" : "draft a reply"],
    channel: "#support-team",
  }));
  const [enabled, setEnabled] = useState(false);
  const [cursor, setCursor] = useState<number | null>(null);
  const [approval, setApproval] = useState<ApprovalStatus>("pending");

  const rows = [
    { label: isZh ? "触发" : "Trigger", detail: rule.trigger, icon: Zap },
    { label: isZh ? "筛选" : "Filter", detail: rule.filter, icon: Filter },
    { label: isZh ? "时间" : "Schedule", detail: rule.schedule, icon: Clock3 },
    ...rule.actions.map((detail) => ({ label: isZh ? "执行" : "Action", detail, icon: Sparkles })),
    { label: isZh ? "目标频道" : "Destination", detail: rule.channel, icon: Hash },
  ].filter((row) => row.detail);

  const gate = rows.findIndex((row) => row.icon === Sparkles);
  const waiting = cursor === gate && approval === "pending";
  const declined = approval === "declined";
  const running = cursor !== null && cursor < rows.length && !declined;
  const doneAll = cursor === rows.length;
  const valid = Boolean(rule.trigger && rule.actions.length);

  function reset() {
    setCursor(null);
    setApproval("pending");
  }

  useEffect(() => {
    if (cursor === null || !running || waiting) return;
    const timer = window.setTimeout(() => {
      if (cursor + 1 === gate) playSound("agentWaiting", { volume: 0.55 });
      if (cursor + 1 === rows.length) playSound("agentDone", { volume: 0.55 });
      setCursor(cursor + 1);
    }, 620);
    return () => clearTimeout(timer);
  }, [cursor, running, waiting, gate, rows.length]);

  const statusState = !valid
    ? "idle"
    : waiting
      ? "waiting"
      : declined
        ? "error"
        : running
          ? "executing"
          : doneAll
            ? "done"
            : "idle";

  const statusLabel = !valid
    ? isZh ? "待补齐" : "Incomplete"
    : waiting
      ? isZh ? "等待审批" : "Awaiting review"
      : declined
        ? isZh ? "已中止" : "Declined"
        : running
          ? isZh ? "试运行中" : "Running"
          : doneAll
            ? isZh ? "已完成" : "Complete"
            : enabled
              ? isZh ? "已启用" : "Enabled"
              : isZh ? "草稿" : "Draft";

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="@container mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border/70 bg-background text-sm text-foreground shadow-xs"
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-2.5">
        <Workflow className="size-4 text-primary" />
        <h3 className="font-semibold tracking-tight">{isZh ? "自动化工作流" : "Automation workflow"}</h3>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          · {rows.length} {isZh ? "步" : "steps"}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <AiStatus
            state={statusState}
            label={statusLabel}
            timer={false}
            states={{ idle: { active: false, icon: <span className="size-2 rounded-full bg-muted-foreground/55" /> } }}
          />
          <Button
            type="button"
            size="sm"
            disabled={!valid}
            onClick={() => {
              playSound(running ? "close" : "pop", { volume: 0.6 });
              reset();
              if (!running) setCursor(0);
            }}
          >
            {running ? <Square className="size-3.5 fill-current" /> : <Play className="size-3.5" />}
            {running ? (isZh ? "停止" : "Stop") : (isZh ? "试运行" : "Test run")}
          </Button>
        </div>
      </header>

      <div className="grid divide-y divide-border/60 @[42rem]:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] @[42rem]:divide-x @[42rem]:divide-y-0">
        <div className="min-w-0 p-4">
          <AutomationSentence
            lang={lang}
            value={rule}
            className="max-w-none rounded-none border-0 bg-transparent p-0 shadow-none dark:bg-transparent"
            onValueChange={(next) => {
              setRule(next);
              reset();
            }}
            onEnabledChange={setEnabled}
          />
        </div>

        <div className="min-w-0 bg-muted/20 p-4">
          <ol className="space-y-2.5">
            {rows.map(({ icon: Icon, label, detail }, index) => {
              const done = cursor !== null && index < cursor;
              const active = cursor === index && !waiting && !declined;
              return (
                <li
                  key={`${label}-${index}`}
                  className="relative space-y-2 not-first:before:absolute not-first:before:-top-2.5 not-first:before:left-4 not-first:before:h-2.5 not-first:before:border-l not-first:before:border-border"
                >
                  <AnimatePresence>
                    {index === gate && cursor !== null && cursor >= gate && (
                      <motion.div
                        initial={reduced ? false : { opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? undefined : { opacity: 0, y: -4 }}
                        transition={reduced ? { duration: 0 } : SPRING}
                      >
                        <ActionApproval
                          lang={lang}
                          className="max-w-none rounded-xl border-primary/35 bg-primary/[0.04] p-3 shadow-none"
                          status={approval}
                          heading={isZh ? "允许这次模拟执行？" : "Allow this test run?"}
                          description={[...rule.actions, rule.channel].filter(Boolean).join(" → ")}
                          onDecision={(action) => {
                            setApproval(action === "approve" ? "approved" : "declined");
                            playSound(action === "approve" ? "success" : "close", { volume: 0.5 });
                          }}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <details
                    className={cn(
                      "group rounded-xl border border-border/60 bg-background motion-safe:transition-colors",
                      active && "border-primary/50",
                      done && "border-primary/30",
                    )}
                  >
                    <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 px-3 py-2 [&::-webkit-details-marker]:hidden">
                      {done ? (
                        <Check className="size-3.5 shrink-0 text-primary" />
                      ) : active ? (
                        <Spinner aria-hidden className="size-3.5 text-primary" />
                      ) : (
                        <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                      )}
                      <span className="min-w-0 flex-1 truncate text-xs font-medium">{detail}</span>
                      <span className="text-[11px] text-muted-foreground">{label}</span>
                      <ChevronDown className="size-3.5 shrink-0 text-muted-foreground group-open:rotate-180 motion-safe:transition-transform" />
                    </summary>
                    <div className="space-y-1 border-t border-border/60 px-3 py-2.5 text-xs leading-relaxed">
                      <p className="font-medium text-muted-foreground">
                        {index + 1} · {label}
                      </p>
                      <p className="[overflow-wrap:anywhere]">{detail}</p>
                      {rows[index + 1] && (
                        <p className="text-muted-foreground">
                          {isZh ? "下一步" : "Next"} →{" "}
                          {index + 1 === gate ? (isZh ? "人工审批" : "Manual review") : rows[index + 1].label}
                        </p>
                      )}
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </motion.section>
  );
}
