"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Layers,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Button } from "@/components/ui/button";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";
import { cn } from "@/lib/utils";

type AccentTone = "sky" | "violet" | "emerald";
type PkgManager = "pnpm" | "npx" | "bun";

const ACCENT_STYLES: Record<
  AccentTone,
  {
    glow: string;
    ring: string;
    dot: string;
    label: { en: string; zh: string };
  }
> = {
  sky: {
    glow: "from-sky-500/20 via-indigo-500/10 to-transparent dark:from-sky-400/20 dark:via-indigo-500/12",
    ring: "bg-sky-500",
    dot: "bg-sky-500",
    label: { en: "Sky", zh: "晴空蓝" },
  },
  violet: {
    glow: "from-violet-500/20 via-fuchsia-500/10 to-transparent dark:from-violet-400/20 dark:via-fuchsia-500/12",
    ring: "bg-violet-500",
    dot: "bg-violet-500",
    label: { en: "Violet", zh: "暮光紫" },
  },
  emerald: {
    glow: "from-emerald-500/20 via-teal-500/10 to-transparent dark:from-emerald-400/20 dark:via-teal-500/12",
    ring: "bg-emerald-500",
    dot: "bg-emerald-500",
    label: { en: "Emerald", zh: "翡翠绿" },
  },
};

const CLI_PREFIX: Record<PkgManager, string> = {
  pnpm: "pnpm dlx shadcn@latest add",
  npx: "npx shadcn@latest add",
  bun: "bunx --bun shadcn@latest add",
};

