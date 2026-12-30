import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IconDetailPage from "@/components/icons/IconDetailPage";
import { ICONS, findIcon } from "@/components/icons/catalog";
import { getIconPackMeta, isIconPack } from "@/components/icons/packs";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale } from "@/lib/i18n/params";

type Props = {
  params: Promise<{ lang: string; category: string; name: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return ICONS.map(({ category, name }) => ({ category, name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, name } = await params;
  const lang = await resolveLocale(params);

  if (isIconPack(category)) {
    const pack = getIconPackMeta(category);
    const label = lang === "zh" ? pack.zhName : pack.name;
    return {
      title: lang === "zh" ? `${name} · ${label} 图标` : `${name} · ${label}`,
      description:
        lang === "zh"
          ? `自定义 ${label} 图标 ${name} 的尺寸、描边，支持复制 JSX、Import 与 SVG。`
          : `Customize size and stroke for ${name} from ${label}, with JSX, Import, and SVG copy.`,
      alternates: localeAlternates(`/icons/${category}/${name}`, lang),
    };
  }

  const entry = findIcon(category, name);
  if (!entry) notFound();
  return {
    title:
      lang === "zh" ? `${entry.name} · 图标` : `${entry.name} · Icons`,
    description:
      lang === "zh"
        ? `自定义 ${entry.name} 图标的尺寸、描边与复制格式。`
        : `Customize size, stroke width, and copy snippet for ${entry.name}.`,
    alternates: localeAlternates(`/icons/${entry.category}/${entry.name}`, lang),
  };
}

export default async function Page({ params }: Props) {
  const { category, name } = await params;
  if (isIconPack(category)) {
    return <IconDetailPage pack={category} iconName={name} />;
  }
  const entry = findIcon(category, name);
  if (!entry) notFound();
  return <IconDetailPage iconName={entry.name} />;
}
