import type { Metadata } from "next";
import BlocksGallery from "@/components/blocks/BlocksGallery";
import { OG_LOCALE, localizePath } from "@/lib/i18n/config";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";
import { SITE_NAME } from "@/lib/site";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const isZh = lang === "zh";
  const title = isZh ? "代码块" : "Blocks";
  const description = isZh
    ? "基于 One UI 打造的开箱即用界面代码块，支持预览、响应式切换与一键复制。"
    : "Ready-to-copy UI blocks built with One UI squircle cards and interactive primitives.";

  return {
    title,
    description,
    alternates: localeAlternates("/blocks", lang),
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: localizePath("/blocks", lang),
      siteName: SITE_NAME,
      locale: OG_LOCALE[lang],
      type: "website",
    },
  };
}

export default async function BlocksPage({ params }: LocaleParams) {
  await resolveLocale(params);
  return <BlocksGallery />;
}
