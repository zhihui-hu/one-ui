import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlocksGallery from "@/components/blocks/BlocksGallery";
import { BLOCK_CATEGORIES, isBlockCategory } from "@/lib/catalog-modules";
import { OG_LOCALE, localizePath } from "@/lib/i18n/config";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale } from "@/lib/i18n/params";
import { SITE_NAME } from "@/lib/site";

type CategoryPageProps = {
  params: Promise<{ lang: string; category: string }>;
};

export function generateStaticParams() {
  return BLOCK_CATEGORIES.map((item) => ({ category: item.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { lang: rawLang, category } = await params;
  const lang = await resolveLocale(Promise.resolve({ lang: rawLang }));
  const meta = BLOCK_CATEGORIES.find((item) => item.slug === category);
  if (!meta) return {};
  const isZh = lang === "zh";
  const label = isZh ? meta.label.zh : meta.label.en;
  const title = isZh ? `${label} · 代码块` : `${label} Blocks`;
  const description = isZh
    ? `浏览 One UI ${label} 分类下的可交互代码块，支持预览与一键复制。`
    : `Browse interactive ${label} UI blocks built with One UI.`;

  return {
    title,
    description,
    alternates: localeAlternates(meta.href, lang),
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: localizePath(meta.href, lang),
      siteName: SITE_NAME,
      locale: OG_LOCALE[lang],
      type: "website",
    },
  };
}

export default async function BlocksCategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  if (!isBlockCategory(category)) notFound();
  return <BlocksGallery initialCategory={category} />;
}
