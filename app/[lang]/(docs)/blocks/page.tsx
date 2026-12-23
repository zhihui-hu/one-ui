import type { Metadata } from "next";
import BlocksOverview from "@/components/blocks/BlocksOverview";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  return {
    title: lang === "zh" ? "代码块" : "Blocks",
    description:
      lang === "zh"
        ? "可直接交互的组合区块示例，支持响应式预览与一键复制源码。"
        : "Interactive production blocks with responsive previews and copyable source.",
    alternates: localeAlternates("/blocks", lang),
  };
}

export default function BlocksPage() {
  return <BlocksOverview />;
}
