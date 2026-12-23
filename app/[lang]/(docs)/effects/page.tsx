import type { Metadata } from "next";
import Gallery from "@/components/effects/Gallery";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  return {
    title: lang === "zh" ? "交互动效" : "Effects",
    description: lang === "zh" ? "体验粒子、图像和文字动效，调整交互参数。" : "Explore interactive particles, image transitions and typography with live controls.",
    alternates: localeAlternates("/effects", lang),
  };
}

export default function EffectsPage() {
  return <Gallery />;
}
