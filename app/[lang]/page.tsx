import type { Metadata } from "next";
import Link from "next/link";
import GooeyNavbar from "@/components/GooeyNavbar";
import HeroCta from "@/components/HeroCta";
import HeroIntro from "@/components/HeroIntro";
import ComponentsShowcase from "@/components/ComponentsShowcase";
import Footer from "@/components/Footer";
import SpiderWebs from "@/components/SpiderWebs";
import DiwaliLights from "@/components/DiwaliLights";
import { I18nScope } from "@/components/i18n/I18nProvider";
import { componentSlug, components } from "@/lib/components";
import { localizePath } from "@/lib/i18n/config";
import { getHomeComponentTranslations, getMessages } from "@/lib/i18n/messages";
import { localeAlternates } from "@/lib/i18n/metadata";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";
import { rich } from "@/lib/i18n/rich";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  return { alternates: localeAlternates("/", await resolveLocale(params)) };
}

export default async function Home({ params }: LocaleParams) {
  const lang = await resolveLocale(params);
  const { home } = getMessages(lang);
  const homeComponents =
    lang === "en"
      ? undefined
      : getHomeComponentTranslations(
          lang,
          components.filter((item) => item.featured).map((item) => componentSlug(item.href)),
        );
  const aidMessages = Array.from({ length: 12 }, (_, index) => (
    <span key={index} className="flex shrink-0 items-center">
      <span className="px-4">{home.gazaAid}</span>
      <span className="size-1 shrink-0 rounded-full bg-current opacity-45" />
    </span>
  ));

  const content = (
    <>
      <section className="relative w-full p-1.5 [--home-banner-height:1.75rem] md:p-2.5">
        <a
          href="https://www.unicef.org/appeals/state-of-palestine"
          target="_blank"
          rel="noreferrer"
          data-sweep-above=""
          className="home-aid-band -mx-1.5 -mt-1.5 mb-1.5 flex h-(--home-banner-height) items-center justify-center overflow-hidden bg-sky-100 text-xs font-medium text-sky-900 hover:bg-sky-200/70 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring md:-mx-2.5 md:-mt-2.5 md:mb-2.5 dark:bg-sky-950 dark:text-sky-100 dark:hover:bg-sky-900"
        >
          <span className="sr-only">
            {home.gazaAid}
            {home.gazaAidNewTab}
          </span>
          <span
            aria-hidden="true"
            className="home-aid-window relative flex w-full overflow-hidden motion-reduce:hidden"
          >
            <span className="home-aid-track flex w-max min-w-[200%] shrink-0 whitespace-nowrap">
              <span className="flex flex-[1_0_auto] items-center justify-around">
                {aidMessages}
              </span>
              <span className="flex flex-[1_0_auto] items-center justify-around">
                {aidMessages}
              </span>
            </span>
          </span>
          <span aria-hidden="true" className="hidden px-3 text-center motion-reduce:block">
            {home.gazaAid}
          </span>
        </a>
        <div className="relative flex w-full flex-col items-center justify-center overflow-x-clip">
          <GooeyNavbar />
          <SpiderWebs />
          <DiwaliLights />

          <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-4 px-4 pt-28 pb-12 text-center sm:px-6 sm:pt-36 sm:pb-16 md:gap-5">
            <HeroIntro
              headline={
                lang === "zh" ? (
                  <>
                    <span className="block sm:inline">
                      {home.headline.split(" ")[0]}
                    </span>
                    <span className="mt-1 block text-[1.2em] text-primary sm:mt-0 sm:ml-3 sm:inline sm:text-[1em] sm:text-inherit">
                      {home.headline.split(" ").slice(1).join(" ")}
                    </span>
                  </>
                ) : (
                  home.headline
                )
              }
              sub={rich(home.sub, {
                author: (text) => (
                  <a
                    href="https://huzhihui.com"
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-current/30 underline-offset-4 transition-colors hover:text-black dark:hover:text-white"
                  >
                    {text}
                  </a>
                ),
                slider: (text) => (
                  <Link
                    href={localizePath("/components/glass-slider", lang)}
                    className="underline decoration-current/30 underline-offset-4"
                  >
                    {text}
                  </Link>
                ),
                tabs: (text) => (
                  <Link
                    href={localizePath("/components/glass-tab-bar", lang)}
                    className="underline decoration-current/30 underline-offset-4"
                  >
                    {text}
                  </Link>
                ),
                mcp: (text) => (
                  <Link
                    href={localizePath("/mcp", lang)}
                    className="text-inherit"
                  >
                    {text}
                  </Link>
                ),
              })}
            >
              <HeroCta />
            </HeroIntro>
          </div>
        </div>
      </section>
      <ComponentsShowcase />
      <Footer />
    </>
  );

  return homeComponents ? (
    <I18nScope components={homeComponents}>{content}</I18nScope>
  ) : (
    content
  );
}
