import type { Metadata } from "next";
import ComponentCard from "@/components/gallery/ComponentCard";
import { components, localizeSections } from "@/lib/components";
import { localizePath } from "@/lib/i18n/config";
import { format } from "@/lib/i18n/format";
import { getMessages } from "@/lib/i18n/messages";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";
import { rich } from "@/lib/i18n/rich";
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
      <main
        id="component-docs"
        className="mx-auto w-full max-w-6xl px-1 pb-16 pt-14 sm:px-6"
      >
        <header className="flex flex-col items-center gap-3 text-center">
          <h1 className="page-title max-w-2xl">
            {format(m.common.componentsCount, { count: components.length })}
          </h1>
          <p className="page-intro max-w-lg text-balance text-muted-foreground">
            {rich(m.home.componentsSub, {
              mcp: (text) => (
                <a
                  href={localizePath("/mcp", lang)}
                  className="text-foreground underline decoration-foreground/25 underline-offset-4"
                >
                  {text}
                </a>
              ),
            })}{" "}
            <span className="hidden [@media(hover:hover)]:inline">
              <span className="text-accent-foreground">[</span>
              {m.home.hoverToPlay}
              <span className="text-accent-foreground">]</span>
            </span>
          </p>
        </header>

        <nav
          aria-label={lang === "zh" ? "组件分类" : "Component categories"}
          className="no-scrollbar mt-6 flex gap-1.5 overflow-x-auto py-1 sm:flex-wrap sm:justify-center"
        >
          {sections.map(({ id }) => (
            <a
              key={id}
              href={`#${id}`}
              className="nav-text shrink-0 rounded-full bg-muted px-3 py-1.5 text-foreground/80 hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:transition-colors"
            >
              {m.common.categories[id]}
            </a>
          ))}
        </nav>

        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="mt-10 scroll-mt-6"
          >
            <h2 className="section-title flex items-center gap-2">
              {m.common.categories[section.id]}
              <span className="rounded-md bg-muted px-1.5 font-mono text-xs leading-5 font-medium tracking-normal text-muted-foreground">
                {section.items.length}
              </span>
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {section.items.map((item) => (
                <ComponentCard key={item.href} item={item} />
              ))}
            </div>
          </section>
        ))}
      </main>
    </>
  );
}
