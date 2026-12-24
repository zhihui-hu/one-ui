"use client";

import * as React from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { FlutedGlass } from "@/components/ui/fluted-glass";

export default function Demo() {
  const { lang } = useI18n();
  const isZh = lang === "zh";
  const [orientation, setOrientation] = React.useState<"vertical" | "horizontal">(
    "vertical",
  );
  const [flutes, setFlutes] = React.useState(18);
  const [animate, setAnimate] = React.useState(true);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 px-6 py-4">
      <div className="relative grid aspect-16/10 w-full max-w-lg place-items-center overflow-hidden rounded-3xl bg-[#11131a] p-6">
        <div
          aria-hidden="true"
          className="absolute -top-10 -left-8 size-48 rounded-full bg-[#ff6b4a] blur-xl"
        />
        <div
          aria-hidden="true"
          className="absolute right-6 -bottom-12 size-52 rounded-full bg-[#4f7cff] blur-xl"
        />
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 size-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffd166] opacity-85 blur-lg"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none select-none font-runde text-6xl font-bold tracking-tighter text-white/85 sm:text-7xl"
        >
          GLASS
        </span>

        <FlutedGlass
          flutes={flutes}
          orientation={orientation}
          blur={8}
          animate={animate}
          className="absolute inset-4 flex flex-col justify-between p-5 text-white"
        >
          <div className="flex items-center justify-between text-xs font-medium tracking-wide uppercase opacity-90">
            <span>{isZh ? "长虹玻璃" : "Fluted Glass"}</span>
            <span className="font-mono">{flutes} ribs</span>
          </div>
          <div>
            <p className="font-runde text-lg font-semibold leading-snug">
              {isZh ? "纯 CSS 折射光影" : "Pure CSS refractive ribs"}
            </p>
            <p className="mt-1 text-xs text-white/80">
              {isZh
                ? "零 WebGL 开销，支持自定义棱纹密度与方向。"
                : "Zero WebGL overhead with tunable flute density and direction."}
            </p>
          </div>
        </FlutedGlass>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={orientation === "vertical" ? "default" : "outline"}
          onClick={() =>
            setOrientation((prev) =>
              prev === "vertical" ? "horizontal" : "vertical",
            )
          }
        >
          {orientation === "vertical"
            ? isZh
              ? "竖向棱纹"
              : "Vertical"
            : isZh
              ? "横向棱纹"
              : "Horizontal"}
        </Button>

        {([12, 18, 28] as const).map((count) => (
          <Button
            key={count}
            type="button"
            size="sm"
            variant={flutes === count ? "secondary" : "outline"}
            onClick={() => setFlutes(count)}
          >
            {count}
          </Button>
        ))}

        <Button
          type="button"
          size="sm"
          variant={animate ? "default" : "outline"}
          onClick={() => setAnimate((prev) => !prev)}
        >
          {animate
            ? isZh
              ? "流光开启"
              : "Shimmer on"
            : isZh
              ? "流光关闭"
              : "Shimmer off"}
        </Button>
      </div>
    </div>
  );
}
