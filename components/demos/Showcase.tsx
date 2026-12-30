"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import { AutoScalePreview } from "@/components/catalog/DemoPlayer";
import { useI18n } from "@/components/i18n/I18nProvider";
import { chartDemos } from "./showcase-charts";
import controls from "@/lib/showcase-controls.json";
import media from "@/lib/showcase-media.json";

type Props = { isZh?: boolean };

const demos: Record<string, ComponentType<Props>> = {
  ...chartDemos,
  ...Object.fromEntries(controls.map(({ slug }) => [slug, dynamic<Props>(() => import("./showcase-controls").then((m) => m.demos[slug]))])),
  ...Object.fromEntries(media.map(({ slug }) => [slug, dynamic<Props>(() => import("./showcase-media").then((m) => m.demos[slug]))])),
};

export default function Showcase({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const { lang } = useI18n();
  const Demo = demos[slug];
  if (!Demo) return null;

  if (compact) {
    return (
      <AutoScalePreview padding={18}>
        <div className="@container flex w-[460px] shrink-0 justify-center p-2">
          <Demo isZh={lang === "zh"} />
        </div>
      </AutoScalePreview>
    );
  }

  return (
    <div className="flex h-full min-w-0 flex-col overflow-auto overscroll-contain px-1 py-6 md:px-4 md:py-20">
      <div className="@container mx-auto my-auto flex w-full max-w-4xl shrink-0 justify-center">
        <Demo isZh={lang === "zh"} />
      </div>
    </div>
  );
}
