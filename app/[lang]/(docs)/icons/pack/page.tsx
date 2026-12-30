import type { Metadata } from "next";
import PackIconRouteClient from "@/components/icons/PackIconRouteClient";
import { resolveLocale } from "@/lib/i18n/params";

type Props = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await resolveLocale(params);
  return {
    title: lang === "zh" ? "图标详情" : "Icon Details",
    description:
      lang === "zh"
        ? "自定义图标尺寸、描边，支持复制 JSX、Import 与 SVG。"
        : "Customize icon size and stroke, with JSX, Import, and SVG copy.",
  };
}

export default function Page() {
  return <PackIconRouteClient />;
}
