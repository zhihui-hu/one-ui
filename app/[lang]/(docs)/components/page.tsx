import type { Metadata } from "next";
import ComponentsGallery from "@/components/gallery/ComponentsGallery";
import { components, localizeSections } from "@/lib/components";
import { getMessages } from "@/lib/i18n/messages";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";
import { componentsJsonLd } from "@/lib/seo";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const { meta } = getMessages(lang);
  return {
    title: meta.componentsTitle,
    description: meta.componentsDescription,
    keywords: meta.keywords,
    alternates: localeAlternates("/components", lang),
  };
}

export default async function ComponentsIndexPage({ params }: LocaleParams) {
  const lang = await resolveLocale(params);
  const m = getMessages(lang);
  const sections = localizeSections(m.components);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(componentsJsonLd(lang)),
        }}
      />
      <ComponentsGallery sections={sections} totalCount={components.length} />
    </>
  );
}
