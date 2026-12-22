"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GlassSlider } from "@/components/ui/glass-slider";
import { Switch } from "@/components/ui/switch";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { cn } from "@/lib/utils";

type DensityMode = "compact" | "default" | "comfortable";

export default function AppearanceBlock({ isZh = false }: { isZh?: boolean }) {
  const [fontScale, setFontScale] = React.useState(100);
  const [radius, setRadius] = React.useState(24);
  const [density, setDensity] = React.useState<DensityMode>("default");
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const densityOptions: GlassTabOption<DensityMode>[] = [
    { value: "compact", label: isZh ? "紧凑" : "Compact" },
    { value: "default", label: isZh ? "标准" : "Default" },
    { value: "comfortable", label: isZh ? "宽松" : "Comfortable" },
  ];

  const paddingClass =
    density === "compact"
      ? "p-2.5"
      : density === "comfortable"
        ? "p-5"
        : "p-3.5";

  return (
    <div className="mx-auto w-full max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {isZh ? "外观与显示" : "Appearance & Display"}
          </CardTitle>
          <CardDescription>
            {isZh
              ? "实时调节字号缩放、圆角弧度、布局密度与动效开关。"
              : "Tune font scale, corner radius, density, and motion preferences."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {isZh ? "界面密度" : "Layout density"}
            </span>
            <GlassTabs
              aria-label={isZh ? "界面密度" : "Layout density"}
              options={densityOptions}
              value={density}
              onValueChange={setDensity}
              size="sm"
            />
          </div>

          <GlassSlider
            label={isZh ? "字体缩放 (%)" : "Font scale (%)"}
            value={fontScale}
            min={90}
            max={115}
            step={1}
            onValueChange={setFontScale}
            className="max-w-none"
          />

          <GlassSlider
            label={isZh ? "卡片圆角 (px)" : "Corner radius (px)"}
            value={radius}
            min={12}
            max={32}
            step={2}
            onValueChange={setRadius}
            className="max-w-none"
          />

          <div className="flex items-center justify-between gap-4 rounded-xl bg-muted/50 px-3.5 py-3">
            <div className="min-w-0">
              <div className="text-sm font-medium">
                {isZh ? "减弱动态效果" : "Reduce motion"}
              </div>
              <div className="text-xs text-muted-foreground">
                {isZh
                  ? "关闭弹簧过渡，改用更轻量的状态切换。"
                  : "Minimize spring transitions across interactive controls."}
              </div>
            </div>
            <Switch
              size="sm"
              checked={reducedMotion}
              onCheckedChange={setReducedMotion}
              aria-label={isZh ? "减弱动态效果" : "Reduce motion"}
            />
          </div>

          <div
            style={{
              borderRadius: `${radius}px`,
              fontSize: `${fontScale}%`,
            }}
            className={cn(
              "border border-foreground/10 bg-muted/40",
              !reducedMotion && "motion-safe:transition-all motion-safe:duration-200",
              paddingClass,
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">
                {isZh ? "实时预览卡片" : "Live preview surface"}
              </span>
              <Badge variant="secondary" className="font-mono text-[11px]">
                {radius}px · {fontScale}%
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {reducedMotion
                ? isZh
                  ? "已开启减弱动态效果。"
                  : "Reduced motion is active."
                : isZh
                  ? "拖动滑块或切换密度即可查看布局变化。"
                  : "Adjust sliders or density tabs to preview changes live."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
