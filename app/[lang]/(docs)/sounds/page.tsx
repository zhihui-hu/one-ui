import type { Metadata } from "next";
import Gallery from "@/components/sounds/Gallery";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  return {
    title: lang === "zh" ? "交互音效" : "Sounds",
    description: lang === "zh" ? "试听交互音效，调整音量、音高和回声，复制调用代码。" : "Preview synthesized UI sounds, adjust pitch, volume and echo, and copy the result.",
    alternates: localeAlternates("/sounds", lang),
  };
}

export default function SoundsPage() {
  return <Gallery />;
}
