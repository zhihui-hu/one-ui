import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlockDetailStage from "@/components/blocks/BlockDetailStage";
import { BLOCKS } from "@/lib/blocks";
import { OG_LOCALE, localizePath } from "@/lib/i18n/config";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale } from "@/lib/i18n/params";
import { SITE_NAME } from "@/lib/site";

type BlockPageProps = {
  params: Promise<{ lang: string; category: string; id: string }>;
};

export function generateStaticParams() {
  return BLOCKS.map(({ category, id }) => ({ category, id }));
}

async function resolveBlock(params: BlockPageProps["params"]) {
  const { category, id } = await params;
  const block = BLOCKS.find((item) => item.category === category && item.id === id);
  if (!block) notFound();
  return block;
}

export async function generateMetadata({ params }: BlockPageProps): Promise<Metadata> {
  const block = await resolveBlock(params);
  const lang = await resolveLocale(params);
  const title = lang === "zh" ? `${block.title.zh} · 代码块` : `${block.title.en} Block`;
  const description = block.description[lang];

  return {
    title,
    description,
    alternates: localeAlternates(block.href, lang),
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: localizePath(block.href, lang),
      siteName: SITE_NAME,
      locale: OG_LOCALE[lang],
      type: "website",
    },
  };
}

export default async function BlockPage({ params }: BlockPageProps) {
  const block = await resolveBlock(params);
  return <BlockDetailStage key={block.id} block={block} />;
}
