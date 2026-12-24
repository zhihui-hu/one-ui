"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { DirectionAwareTabs, type DirectionAwareTab } from "@/components/ui/direction-aware-tabs";

export default function Demo() {
  const { lang } = useI18n();
  const zh = lang === "zh";

  const tabs: DirectionAwareTab[] = [
    {
      id: "overview",
      label: zh ? "概览" : "Overview",
      content: (
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">
            {zh ? "项目实时概览" : "Project overview"}
          </p>
          <p className="text-sm text-muted-foreground">
            {zh
              ? "面板内容会根据切换方向从左或从右平滑滑入，并自动适配不同高度。"
              : "Panel content slides left or right based on tab direction and smoothly animates height."}
          </p>
        </div>
      ),
    },
    {
      id: "activity",
      label: zh ? "动态" : "Activity",
      content: (
        <div className="space-y-2.5">
          <p className="text-sm font-medium text-foreground">
            {zh ? "最近部署记录" : "Recent deployments"}
          </p>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2">
              <span className="font-mono text-foreground">v2.4.1</span>
              <span>{zh ? "2 分钟前" : "2m ago"}</span>
            </li>
            <li className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2">
              <span className="font-mono text-foreground">v2.4.0</span>
              <span>{zh ? "3 小时前" : "3h ago"}</span>
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "settings",
      label: zh ? "设置" : "Settings",
      content: (
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">
            {zh ? "工作区偏好" : "Workspace preferences"}
          </p>
          <p className="text-sm text-muted-foreground">
            {zh
              ? "使用方向键、Home 或 End 键可以在标签间快速切换。"
              : "Use Arrow keys, Home, or End to move focus and switch tabs from the keyboard."}
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="grid h-full place-items-center p-6">
      <DirectionAwareTabs tabs={tabs} className="max-w-md" />
    </div>
  );
}
