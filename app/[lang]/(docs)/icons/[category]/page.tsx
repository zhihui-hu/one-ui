import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import IconsGallery from "@/components/icons/IconsGallery";
import { isIconPack } from "@/components/icons/packs";
import { ICON_CATEGORIES, isIconCategory } from "@/lib/catalog-modules";
import { OG_LOCALE, localizePath } from "@/lib/i18n/config";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale } from "@/lib/i18n/params";
import { SITE_NAME } from "@/lib/site";

type CategoryPageProps = {
  params: Promise<{ lang: string; category: string }>;
};

export function generateStaticParams() {
  return ICON_CATEGORIES.map((item) => ({ category: item.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { lang: rawLang, category } = await params;
  const lang = await resolveLocale(Promise.resolve({ lang: rawLang }));
  const isZh = lang === "zh";

  const meta = ICON_CATEGORIES.find((item) => item.slug === category);
  if (!meta) return {};
  const label = isZh ? meta.label.zh : meta.label.en;
  const title = isZh ? `${label} · 图标` : `${label} Icons`;
  const description = isZh
    ? `浏览 One UI「${label}」使用场景下的 ${meta.count.toLocaleString()} 个开源图标，支持中英文搜索与一键复制。`
    : `Browse ${meta.count.toLocaleString()} unified ${label} icons in One UI with instant search and one-click copy.`;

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

export default async function IconsCategoryPage({ params }: CategoryPageProps) {
  const { lang: rawLang, category } = await params;
  if (isIconPack(category)) {
    const lang = await resolveLocale(Promise.resolve({ lang: rawLang }));
    redirect(localizePath(category === "simple-icons" ? "/icons/brands" : "/icons", lang));
  }
  if (!isIconCategory(category)) notFound();
  return <IconsGallery initialCategory={category} />;
}
