import type { Metadata } from "next";
import Link from "next/link";
import GooeyNavbar from "@/components/GooeyNavbar";
import HeroCta from "@/components/HeroCta";
import HeroIntro from "@/components/HeroIntro";
import ComponentsShowcase from "@/components/ComponentsShowcase";
import Footer from "@/components/Footer";
import SpiderWebs from "@/components/SpiderWebs";
import DiwaliLights from "@/components/DiwaliLights";
import { localizePath } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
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
  const aidMessages = Array.from({ length: 12 }, (_, index) => (
    <span key={index} className="flex shrink-0 items-center">
      <span className="px-4">{home.gazaAid}</span>
      <span className="size-1 shrink-0 rounded-full bg-current opacity-45" />
    </span>
  ));

  return (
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
        <div className="relative flex min-h-[min(100svh_-_0.75rem_-_var(--home-banner-height),60rem)] w-full items-center justify-center overflow-hidden rounded-[45px] border border-black/[0.04] bg-[#F5F5F7] dark:border-transparent dark:border-apple dark:bg-[#121212] md:min-h-[min(100svh_-_1.25rem_-_var(--home-banner-height),60rem)]">
          <GooeyNavbar />

          <img
            src="/logos/oneui-stack-mark.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[68%] w-[min(88vw,42rem)] -translate-x-1/2 -translate-y-1/2 opacity-[0.05] [filter:brightness(0)] dark:opacity-[0.07] dark:[filter:brightness(0)_invert(1)]"
          />
          <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(120%_75%_at_50%_-5%,rgba(255,255,255,0.07),transparent_60%)] dark:block" />
          <SpiderWebs />
          <DiwaliLights />

          <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center justify-center gap-4 px-4 py-20 text-center sm:px-6 sm:py-28 md:gap-6">
            <HeroIntro
              headline={
                lang === "zh" ? (
                  <>
                    <span className="block whitespace-nowrap sm:inline">
                      {home.headline.split(" ")[0]}
                    </span>
                    <span className="mt-1 block whitespace-nowrap text-[1.2em] leading-[1.12] text-primary sm:mt-0 sm:ml-3 sm:inline sm:text-[1em] sm:text-inherit">
                      {home.headline.split(" ").slice(1).join(" ")}
                    </span>
                  </>
                ) : (
                  home.headline
                )
              }
              sub={rich(home.sub, {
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
}
