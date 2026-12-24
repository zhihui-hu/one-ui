"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Activity,
  CheckCircle2,
  History,
  Layers,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type StepId = "sync" | "guardrails" | "telemetry" | "rollback";

type FeatureStep = {
  id: StepId;
  index: string;
  title: { en: string; zh: string };
  description: { en: string; zh: string };
  metric: { en: string; zh: string };
  icon: React.ComponentType<{ className?: string }>;
};

const STEPS: FeatureStep[] = [
  {
    id: "sync",
    index: "01",
    title: { en: "Instant edge sync", zh: "边缘状态实时同步" },
    description: {
      en: "Propagate workspace updates across regions in under 40ms with conflict-free merges.",
      zh: "40ms 内将工作区变更同步至全球节点，自动合并并发编辑冲突。",
    },
    metric: { en: "38 ms p95", zh: "38 ms p95" },
    icon: Layers,
  },
  {
    id: "guardrails",
    index: "02",
    title: { en: "Role-based guardrails", zh: "细粒度权限护栏" },
    description: {
      en: "Scope read, write, and deploy policies per environment with instant audit trails.",
      zh: "按环境精细控制读写与发布权限，每次变更自动留痕。",
    },
    metric: { en: "SOC 2 ready", zh: "企业级审计" },
    icon: ShieldCheck,
  },
  {
    id: "telemetry",
    index: "03",
    title: { en: "Real-time telemetry", zh: "全链路实时遥测" },
    description: {
      en: "Track latency, error budgets, and queue depth from a single live stream.",
      zh: "在一个视图中持续追踪延迟、错误预算与队列积压情况。",
    },
    metric: { en: "99.98% uptime", zh: "99.98% 可用率" },
    icon: Activity,
  },
  {
    id: "rollback",
    index: "04",
    title: { en: "One-click rollbacks", zh: "一键版本回滚" },
    description: {
      en: "Pinpoint any immutable release snapshot and restore traffic in seconds.",
      zh: "随时选择任意不可变发布快照，数秒内将流量安全切回。",
    },
    metric: { en: "< 2 s restore", zh: "2 秒内恢复" },
    icon: History,
  },
];

