import type { Metadata } from "next";
import Link from "next/link";
import CodeBlock from "@/components/ui/code-block";
import { CONTACT_EMAIL } from "@/lib/components";
import { GUIDE_PATHS, type GuidePageKey } from "@/lib/guide-pages";
import { localizePath, OG_LOCALE, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { localeAlternates } from "@/lib/i18n/metadata";
import { rich } from "@/lib/i18n/rich";
import { MCP_CLI, MCP_COMPONENTS_JSON } from "@/lib/mcp";
import { registryItemUrl, SITE_NAME, SITE_REPO } from "@/lib/site";
import { cn } from "@/lib/utils";

const linkClass = "text-accent-foreground underline decoration-current/30 underline-offset-4";
const installationExamples: Record<string, { code: string; language: string }> = {
  install: { code: `npx shadcn@latest add ${registryItemUrl("fluid-orb")}`, language: "bash" },
  registry: { code: MCP_COMPONENTS_JSON, language: "json" },
  "short-command": { code: MCP_CLI, language: "bash" },
};

export function guideMetadata(page: GuidePageKey, lang: Locale): Metadata {
  const { title, description } = getMessages(lang).guides.pages[page];
  const path = GUIDE_PATHS[page];
  return {
    title,
    description,
    alternates: localeAlternates(path, lang),
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: localizePath(path, lang),
      locale: OG_LOCALE[lang],
      siteName: SITE_NAME,
      type: "website",
    },
  };
}

export default function GuidePage({ page, lang }: { page: GuidePageKey; lang: Locale }) {
  const { guides } = getMessages(lang);
  const content = guides.pages[page];
  const localLink = (path: string) => (label: string) => (
    <Link href={localizePath(path, lang)} className={linkClass}>
      {label}
    </Link>
  );
  const links = {
    components: localLink("/components"),
    installation: localLink(GUIDE_PATHS.installation),
    theming: localLink(GUIDE_PATHS.theming),
    ai: localLink("/mcp"),
    shadcn: (label: string) => (
      <a href="https://ui.shadcn.com/docs/installation" className={linkClass}>
        {label}
      </a>
    ),
    email: () => (
      <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>{CONTACT_EMAIL}</a>
    ),
    github: (label: string) => <a href={SITE_REPO} className={linkClass}>{label}</a>,
  };

  return (
    <>
      <main className="mx-auto w-full max-w-3xl px-1 py-12 sm:px-6">
        <article className="min-w-0">
          <header className="border-b border-border pb-6">
            <h1 className="font-runde text-4xl font-bold tracking-tight sm:text-5xl">
              {content.title}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
              {content.description}
            </p>
          </header>
          <div className="mt-7 flex flex-col gap-7">
            {content.sections.map((section) => {
              const example = page === "installation" ? installationExamples[section.id] : undefined;
              return (
                <section key={section.id} id={section.id} className="scroll-mt-6">
                  <h2 className="font-runde text-xl font-semibold tracking-tight">
                    {page === "changelog" ? (
                      <time dateTime={section.id}>{section.heading}</time>
                    ) : section.heading}
                  </h2>
                  <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
                    {rich(section.body, links)}
                  </p>
                  {example && (
                    <CodeBlock
                      {...example}
                      showFrame={false}
                      showLineNumbers={false}
                      className="mt-4 rounded-xl bg-muted p-3"
                    />
                  )}
                </section>
              );
            })}
          </div>
          {page === "changelog" && (
            <a href={`${SITE_REPO}/commits/main`} className={cn(linkClass, "mt-9 inline-block text-sm")}>
              {guides.commitHistory}
            </a>
          )}
        </article>
      </main>
    </>
  );
}
