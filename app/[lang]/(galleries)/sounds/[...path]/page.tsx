import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Gallery from "@/components/sounds/Gallery";
import { soundCategories } from "@/components/sounds/catalog";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale } from "@/lib/i18n/params";

type Props = { params: Promise<{ lang: string; path: string[] }> };

export function generateStaticParams() {
  return soundCategories.flatMap(({ slug, items }) => [
    { path: [slug] },
    ...items.map((item) => ({ path: [slug, item.slug] })),
  ]);
}

async function resolvePage(params: Props["params"]) {
  const { path } = await params;
  const category = soundCategories.find((entry) => entry.slug === path[0]);
  if (!category || path.length > 2) notFound();
  const cue = category.items.find((item) => item.slug === path[1]);
  if (path.length === 2 && !cue) notFound();
  return { category, cue };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, cue } = await resolvePage(params);
  const lang = await resolveLocale(params);
  const entry = cue ?? category;
  const title = entry.label[lang];
  return {
    title: title + (lang === "zh" ? " · 音效" : " · Sounds"),
    description: lang === "zh"
      ? `试听${title}，调节音量、音高和回声，复制调用示例。`
      : `Preview ${title}, adjust volume, pitch and echo, and copy the code.`,
    alternates: localeAlternates(entry.path, lang),
  };
}

export default async function SoundsPage({ params }: Props) {
  const { category, cue } = await resolvePage(params);
  return <Gallery key={cue?.path ?? category.path} group={category.slug} cue={cue?.name} />;
}
