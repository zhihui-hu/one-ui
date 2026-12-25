"use client";

import { useMemo } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { TerminalAnimation, type TerminalStep } from "@/components/ui/terminal-animation";

export default function Demo() {
  const { lang } = useI18n();
  const zh = lang === "zh";

  const steps = useMemo<TerminalStep[]>(
    () => [
      {
        command: "npx shadcn@latest add https://one-ui.dev/r/dock.json",
        output: [
          { text: zh ? "正在检查组件注册表..." : "Checking registry...", type: "muted" },
          { text: zh ? "已解析依赖: motion, lucide-react" : "Resolved dependencies: motion, lucide-react", type: "info" },
          { text: zh ? "已写入 components/ui/dock.tsx" : "Created components/ui/dock.tsx", type: "success" },
        ],
      },
      {
        command: "pnpm build",
        output: [
          { text: zh ? "正在编译 12 个路由..." : "Compiling 12 routes...", type: "output" },
          { text: zh ? "构建完成，用时 1.4s" : "Build succeeded in 1.4s", type: "success" },
        ],
      },
    ],
    [zh],
  );

  return (
    <div className="grid h-full place-items-center p-6">
      <TerminalAnimation
        steps={steps}
        title={zh ? "zsh : one-ui" : "zsh : one-ui"}
        className="max-w-lg"
      />
    </div>
  );
}
