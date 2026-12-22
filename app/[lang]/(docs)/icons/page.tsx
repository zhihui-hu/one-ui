import type { Metadata } from "next";
import IconsGallery from "@/components/icons/IconsGallery";
import { OG_LOCALE, localizePath } from "@/lib/i18n/config";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";
import { SITE_NAME } from "@/lib/site";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const title = lang === "zh" ? "图标" : "Icons";
  const description =
    lang === "zh"
      ? "精选 Lucide 图标库，支持实时搜索、尺寸与描边调整以及一键复制。"
      : "Curated Lucide icons with instant search, size and stroke controls, and one-click copy.";

  return {
    title,
    description,
    alternates: localeAlternates("/icons", lang),
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: localizePath("/icons", lang),
      siteName: SITE_NAME,
      locale: OG_LOCALE[lang],
      type: "website",
    },
  };
}

export default async function IconsPage() {
  return <IconsGallery />;
}