export default function FeatureStickyBlock({
  isZh = false,
}: {
  isZh?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const [activeId, setActiveId] = React.useState<StepId>("sync");
  const [restoredVersion, setRestoredVersion] = React.useState("v2.14.0");
  const [strictApproval, setStrictApproval] = React.useState(true);
  const stepRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  React.useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const topId = visible[0]?.target.getAttribute("data-step-id") as
          | StepId
          | undefined;
        if (topId) setActiveId(topId);
      },
      { threshold: [0.55, 0.8], rootMargin: "-15% 0px -35% 0px" },
    );

    for (const step of STEPS) {
      const node = stepRefs.current[step.id];
      if (node) observer.observe(node);
    }

    return () => observer.disconnect();
  }, []);

  const activeStep = STEPS.find((step) => step.id === activeId) ?? STEPS[0];

  return (
    <div className="@container rounded-3xl border border-black/[0.08] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-10px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:bg-[#161618] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_14px_34px_-10px_rgba(0,0,0,0.6)] @md:p-6">
      <div className="pb-5">
        <Badge variant="secondary">
          {isZh ? "核心能力" : "Platform capabilities"}
        </Badge>
        <h3 className="mt-2 font-runde text-xl font-bold tracking-tight @sm:text-2xl">
          {isZh
            ? "从开发到发布，全程可控的交付流水线"
            : "Built for teams that ship continuously"}
        </h3>
      </div>

      <div className="grid items-start gap-5 @lg:grid-cols-12">
        <div className="flex flex-col gap-2.5 @lg:col-span-5">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const active = step.id === activeId;
            return (
              <button
                key={step.id}
                ref={(el) => {
                  stepRefs.current[step.id] = el;
                }}
                data-step-id={step.id}
                type="button"
                onClick={() => setActiveId(step.id)}
                className={cn(
                  "group relative flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left motion-safe:transition-all",
                  active
                    ? "border-primary/40 bg-primary/[0.05] shadow-xs dark:bg-primary/[0.1]"
                    : "border-black/[0.06] bg-[#fafafa] hover:border-black/[0.14] dark:border-white/[0.07] dark:bg-[#1c1c1f]",
                )}
              >
                <div
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-xl motion-safe:transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground group-hover:text-foreground",
                  )}
                >
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {isZh ? step.title.zh : step.title.en}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {step.index}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {isZh ? step.description.zh : step.description.en}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="@lg:sticky @lg:top-4 @lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl border border-black/[0.08] bg-gradient-to-br from-[#f6f8fc] via-white to-[#eef2ff] p-5 dark:border-white/[0.1] dark:from-[#1b1c22] dark:via-[#17171b] dark:to-[#181b26]">
            <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-3.5 dark:border-white/[0.08]">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-primary">
                  {activeStep.index}
                </span>
                <span className="text-sm font-semibold">
                  {isZh ? activeStep.title.zh : activeStep.title.en}
                </span>
              </div>
              <Badge variant="outline" className="font-mono text-[11px]">
                {isZh ? activeStep.metric.zh : activeStep.metric.en}
              </Badge>
            </div>

            <div className="mt-4 min-h-60">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-3"
                >
                  {activeStep.id === "sync" ? (
                    <div className="space-y-2.5">
                      {[
                        { region: "us-west-2", latency: "22 ms", status: "OK" },
                        { region: "eu-central-1", latency: "31 ms", status: "OK" },
                        { region: "ap-northeast-1", latency: "38 ms", status: "OK" },
                      ].map((row) => (
                        <div
                          key={row.region}
                          className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-white/90 px-3.5 py-2.5 text-xs dark:border-white/[0.08] dark:bg-[#222228]"
                        >
                          <span className="font-mono font-medium">
                            {row.region}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-muted-foreground">
                              {row.latency}
                            </span>
                            <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="size-3.5" />
                              {row.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {activeStep.id === "guardrails" ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-white/90 p-3.5 dark:border-white/[0.08] dark:bg-[#222228]">
                        <div>
                          <p className="text-xs font-semibold">
                            {isZh
                              ? "生产发布需双人审批"
                              : "Require 2 reviewers for production"}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {isZh
                              ? "阻断未经审阅的直接推送。"
                              : "Blocks direct pushes without peer sign-off."}
                          </p>
                        </div>
                        <Button
                          type="button"
                          size="xs"
                          variant={strictApproval ? "default" : "outline"}
                          onClick={() => setStrictApproval((prev) => !prev)}
                        >
                          {strictApproval
                            ? isZh
                              ? "已启用"
                              : "Enabled"
                            : isZh
                              ? "已暂停"
                              : "Paused"}
                        </Button>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-xs">
                        {[
                          { role: isZh ? "管理员" : "Admin", perm: "RWX" },
                          { role: isZh ? "工程师" : "Engineer", perm: "RW" },
                          { role: isZh ? "访客" : "Viewer", perm: "R" },
                        ].map((item) => (
                          <div
                            key={item.role}
                            className="rounded-xl border border-black/[0.06] bg-white/90 p-3 dark:border-white/[0.08] dark:bg-[#222228]"
                          >
                            <p className="font-medium">{item.role}</p>
                            <p className="mt-1 font-mono text-[11px] text-primary">
                              {item.perm}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {activeStep.id === "telemetry" ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-2.5">
                        {[
                          { label: isZh ? "吞吐量" : "Throughput", val: "14.2k/s" },
                          { label: isZh ? "错误率" : "Error rate", val: "0.01%" },
                          { label: isZh ? "P99 延迟" : "P99 latency", val: "42 ms" },
                        ].map((stat) => (
                          <div
                            key={stat.label}
                            className="rounded-xl border border-black/[0.06] bg-white/90 p-3 dark:border-white/[0.08] dark:bg-[#222228]"
                          >
                            <p className="text-[11px] text-muted-foreground">
                              {stat.label}
                            </p>
                            <p className="mt-1 font-mono text-sm font-semibold">
                              {stat.val}
                            </p>
                          </div>
                        ))}
                      </div>
                      <div className="flex h-24 items-end gap-1.5 rounded-xl border border-black/[0.06] bg-white/90 p-3 dark:border-white/[0.08] dark:bg-[#222228]">
                        {[36, 48, 42, 62, 58, 72, 66, 80, 74, 68, 86, 78].map(
                          (height, i) => (
                            <span
                              key={i}
                              style={{ height: `${height}%` }}
                              className="flex-1 rounded-t-md bg-primary/75"
                            />
                          ),
                        )}
                      </div>
                    </div>
                  ) : null}

                  {activeStep.id === "rollback" ? (
                    <div className="space-y-2.5">
                      {["v2.14.0", "v2.13.4", "v2.13.3"].map((version) => {
                        const isCurrent = restoredVersion === version;
                        return (
                          <div
                            key={version}
                            className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-white/90 px-3.5 py-2.5 text-xs dark:border-white/[0.08] dark:bg-[#222228]"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-semibold">
                                {version}
                              </span>
                              {isCurrent ? (
                                <Badge variant="secondary" className="text-[10px]">
                                  {isZh ? "当前线上" : "Active"}
                                </Badge>
                              ) : null}
                            </div>
                            <Button
                              type="button"
                              size="xs"
                              variant={isCurrent ? "ghost" : "outline"}
                              disabled={isCurrent}
                              onClick={() => setRestoredVersion(version)}
                            >
                              <RotateCcw className="size-3" />
                              {isCurrent
                                ? isZh
                                  ? "运行中"
                                  : "Live"
                                : isZh
                                  ? "恢复此版本"
                                  : "Restore"}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
