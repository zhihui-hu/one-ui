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
      ? "内置 Lucide、Tabler、Phosphor、MingCute、Remix、Heroicons 与 Simple Icons 共 24,598 个开源图标，支持实时搜索、按需懒加载与一键复制。"
      : "24,598 open-source icons across Lucide, Tabler, Phosphor, MingCute, Remix, Heroicons, and Simple Icons with instant search, lazy loading, and one-click copy.";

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
