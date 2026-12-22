import { notFound } from "next/navigation";
import BlockRedirect from "@/components/blocks/BlockRedirect";
import { BLOCK_CATEGORIES } from "@/lib/catalog-modules";

type CategoryPageProps = {
  params: Promise<{ lang: string; category: string }>;
};

export function generateStaticParams() {
  return BLOCK_CATEGORIES.map((item) => ({ category: item.slug }));
}

export default async function BlocksCategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const first = BLOCK_CATEGORIES.find((group) => group.slug === category)?.items[0];
  if (!first) notFound();
  return <BlockRedirect first={first} />;
}
