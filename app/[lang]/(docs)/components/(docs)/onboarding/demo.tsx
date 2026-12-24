"use client";

import { useState } from "react";
import { Keyboard, Layers, Sparkles } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Onboarding, type OnboardingStep } from "@/components/ui/onboarding";

export default function Demo() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<"active" | "done" | "skipped">("active");

  const steps: OnboardingStep[] = [
    {
      id: "workspace",
      badge: zh ? "新功能" : "New",
      title: zh ? "按模块组织工作区" : "Organize your workspace",
      description: zh
        ? "把常用视图和组件固定到侧边栏，随时在多个项目间无感切换。"
        : "Pin your favorite views and components to the sidebar and switch projects without losing context.",
      media: (
        <div className="grid size-16 place-items-center rounded-2xl bg-primary/12 text-primary">
          <Layers className="size-8" aria-hidden="true" />
        </div>
      ),
    },
    {
      id: "shortcuts",
      badge: zh ? "效率" : "Speed",
      title: zh ? "全键盘快捷操作" : "Keyboard-first navigation",
      description: zh
        ? "按下 Command+K 打开命令面板，无需离开键盘即可搜索和触发操作。"
        : "Press Command+K to open the command palette, jump between routes, and run actions without touching the mouse.",
      media: (
        <div className="grid size-16 place-items-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
          <Keyboard className="size-8" aria-hidden="true" />
        </div>
      ),
    },
    {
      id: "ready",
      badge: zh ? "准备就绪" : "Ready",
      title: zh ? "开始构建你的界面" : "Start building",
      description: zh
        ? "所有设置已同步完成，现在可以直接进入编辑器开始创作。"
        : "Your preferences are synced and ready. Jump straight into the editor whenever you like.",
      media: (
        <div className="grid size-16 place-items-center rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
          <Sparkles className="size-8" aria-hidden="true" />
        </div>
      ),
    },
  ];

  if (status !== "active") {
    return (
      <div className="grid h-full place-items-center p-6">
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-background px-6 py-5 text-center shadow-xs">
          <p className="text-sm font-medium text-foreground">
            {status === "done"
              ? zh ? "引导已完成" : "Onboarding completed"
              : zh ? "已跳过引导" : "Onboarding skipped"}
          </p>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setStatus("active");
            }}
            className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:bg-muted"
          >
            {zh ? "重新体验" : "Restart"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid h-full place-items-center p-6">
      <Onboarding
        steps={steps}
        step={step}
        onStepChange={setStep}
        onComplete={() => setStatus("done")}
        onSkip={() => setStatus("skipped")}
        labels={
          zh
            ? { skip: "跳过", back: "上一步", next: "下一步", done: "完成" }
            : undefined
        }
      />
    </div>
  );
}
