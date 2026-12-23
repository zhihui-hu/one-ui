import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlocksOverview from "@/components/blocks/BlocksOverview";
import { BLOCK_CATEGORIES } from "@/lib/catalog-modules";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale } from "@/lib/i18n/params";

type CategoryPageProps = {
  params: Promise<{ lang: string; category: string }>;
};

export function generateStaticParams() {
  return BLOCK_CATEGORIES.map((item) => ({ category: item.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const group = BLOCK_CATEGORIES.find((item) => item.slug === category);
  if (!group) notFound();
  const lang = await resolveLocale(params);
  return {
    title:
      lang === "zh"
        ? `${group.label.zh} · 代码块`
        : `${group.label.en} · Blocks`,
    alternates: localeAlternates(`/blocks/${category}`, lang),
  };
}

export default async function BlocksCategoryPage({
  params,
}: CategoryPageProps) {
  const { category } = await params;
  const group = BLOCK_CATEGORIES.find((item) => item.slug === category);
  if (!group) notFound();
  return <BlocksOverview initialCategory={category} />;
}
