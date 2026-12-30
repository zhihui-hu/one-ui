"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Bot,
  ChartNoAxesColumn,
  FileText,
  Map,
  PenLine,
  ShieldCheck,
} from "lucide-react";
import NavLogo from "./NavLogo";
import { GithubLogo, OneIpLogo, type LogoProps } from "./logos";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GUIDE_PATHS } from "@/lib/guide-pages";

const FluidWave = dynamic(() => import("./FluidWave"), { ssr: false });

const GITHUB_URL = "https://github.com/zhihui-hu/one-ui";
const ONE_IP_URL = "https://ip.huzhihui.com";
const BLOG_URL = "https://huzhihui.com";
const DMCA_STATUS_URL =
  "https://www.dmca.com/Protection/Status.aspx?ID=5ba93cbb-aef3-4ff6-b07d-a31a0b833a6b&refurl=https://ui.huzhihui.com";

type FooterLink = {
  label: string;
  href: string;
  external?: boolean;
  icon?: (props: LogoProps) => React.ReactElement;
};

const HOVER =
  "transition-colors duration-150 ease-out hover:text-black dark:hover:text-white";

const MUTED = "text-black/50 dark:text-white/50";

const ICON_LINK = "flex items-center gap-1.5";
const ICON = "h-3.5 w-3.5 shrink-0";
const META_LINK = `${ICON_LINK} transition-colors duration-150 ease-out hover:text-white`;

function NavLink({ label, href, external, icon: Icon }: FooterLink) {
  const className = `w-fit ${Icon ? "flex items-center" : "text-base"} ${MUTED} ${HOVER}`;
  const content = Icon ? <Icon className="h-[1.375rem] w-[1.375rem]" /> : label;

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={className}
        aria-label={Icon ? label : undefined}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={className}
      aria-label={Icon ? label : undefined}
    >
      {content}
    </Link>
  );
}

export default function Footer() {
  const { m, href } = useI18n();
  const footerRef = useRef<HTMLElement>(null);
  const [showWave, setShowWave] = useState(false);

  useEffect(() => {
    const node = footerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setShowWave(true));
      return () => cancelAnimationFrame(raf);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShowWave(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const LINKS: FooterLink[] = [
    { label: m.common.nav.home, href: href("/") },
    { label: m.common.nav.docs, href: href(GUIDE_PATHS.introduction) },
    { label: m.common.nav.components, href: href("/components") },
    { label: m.common.nav.changelog, href: href(GUIDE_PATHS.changelog) },
    { label: m.common.nav.ai, href: href("/mcp") },
    { label: m.common.nav.sponsors, href: href(GUIDE_PATHS.sponsors) },
    { label: "GitHub", href: GITHUB_URL, external: true, icon: GithubLogo },
  ];
  const AUTHOR_LINKS = [
    { label: "One IP", href: ONE_IP_URL, icon: OneIpLogo },
    { label: m.common.footer.blog, href: BLOG_URL, icon: PenLine },
  ];
  const UTILITY_LINKS = [
    {
      label: m.common.footer.traffic,
      href: href("/stats"),
      page: true,
      icon: ChartNoAxesColumn,
    },
    {
      label: m.common.footer.privacy,
      href: href("/privacy"),
      page: true,
      icon: ShieldCheck,
    },
    {
      label: m.common.footer.terms,
      href: href("/terms"),
      page: true,
      icon: FileText,
    },
    { label: m.common.footer.sitemap, href: "/sitemap.xml", icon: Map },
    { label: "robots.txt", href: "/robots.txt", icon: Bot },
  ];

  return (
    <footer
      ref={footerRef}
      className="relative w-full overflow-hidden bg-white text-black dark:bg-black dark:text-white"
    >
      {showWave && <FluidWave />}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-white to-transparent dark:from-black" />

      <div className="relative mx-auto flex min-h-[min(40svh,50rem)] w-full max-w-[96rem] flex-col px-6 pt-10 sm:min-h-[min(85svh,50rem)] sm:px-10 sm:pt-24 md:pt-32">
        <div className="h-px w-full bg-white/10" />

        <div className="flex flex-wrap items-center justify-between gap-6 py-8">
          <Link
            href={href("/")}
            className="flex h-fit w-fit items-center gap-2.5"
          >
            <NavLogo className="size-7" />
            <span className="font-runde text-2xl font-bold tracking-tight">
              One UI
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-x-7 gap-y-2">
            {LINKS.map((link, index) => (
              <Fragment key={link.label}>
                {link.icon && !LINKS[index - 1]?.icon && (
                  <span
                    aria-hidden="true"
                    className="-mx-3 text-lg text-black/25 dark:text-white/25"
                  >
                    |
                  </span>
                )}
                <NavLink {...link} />
              </Fragment>
            ))}
          </nav>
        </div>

        <div className="flex flex-1 items-center py-16">
          <h2 className="hero-title selection-contrast text-[clamp(2.5rem,12.5vw,10.5rem)]">
            {m.common.footer.headline}
          </h2>
        </div>

        <div className="selection-contrast flex flex-col gap-4 pb-8 text-xs text-white/90 [text-shadow:0_1px_2px_rgb(0_35_74_/_0.7)] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <span className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <span className={ICON_LINK}>
              <NavLogo className="size-3.5" />
              One UI &copy; {new Date().getFullYear()}
            </span>
            <span
              aria-hidden="true"
              className="hidden text-white/50 sm:inline"
            >
              &middot;
            </span>
            <span className="flex flex-wrap items-center gap-2.5">
              <span>{m.common.footer.more}</span>
              {AUTHOR_LINKS.map((link) => (
                // noopener without noreferrer, so the author's own sites see where the visit came from
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener"
                  className={`${META_LINK} font-medium`}
                >
                  <link.icon aria-hidden="true" className={ICON} />
                  {link.label}
                </a>
              ))}
            </span>
          </span>
          <span className="grid grid-cols-2 items-center gap-x-4 gap-y-2.5 sm:flex sm:flex-wrap sm:gap-y-2">
            {UTILITY_LINKS.map((link) => {
              const content = (
                <>
                  <link.icon aria-hidden="true" className={ICON} />
                  {link.label}
                </>
              );
              return link.page ? (
                <Link
                  key={link.href}
                  href={link.href}
                  className={META_LINK}
                >
                  {content}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  className={META_LINK}
                >
                  {content}
                </a>
              );
            })}
            <a
              href={DMCA_STATUS_URL}
              target="_blank"
              rel="noreferrer"
              title="DMCA.com Protection Status"
              className="flex h-4.25 w-fit overflow-hidden rounded-[3px] font-runde text-[9px] font-bold uppercase leading-none tracking-[0.06em] opacity-90 shadow-[0_0_3px_rgba(0,0,0,0.16)] [text-shadow:none] hover:opacity-100 focus-visible:opacity-100 motion-safe:transition-opacity dark:shadow-[0_0_3px_rgba(0,0,0,0.55)]"
            >
              <span className="flex items-center bg-primary px-1.5 text-primary-foreground">
                DMCA
              </span>
              <span className="flex items-center bg-accent px-1.5 text-accent-foreground">
                Protected
              </span>
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
