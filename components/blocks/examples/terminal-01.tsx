"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Cpu, Globe, Package, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { TerminalAnimation, type TerminalStep } from "@/components/ui/terminal-animation";
import { playSound } from "@/lib/sounds";

type ScenarioId = "install" | "build" | "deploy";

export default function Demo({ isZh: zh = false }: { isZh?: boolean }) {
  const [scenario, setScenario] = useState<ScenarioId>("install");
  const [runCount, setRunCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const scenarios = useMemo<
    Record<
      ScenarioId,
      {
        label: string;
        title: string;
        quickCommand: string;
        steps: TerminalStep[];
      }
    >
  >(
    () => ({
      install: {
        label: zh ? "安装" : "Install",
        title: "zsh : one-ui / registry",
        quickCommand: "npx shadcn@latest add https://one-ui.dev/r/dock.json",
        steps: [
          {
            command: "npx shadcn@latest add https://one-ui.dev/r/dock.json",
            output: [
              { text: zh ? "正在连接组件注册表..." : "Connecting to registry...", type: "muted" },
              {
                text: zh ? "已解析依赖: motion, lucide-react" : "Resolved dependencies: motion, lucide-react",
                type: "info",
              },
              {
                text: zh ? "已写入 components/ui/dock.tsx (3.8 KB)" : "Created components/ui/dock.tsx (3.8 KB)",
                type: "success",
              },
            ],
          },
        ],
      },
      build: {
        label: zh ? "构建" : "Build",
        title: "zsh : one-ui / build",
        quickCommand: "pnpm build && pnpm registry:build",
        steps: [
          {
            command: "pnpm build",
            output: [
              { text: zh ? "正在编译 14 个路由与 92 个组件..." : "Compiling 14 routes and 92 components...", type: "output" },
              { text: zh ? "静态产物校验通过 · 首包 32 KB gzip" : "Static checks passed · 32 KB gzip bundle", type: "info" },
              { text: zh ? "构建完成，用时 1.4s" : "Build succeeded in 1.4s", type: "success" },
            ],
          },
        ],
      },
      deploy: {
        label: zh ? "部署" : "Deploy",
        title: "zsh : one-ui / edge-deploy",
        quickCommand: "npx vercel deploy --prod",
        steps: [
          {
            command: "npx vercel deploy --prod",
            output: [
              { text: zh ? "正在上传 Edge 运行时产物..." : "Uploading edge runtime artifacts...", type: "muted" },
              { text: zh ? "全球 34 个节点缓存已预热" : "Warmed cache across 34 edge regions", type: "info" },
              { text: zh ? "上线地址: https://one-ui.dev (HTTP 200)" : "Live at https://one-ui.dev (HTTP 200)", type: "success" },
            ],
          },
        ],
      },
    }),
    [zh],
  );

  const active = scenarios[scenario];

  const handleScenarioChange = (next: ScenarioId) => {
    setScenario(next);
    setCompleted(false);
    setRunCount((c) => c + 1);
  };

  const handleReplay = () => {
    playSound("reset", { volume: 0.5 });
    setCompleted(false);
    setRunCount((c) => c + 1);
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(active.quickCommand);
      playSound("copy", { volume: 0.55 });
      setCopied(true);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <Card
        cornerRadius={28}
        className="mx-auto w-full max-w-[600px]"
        style={{ padding: "1.25rem", gap: "0.875rem" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <GlassTabs<ScenarioId>
            size="sm"
            role="tablist"
            aria-label={zh ? "终端运行场景" : "CLI scenarios"}
            value={scenario}
            onValueChange={handleScenarioChange}
            options={(["install", "build", "deploy"] as ScenarioId[]).map((id) => ({
              value: id,
              label: scenarios[id].label,
            }))}
          />

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/50 px-2 py-0.5">
              <Cpu className="size-3" />
              Node 24
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/50 px-2 py-0.5">
              <Globe className="size-3 text-emerald-500" />
              {zh ? "边缘就绪" : "Edge Ready"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/50 px-2 py-0.5 tabular-nums">
              <Package className="size-3" />
              32 KB
            </span>
          </div>
        </div>

        <TerminalAnimation
          key={`${scenario}-${runCount}`}
          steps={active.steps}
          title={active.title}
          typingSpeed={28}
          onComplete={() => {
            setCompleted(true);
            playSound("agentDone", { volume: 0.35 });
          }}
          className="min-h-[176px]"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-muted/40 px-3 py-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className={
                completed
                  ? "size-2 shrink-0 rounded-full bg-emerald-500"
                  : "size-2 shrink-0 animate-pulse rounded-full bg-amber-400"
              }
            />
            <code className="truncate font-mono text-xs text-foreground/85">
              {active.quickCommand}
            </code>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleReplay}
              className="h-7 rounded-full px-2.5 text-xs"
            >
              <RotateCcw className="size-3" />
              {zh ? "重播" : "Replay"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleCopyCommand}
              className="h-7 rounded-full px-2.5 text-xs"
            >
              {copied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
              {copied ? (zh ? "已复制" : "Copied") : zh ? "复制命令" : "Copy"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
