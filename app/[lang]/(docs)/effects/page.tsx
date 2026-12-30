import type { Metadata } from "next";
import EffectsOverview from "@/components/effects/EffectsOverview";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  return {
    title: lang === "zh" ? "交互动效" : "Effects",
    description:
      lang === "zh"
        ? "探索 3D 点阵、指针粒子、图像转场与动态排版动效，支持实时调参。"
        : "Explore 3D globes, pointer particles, image transitions, and kinetic typography with live controls.",
    alternates: localeAlternates("/effects", lang),
  };
}

export default function EffectsPage() {
  return <EffectsOverview />;
}
