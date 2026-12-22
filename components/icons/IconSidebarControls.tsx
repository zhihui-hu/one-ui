"use client";

import { useMemo } from "react";
import { RotateCcw } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  useIconControls,
  type IconCopyFormat,
} from "@/components/icons/IconControlsContext";
import { GlassSlider } from "@/components/ui/glass-slider";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { cn } from "@/lib/utils";

export function IconSidebarControls({ className }: { className?: string }) {
  const { lang } = useI18n();
  const isZh = lang === "zh";
  const {
    iconSize,
    setIconSize,
    strokeWidth,
    setStrokeWidth,
    copyFormat,
    setCopyFormat,
    reset,
  } = useIconControls();

  const formatOptions = useMemo<readonly GlassTabOption<IconCopyFormat>[]>(
    () => [
      { value: "jsx", label: "JSX" },
      { value: "import", label: isZh ? "导入" : "Import" },
      { value: "name", label: isZh ? "名称" : "Name" },
    ],
    [isZh],
  );

  const isModified =
    iconSize !== 20 || strokeWidth !== 2 || copyFormat !== "jsx";

  return (
    <div
      data-slot="icon-sidebar-controls"
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-sidebar-border/70 bg-background/70 p-3 dark:bg-[#1C1C1E]/80",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-sidebar-foreground/60">
          {isZh ? "全局样式" : "Display"}
        </span>
        {isModified && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            {isZh ? "重置" : "Reset"}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {isZh ? "尺寸" : "Size"}
          </span>
          <span className="font-mono text-[11px] font-medium tabular-nums text-foreground">
            {iconSize}px
          </span>
        </div>
        <GlassSlider
          aria-label={isZh ? "图标尺寸" : "Icon size"}
          min={16}
          max={32}
          step={2}
          value={iconSize}
          onValueChange={setIconSize}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {isZh ? "描边" : "Stroke"}
          </span>
          <span className="font-mono text-[11px] font-medium tabular-nums text-foreground">
            {strokeWidth.toFixed(strokeWidth % 1 === 0 ? 0 : 2)}
          </span>
        </div>
        <GlassSlider
          aria-label={isZh ? "描边粗细" : "Stroke width"}
          min={1}
          max={3}
          step={0.25}
          value={strokeWidth}
          onValueChange={setStrokeWidth}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs text-muted-foreground">
          {isZh ? "复制格式" : "Copy format"}
        </span>
        <GlassTabs
          aria-label={isZh ? "复制格式" : "Copy format"}
          size="sm"
          options={formatOptions}
          value={copyFormat}
          onValueChange={setCopyFormat}
          className="grid w-full grid-cols-3"
        />
      </div>
    </div>
  );
}
