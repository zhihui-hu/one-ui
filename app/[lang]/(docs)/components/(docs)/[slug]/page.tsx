import { notFound } from "next/navigation";
import { BaseComponentDemo } from "@/components/demos/base";
import JsonLd from "@/components/JsonLd";
import { baseComponentSources } from "@/lib/base-components";
import { componentSlug } from "@/lib/components";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";
import { componentJsonLd, componentPageMetadata } from "@/lib/seo";

const BASE_SLUGS = new Set(
  baseComponentSources.map((item) => componentSlug(item.href)),
);

type SlugParams = {
  params: Promise<{ lang: string; slug: string }>;
};

export function generateStaticParams() {
  return [...BASE_SLUGS].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: SlugParams) {
  const resolved = await params;
  if (!BASE_SLUGS.has(resolved.slug)) return {};
  const lang = await resolveLocale(params as LocaleParams["params"]);
  return componentPageMetadata(`/components/${resolved.slug}`, lang);
}

export default async function ComponentSlugPage({ params }: SlugParams) {
  const resolved = await params;
  if (!BASE_SLUGS.has(resolved.slug)) {
    notFound();
  }

  const lang = await resolveLocale(params as LocaleParams["params"]);
  const href = `/components/${resolved.slug}`;

  return (
    <>
      <JsonLd data={componentJsonLd(href, lang)} />
      <BaseComponentDemo slug={resolved.slug} />
    </>
  );
}
