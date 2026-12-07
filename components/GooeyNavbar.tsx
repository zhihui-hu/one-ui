"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import GitHubLink, { GithubIcon } from "@/components/GitHubLink";
import NavLogo from "@/components/NavLogo";
import ThemeToggle from "@/components/ThemeToggle";
import { useI18n } from "@/components/i18n/I18nProvider";
import LanguageSelect from "@/components/i18n/LanguageSelect";
import { useLocalPath } from "@/components/i18n/useComponents";
import { SITE_REPO } from "@/lib/site";
import { cn } from "@/lib/utils";

const LINKS = [
  { key: "home", href: "/" },
  { key: "components", href: "/components" },
] as const;

const pill =
  "rounded-full border border-black/[0.06] bg-white shadow-sm dark:border-transparent dark:border-apple dark:bg-neutral-900";

export default function GooeyNavbar() {
  const pathname = useLocalPath();
  const { m, href } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const morphSpring = { type: "spring", stiffness: 250, damping: 24 } as const;
  const popSpring = { type: "spring", stiffness: 320, damping: 15 } as const;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const spring = { type: "spring", stiffness: 300, damping: 30 } as const;
  const animateLayout = !reduceMotion;

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 z-50 flex justify-center px-5 sm:px-6 motion-safe:transition-[top] motion-safe:duration-200",
        scrolled
          ? "top-5 md:top-7.5"
          : "top-[calc(1.25rem_+_var(--home-banner-height,0px))] md:top-[calc(1.875rem_+_var(--home-banner-height,0px))]",
      )}
    >
      <motion.nav
        layout={animateLayout}
        transition={spring}
        className={cn(
          "relative z-10 flex items-center",
          scrolled
            ? "w-full max-w-3xl justify-between md:w-auto md:gap-2"
            : "w-full max-w-3xl justify-between",
        )}
      >
        <motion.div
          layout={animateLayout}
          transition={spring}
          className="pointer-events-auto"
        >
          <Link
            href={href("/")}
            className={cn(pill, "flex h-12 items-center gap-1.5 px-4")}
          >
            <NavLogo />
            <span className="font-runde text-base leading-tight font-semibold text-neutral-900 dark:text-white">
              One UI
            </span>
          </Link>
        </motion.div>

        <motion.div
          layout={animateLayout}
          transition={spring}
          className={cn(
            pill,
            "pointer-events-auto hidden h-12 items-center px-2 md:flex",
          )}
        >
          {LINKS.map((link, i) => (
            <Fragment key={link.href}>
              {i > 0 && (
                <span className="h-4 w-px bg-black/10 dark:bg-white/15" />
              )}
              <Link
                href={href(link.href)}
                aria-current={pathname === link.href ? "page" : undefined}
                className={cn(
                  "px-3.5 text-sm",
                  pathname === link.href
                    ? "font-medium text-accent-foreground"
                    : "text-neutral-500 transition-colors duration-150 ease-out hover:text-accent-foreground dark:text-white/60",
                )}
              >
                {m.common.nav[link.key]}
              </Link>
            </Fragment>
          ))}
        </motion.div>

        <motion.div
          layout={animateLayout}
          transition={spring}
          className="pointer-events-auto hidden items-center gap-2 md:flex"
        >
          <GitHubLink
            className={cn(
              pill,
              "flex size-12 items-center justify-center text-neutral-900 transition-colors duration-200 ease-out hover:bg-neutral-100 dark:text-white dark:hover:bg-neutral-800",
            )}
          />

          <LanguageSelect
            className={cn(
              pill,
              "h-12 px-3.5 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-white/80 dark:hover:bg-neutral-800 dark:hover:text-white",
            )}
          />

          <ThemeToggle
            className={cn(
              pill,
              "flex h-12 w-12 items-center justify-center p-0 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-white/80 dark:hover:bg-neutral-800 dark:hover:text-white [&_svg]:h-6 [&_svg]:w-6",
            )}
          />
        </motion.div>

        <motion.button
          layout={animateLayout}
          transition={spring}
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? m.common.nav.closeMenu : m.common.nav.openMenu}
          aria-expanded={menuOpen}
          className={cn(
            pill,
            "pointer-events-auto flex h-12 w-12 items-center justify-center md:hidden",
          )}
        >
          <span className="flex h-4 w-5 flex-col justify-between">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                initial={false}
                animate={{
                  rotate: menuOpen ? (i === 0 ? 45 : i === 2 ? -45 : 0) : 0,
                  y: menuOpen ? (i === 0 ? 7 : i === 2 ? -7 : 0) : 0,
                  opacity: menuOpen && i === 1 ? 0 : 1,
                }}
                transition={reduceMotion ? { duration: 0 } : morphSpring}
                className="h-0.5 w-full bg-neutral-900 dark:bg-white"
              />
            ))}
          </span>
        </motion.button>
      </motion.nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeOut" }}
            className="pointer-events-auto fixed inset-0 z-0 bg-[#F5F5F7]/85 backdrop-blur-2xl md:hidden dark:bg-neutral-950/85"
          >
            <div className="flex h-full flex-col items-center justify-center gap-7 px-6">
              {LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { ...popSpring, delay: 0.06 + i * 0.06 }
                  }
                >
                  <Link
                    href={href(link.href)}
                    onClick={() => setMenuOpen(false)}
                    aria-current={pathname === link.href ? "page" : undefined}
                    className={cn(
                      "font-runde text-3xl font-semibold transition-colors duration-150 ease-out",
                      pathname === link.href
                        ? "text-accent-foreground"
                        : "text-neutral-400 dark:text-white/50",
                    )}
                  >
                    {m.common.nav[link.key]}
                  </Link>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { ...popSpring, delay: 0.06 + LINKS.length * 0.06 }
                }
                className="mt-3 flex items-center gap-2"
              >
                <a
                  href={SITE_REPO}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className={cn(
                    pill,
                    "flex h-12 w-12 items-center justify-center text-neutral-900 dark:text-white",
                  )}
                >
                  <GithubIcon className="h-6 w-6" />
                </a>
                <LanguageSelect
                  side="top"
                  className={cn(
                    pill,
                    "h-12 px-3.5 text-neutral-600 dark:text-white/80",
                  )}
                />
                <ThemeToggle
                  className={cn(
                    pill,
                    "flex h-12 w-12 items-center justify-center p-0 text-neutral-600 dark:text-white/80 [&_svg]:h-6 [&_svg]:w-6",
                  )}
                />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
