import { notFound } from "next/navigation";
import { BaseComponentPreview } from "@/components/demos/base";
import Showcase from "@/components/demos/Showcase";
import { hasShowcase, showcaseSources } from "@/lib/showcase";
import { AgentDemo } from "@/components/demos/agent";
import JsonLd from "@/components/JsonLd";
import { agentComponentSources, isAgentSlug } from "@/lib/agent-components";
import { baseComponentSources } from "@/lib/base-components";
import { componentSlug } from "@/lib/components";
import { resolveLocale } from "@/lib/i18n/params";
import { componentJsonLd, componentPageMetadata } from "@/lib/seo";

const DEMO_SLUGS = new Set(
  [...baseComponentSources, ...agentComponentSources, ...showcaseSources].map((item) => componentSlug(item.href)),
);

type SlugParams = {
  params: Promise<{ lang: string; slug: string }>;
};

export function generateStaticParams() {
  return [...DEMO_SLUGS].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: SlugParams) {
  const resolved = await params;
  if (!DEMO_SLUGS.has(resolved.slug)) return {};
  const lang = await resolveLocale(params);
  return componentPageMetadata(`/components/${resolved.slug}`, lang);
}

export default async function ComponentSlugPage({ params }: SlugParams) {
  const resolved = await params;
  const lang = await resolveLocale(params);
  if (!DEMO_SLUGS.has(resolved.slug)) {
    notFound();
  }

  const href = `/components/${resolved.slug}`;

  return (
    <>
      <JsonLd data={componentJsonLd(href, lang)} />
      {hasShowcase(resolved.slug) ? (
        <Showcase slug={resolved.slug} />
      ) : isAgentSlug(resolved.slug) ? (
        <AgentDemo slug={resolved.slug} />
      ) : (
        <BaseComponentPreview slug={resolved.slug} />
      )}
    </>
  );
}