export default function HeroBlock({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const { copied, copy } = useClipboard();
  const [accent, setAccent] = React.useState<AccentTone>("sky");
  const [pm, setPm] = React.useState<PkgManager>("pnpm");
  const [activeNav, setActiveNav] = React.useState<"components" | "blocks" | "changelog">("blocks");
  const [ctaState, setCtaState] = React.useState<"idle" | "started" | "docs">("idle");

  const command = `${CLI_PREFIX[pm]} https://ui.huzhihui.com/r/hero-01.json`;

  const metrics = [
    {
      value: 89,
      suffix: "+",
      label: isZh ? "精选组件" : "UI Components",
      detail: isZh ? "超椭圆与液态玻璃" : "Squircle & liquid glass",
    },
    {
      value: 71,
      suffix: "",
      label: isZh ? "生产级代码块" : "Production Blocks",
      detail: isZh ? "覆盖 AI、仪表盘与营销" : "AI, dashboards & marketing",
    },
    {
      value: 100,
      suffix: "%",
      label: isZh ? "源码完全可控" : "Copy & Own",
      detail: isZh ? "零运行时锁定" : "Zero runtime lock-in",
    },
  ];

  const navItems = [
    { id: "components" as const, label: isZh ? "组件" : "Components" },
    { id: "blocks" as const, label: isZh ? "代码块" : "Blocks" },
    { id: "changelog" as const, label: isZh ? "更新日志" : "Changelog" },
  ];

  const tone = ACCENT_STYLES[accent];

  return (
    <section
      aria-label={isZh ? "产品主视觉" : "Product launch hero"}
      className="@container relative mx-auto w-full max-w-4xl overflow-hidden rounded-[32px] border border-black/[0.08] bg-white/95 p-4 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_20px_48px_-18px_rgba(0,0,0,0.12)] dark:border-white/[0.1] dark:bg-[#121215]/95 dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_24px_56px_-18px_rgba(0,0,0,0.72)] @md:p-6"
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -top-28 left-1/2 h-72 w-[110%] -translate-x-1/2 rounded-full bg-gradient-to-b blur-3xl transition-colors duration-500",
          tone.glow,
        )}
      />

      <div className="relative z-10 flex flex-col items-center">
        <header className="mb-7 flex w-full max-w-2xl flex-wrap items-center justify-between gap-2 rounded-full border border-black/[0.07] bg-white/80 px-2.5 py-1.5 shadow-2xs backdrop-blur-xl dark:border-white/[0.09] dark:bg-white/[0.05]">
          <div className="flex items-center gap-2 pl-1.5">
            <span className="grid size-6 place-items-center rounded-full bg-foreground text-background">
              <Layers className="size-3.5" />
            </span>
            <span className="text-xs font-semibold tracking-tight">One UI</span>
          </div>

          <nav
            aria-label={isZh ? "迷你导航" : "Hero navigation"}
            className="hidden items-center gap-0.5 @sm:flex"
          >
            {navItems.map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playSound("softTap", { volume: 0.35 });
                    setActiveNav(item.id);
                  }}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    active
                      ? "bg-foreground/[0.08] text-foreground dark:bg-white/[0.12]"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 pr-1">
            {(Object.keys(ACCENT_STYLES) as AccentTone[]).map((key) => {
              const selected = accent === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={
                    isZh
                      ? `切换光晕为${ACCENT_STYLES[key].label.zh}`
                      : `Set glow to ${ACCENT_STYLES[key].label.en}`
                  }
                  aria-pressed={selected}
                  onClick={() => {
                    playSound("softTap", { volume: 0.35 });
                    setAccent(key);
                  }}
                  className={cn(
                    "grid size-5 cursor-pointer place-items-center rounded-full transition-transform hover:scale-110",
                    selected && "ring-2 ring-foreground/40 ring-offset-1 ring-offset-background",
                  )}
                >
                  <span className={cn("size-2.5 rounded-full", ACCENT_STYLES[key].dot)} />
                </button>
              );
            })}
          </div>
        </header>

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.35 }}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/85 px-3 py-1 text-xs font-medium text-foreground/90 shadow-2xs backdrop-blur-md dark:border-white/[0.1] dark:bg-white/[0.06]"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          <span>
            {isZh ? "v2.4 正式发布 · 新增 16 个交互代码块" : "v2.4 is live · 16 new interactive blocks"}
          </span>
          <Sparkles aria-hidden className="size-3 text-muted-foreground" />
        </motion.div>

        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-runde text-3xl font-bold tracking-tight text-foreground @sm:text-4xl @md:text-[42px] @md:leading-[1.12]">
            {isZh
              ? "为现代产品打造的触感超椭圆界面体系"
              : "Tactile squircle interfaces, engineered to ship."}
          </h2>
          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-muted-foreground @sm:text-[15px]">
            {isZh
              ? "融合液态玻璃质感、连续平滑圆角、弹簧物理动效与完整无障碍支持。一行命令复制到你的 React 与 Tailwind 项目。"
              : "Liquid glass controls, continuous corners, spring physics, and accessible blocks. Drop straight into your React and Tailwind codebase."}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            type="button"
            className="h-10 rounded-full px-5 text-xs font-semibold"
            onClick={() => {
              playSound("pop", { volume: 0.45 });
              setCtaState("started");
            }}
          >
            <Zap className="size-3.5" />
            {isZh ? "立即开始构建" : "Start building"}
            <ArrowUpRight className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-full px-5 text-xs font-medium"
            onClick={() => {
              playSound("softTap", { volume: 0.4 });
              setCtaState("docs");
            }}
          >
            {isZh ? "探索全部代码块" : "Explore all blocks"}
          </Button>
        </div>

        <div className="mt-5 w-full max-w-xl overflow-hidden rounded-2xl border border-black/[0.08] bg-foreground/[0.03] backdrop-blur-md dark:border-white/[0.1] dark:bg-white/[0.04]">
          <div className="flex items-center justify-between border-b border-black/[0.06] px-3 py-1.5 dark:border-white/[0.08]">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
              <Terminal aria-hidden className="size-3" />
              <span>{isZh ? "CLI 快速安装" : "Quick install"}</span>
            </div>
            <div className="flex items-center gap-0.5 rounded-full bg-foreground/[0.05] p-0.5 dark:bg-white/[0.06]">
              {(["pnpm", "npx", "bun"] as PkgManager[]).map((manager) => (
                <button
                  key={manager}
                  type="button"
                  onClick={() => {
                    playSound("softTap", { volume: 0.35 });
                    setPm(manager);
                  }}
                  className={cn(
                    "cursor-pointer rounded-full px-2 py-0.5 font-mono text-[10px] font-medium transition-colors",
                    pm === manager
                      ? "bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {manager}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-2.5">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-foreground/90 no-scrollbar">
              {command}
            </code>
            <button
              type="button"
              onClick={() => {
                playSound("copy", { volume: 0.45 });
                void copy(command);
              }}
              aria-label={isZh ? "复制安装命令" : "Copy install command"}
              className={cn(
                "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-all active:scale-95",
                copied
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-foreground text-background hover:opacity-90",
              )}
            >
              {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
              <span>{copied ? (isZh ? "已复制" : "Copied") : isZh ? "复制" : "Copy"}</span>
            </button>
          </div>
        </div>

        {ctaState !== "idle" && (
          <p
            role="status"
            className="mt-3 text-center text-xs text-muted-foreground"
          >
            {ctaState === "started"
              ? isZh
                ? "已就绪：复制上方 CLI 命令即可直接将 hero-01 写入你的项目。"
                : "Ready to go: copy the CLI command above to add hero-01 straight into your project."
              : isZh
                ? "提示：在顶部或侧边栏可按分类浏览 71 个交互代码块。"
                : "Tip: browse all 71 interactive blocks by category from the catalog overview."}
          </p>
        )}

        <div className="mt-7 grid w-full grid-cols-1 gap-2.5 border-t border-black/[0.06] pt-6 dark:border-white/[0.08] @sm:grid-cols-3">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex flex-col items-center rounded-2xl border border-black/[0.05] bg-foreground/[0.02] px-4 py-3 text-center dark:border-white/[0.07] dark:bg-white/[0.025]"
            >
              <span className="font-mono text-2xl font-bold tracking-tight text-foreground">
                <AnimatedCounter value={metric.value} suffix={metric.suffix} />
              </span>
              <span className="mt-0.5 text-xs font-medium text-foreground/90">
                {metric.label}
              </span>
              <span className="mt-0.5 text-[11px] text-muted-foreground">
                {metric.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
