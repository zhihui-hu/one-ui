"use client";

import dynamic from "next/dynamic";
import { useI18n } from "@/components/i18n/I18nProvider";
import charts from "@/lib/showcase-charts.json";
import controls from "@/lib/showcase-controls.json";
import media from "@/lib/showcase-media.json";

type Props = { isZh?: boolean };

const demos = {
  ...Object.fromEntries(charts.map(({ slug }) => [slug, dynamic<Props>(() => import("./showcase-charts").then((m) => m.demos[slug]))])),
  ...Object.fromEntries(controls.map(({ slug }) => [slug, dynamic<Props>(() => import("./showcase-controls").then((m) => m.demos[slug]))])),
  ...Object.fromEntries(media.map(({ slug }) => [slug, dynamic<Props>(() => import("./showcase-media").then((m) => m.demos[slug]))])),
};

export default function Showcase({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const { lang } = useI18n();
  const Demo = demos[slug];
  if (!Demo) return null;
  return (
    <div inert={compact} aria-hidden={compact || undefined} className={compact
      ? "pointer-events-none flex size-full items-center justify-center overflow-hidden"
      : "flex h-full min-w-0 flex-col overflow-auto overscroll-contain px-1 py-6 md:px-4 md:py-20"}>
      <div className={compact
        ? "@container flex w-[168%] shrink-0 scale-[0.54] justify-center"
        : "@container mx-auto my-auto flex w-full max-w-4xl shrink-0 justify-center"}>
        <Demo isZh={lang === "zh"} />
      </div>
    </div>
  );
}
