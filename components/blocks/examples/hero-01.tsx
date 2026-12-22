"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HeroBlock({ isZh = false }: { isZh?: boolean }) {
  const [actionNote, setActionNote] = React.useState<"idle" | "started" | "docs">(
    "idle",
  );

  const stats = [
    { value: "89", label: isZh ? "精选组件" : "Components" },
    { value: "22", label: isZh ? "界面代码块" : "UI Blocks" },
    { value: "100%", label: isZh ? "源码可控" : "Copy & Own" },
  ];

  return (
    <div className="@container relative overflow-hidden rounded-3xl border border-black/[0.08] bg-gradient-to-br from-sky-500/14 via-white to-indigo-500/14 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-10px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:from-sky-500/15 dark:via-[#161618] dark:to-indigo-500/15 dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_14px_34px_-10px_rgba(0,0,0,0.6)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-6 size-56 rounded-full bg-primary/15 blur-3xl"
      />

      <Card variant="glass" className="mx-auto max-w-2xl">
        <CardHeader className="items-center text-center">
          <Badge variant="secondary" className="mb-1">
            {isZh ? "One UI v2.0 正式发布" : "Introducing One UI v2.0"}
          </Badge>
          <CardTitle className="font-runde text-2xl font-bold tracking-tight @sm:text-3xl">
            {isZh
              ? "为现代产品打造的超椭圆组件体系"
              : "Tactile squircle interfaces, built to ship."}
          </CardTitle>
          <CardDescription className="max-w-lg text-sm">
            {isZh
              ? "融合液态玻璃质感、平滑圆角与无障碍交互，直接复制到你的 React 项目中。"
              : "Liquid glass controls, continuous corners, and accessible blocks ready to drop into your React app."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-6">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button type="button" onClick={() => setActionNote("started")}>
              {isZh ? "立即开始" : "Get started"}
              <ArrowUpRight className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setActionNote("docs")}
            >
              {isZh ? "浏览组件文档" : "Browse components"}
            </Button>
          </div>

          {actionNote !== "idle" && (
            <p className="break-all text-xs text-muted-foreground">
              {actionNote === "started"
                ? isZh
                  ? "安装命令 npx shadcn@latest add https://ui.huzhihui.com/r/hero-01.json"
                  : "Run npx shadcn@latest add https://ui.huzhihui.com/r/hero-01.json"
                : isZh
                  ? "可在左侧导航切换查看全部组件与代码块。"
                  : "Use the left sidebar to explore all components and blocks."}
            </p>
          )}

          <div className="grid w-full grid-cols-3 gap-3 border-t border-foreground/10 pt-5 text-center">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-0.5">
                <span className="font-mono text-xl font-bold tracking-tight @sm:text-2xl">
                  {stat.value}
                </span>
                <span className="text-xs text-muted-foreground">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
