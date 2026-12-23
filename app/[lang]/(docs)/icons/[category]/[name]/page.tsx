import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IconDetailPage from "@/components/icons/IconDetailPage";
import { ICONS, findIcon } from "@/components/icons/catalog";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale } from "@/lib/i18n/params";

type Props = {
  params: Promise<{ lang: string; category: string; name: string }>;
};

export function generateStaticParams() {
  return ICONS.map(({ category, name }) => ({ category, name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, name } = await params;
  const entry = findIcon(category, name);
  if (!entry) notFound();
  const lang = await resolveLocale(params);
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
  const entry = findIcon(category, name);
  if (!entry) notFound();
  return <IconDetailPage iconName={entry.name} />;
}
