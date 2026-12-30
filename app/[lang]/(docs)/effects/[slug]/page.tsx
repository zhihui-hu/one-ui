import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EffectDetailStage from "@/components/effects/EffectDetailStage";
import { effectPages, getEffectMeta } from "@/components/effects/catalog";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale } from "@/lib/i18n/params";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return effectPages.map(({ slug }) => ({ slug }));
}

async function resolveEffect(params: Props["params"]) {
  const { slug } = await params;
  const item = effectPages.find((entry) => entry.slug === slug);
  if (!item) notFound();
  return item;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await resolveEffect(params);
  const meta = getEffectMeta(item.slug);
  const lang = await resolveLocale(params);
  const name = item.label[lang];
  return {
    title: name + (lang === "zh" ? " · 动效" : " · Effects"),
    description: meta.description[lang],
    alternates: localeAlternates(item.path, lang),
  };
}

export default async function EffectPage({ params }: Props) {
  const item = await resolveEffect(params);
  return <EffectDetailStage slug={item.slug} />;
}
