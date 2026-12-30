"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { galleries, type GalleryId } from "@/components/galleries/catalog";
import GitHubLink, { GithubIcon } from "@/components/GitHubLink";
import NavLogo from "@/components/NavLogo";
import SoundToggle from "@/components/SoundToggle";
import ThemeToggle from "@/components/ThemeToggle";
import { useI18n } from "@/components/i18n/I18nProvider";
import LanguageSelect from "@/components/i18n/LanguageSelect";
import { useLocalPath } from "@/components/i18n/useLocalPath";
import { Button, buttonVariants, secondaryButtonBackground } from "@/components/ui/button";
import { GUIDE_PATHS } from "@/lib/guide-pages";
import { SITE_REPO } from "@/lib/site";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const NavigationPanelSkeleton = () => (
  <div className="h-44 w-full animate-pulse p-3" aria-hidden />
);

const GalleryNavigation = dynamic(
  () => import("@/components/galleries/Navigation"),
  { ssr: false, loading: NavigationPanelSkeleton },
);
const ComponentNavigation = dynamic(
  () => import("@/components/ComponentNavigation"),
  { ssr: false, loading: NavigationPanelSkeleton },
);
const DocumentationNavigation = dynamic(
  () => import("@/components/DocumentationNavigation"),
  { ssr: false, loading: NavigationPanelSkeleton },
);

type Group = "docs" | "components" | GalleryId;
type NavigationLink = { path: string; label: string };

const mobileMenuItem = cn("rounded-2xl", secondaryButtonBackground);

const navIconButton = cn(
  buttonVariants({ variant: "secondary", size: "icon-lg" }),
  "rounded-full p-0 text-foreground/80 shadow-none hover:text-foreground dark:shadow-none",
);

const panelWidth: Record<Group, string> = {
  docs: "w-[min(32.5rem,calc(100vw-2rem))]",
  components: "w-[min(36rem,calc(100vw-2rem))]",
  sounds: "w-[min(32.5rem,calc(100vw-2rem))]",
  effects: "w-[min(32.5rem,calc(100vw-2rem))]",
};

const panelWidthPx: Record<Group, number> = {
  docs: 520,
  components: 576,
  sounds: 520,
  effects: 520,
};

function NavigationPanel({ group, ...props }: {
  group: Group;
  className?: string;
  onNavigate: () => void;
}) {
  if (group === "docs") return <DocumentationNavigation {...props} />;
  if (group === "components") return <ComponentNavigation {...props} />;
  return <GalleryNavigation group={group} {...props} />;
}

export default function GooeyNavbar() {
  const pathname = useLocalPath();
  const { m, href } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<Group | null>(null);
  const [openGroup, setOpenGroup] = useState<Group | null>(null);
  const [panelX, setPanelX] = useState(0);
  const [highlightPath, setHighlightPath] = useState<string | null>(null);
  const desktopMenu = useRef<HTMLDivElement>(null);
  const groupRefs = useRef<Partial<Record<Group, HTMLDivElement | null>>>({});
  const hoverTimer = useRef<number | undefined>(undefined);
  const menuId = useId();
  const reduceMotion = useReducedMotion();
  const nav = m.common.nav;
  const links: (NavigationLink & { group?: Group })[] = [
    { path: GUIDE_PATHS.introduction, label: nav.docs, group: "docs" },
    { path: "/components", label: nav.components, group: "components" },
    { path: "/blocks", label: nav.blocks },
    { path: "/icons", label: nav.icons },
    ...galleries.map(({ id, path }) => ({ path, label: nav[id], group: id })),
    { path: GUIDE_PATHS.changelog, label: nav.changelog },
    { path: "/mcp", label: nav.ai },
    { path: GUIDE_PATHS.sponsors, label: nav.sponsors },
  ];
  const openPath = links.find((item) => item.group === openGroup)?.path ?? null;
  const highlighted = highlightPath ?? openPath;

  const morphSpring = { type: "spring", stiffness: 250, damping: 24 } as const;
  const popSpring = { type: "spring", stiffness: 320, damping: 15 } as const;

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y <= 160 || y !== lastY) {
        const goingDown = y > 160 && y > lastY;
        setHidden(goingDown);
        if (goingDown) {
          window.clearTimeout(hoverTimer.current);
          setOpenGroup(null);
          setHighlightPath(null);
        }
      }
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(hoverTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!openGroup) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !desktopMenu.current?.contains(event.target)) {
        window.clearTimeout(hoverTimer.current);
        setOpenGroup(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      window.clearTimeout(hoverTimer.current);
      desktopMenu.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
      setOpenGroup(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openGroup]);

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(min-width: 80rem)");
    const onResize = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    desktop.addEventListener("change", onResize);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", onResize);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  const spring = { type: "spring", stiffness: 300, damping: 30 } as const;
  const animateLayout = !reduceMotion;
  const navHidden = hidden && !menuOpen && !openGroup;
  const activateGroup = (group: Group | null) => {
    if (group) {
      const trigger = groupRefs.current[group];
      const menu = desktopMenu.current;
      if (trigger && menu) {
        const width = Math.min(panelWidthPx[group], window.innerWidth - 32);
        const menuLeft = menu.getBoundingClientRect().left;
        const minX = 16 - menuLeft;
        const maxX = window.innerWidth - 16 - menuLeft - width;
        setPanelX(Math.max(minX, Math.min(trigger.offsetLeft, maxX)));
      }
    }
    setOpenGroup(group);
  };
  const scheduleGroup = (group: Group | null) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => activateGroup(group), group ? 80 : 150);
  };
  const closeGroup = () => {
    window.clearTimeout(hoverTimer.current);
    setOpenGroup(null);
    setHighlightPath(null);
  };
  const itemLink = (
    item: NavigationLink,
    className: string,
    onClick: () => void,
    indicator?: ReactNode,
  ) => (
    <Link
      key={item.path}
      href={href(item.path)}
      onClick={() => {
        if (pathname !== item.path) playSound("softTap", { volume: 0.5 });
        onClick();
      }}
      aria-current={pathname === item.path ? "page" : pathname.startsWith(`${item.path}/`) ? "location" : undefined}
      className={className}
    >
      {indicator}
      <span className={indicator ? "relative" : undefined}>{item.label}</span>
    </Link>
  );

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
        animate={{ y: navHidden ? -88 : 0, opacity: navHidden ? 0 : 1 }}
        transition={reduceMotion ? { duration: 0 } : spring}
        inert={navHidden}
        className={cn(
          "relative z-10 flex items-center",
          scrolled
            ? "w-full max-w-6xl justify-between gap-3 xl:w-auto xl:gap-1.5"
            : "w-full max-w-6xl justify-between gap-3",
        )}
      >
        <motion.div
          layout={animateLayout}
          transition={spring}
          className={cn("flex [&>*]:pointer-events-auto", !scrolled && "xl:flex-1")}
        >
          <Button
            asChild
            variant="secondary"
            className="h-11 gap-1.5 rounded-full px-3 shadow-none xl:h-10 dark:shadow-none [&_img]:size-5"
          >
            <Link
              href={href("/")}
              onClick={() => { closeGroup(); setMenuOpen(false); }}
            >
              <NavLogo />
              <span className="font-runde text-sm leading-tight font-semibold xl:font-medium xl:tracking-[-0.01em]">
                One UI
              </span>
            </Link>
          </Button>
        </motion.div>

        <motion.div
          ref={desktopMenu}
          layout={animateLayout}
          transition={spring}
          onPointerLeave={(event) => {
            if (event.pointerType !== "mouse") return;
            setHighlightPath(null);
            if (!event.currentTarget.querySelector(":focus-visible")) scheduleGroup(null);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              closeGroup();
              setHighlightPath(null);
            }
          }}
          className={cn(
            secondaryButtonBackground,
            "pointer-events-auto relative hidden h-10 items-center gap-0.5 rounded-full border border-black/[0.06] p-[3px] xl:flex dark:border-white/[0.08]",
          )}
        >
          {links.map((item) => {
            const active = pathname === item.path || pathname.startsWith(`${item.path}/`);
            const className = cn(
              "nav-text relative flex h-8 items-center gap-1 whitespace-nowrap rounded-full px-2.5 transition-colors hover:text-foreground",
              active ? "font-medium text-accent-foreground" : "font-normal text-foreground",
            );
            const group = item.group;
            const splitTrigger = group !== undefined && group !== "docs";
            const expanded = Boolean(group && openGroup === group);
            const indicator = highlighted === item.path ? (
              <motion.span
                aria-hidden
                layoutId={reduceMotion ? undefined : `${menuId}-highlight`}
                className="pointer-events-none absolute inset-0 rounded-full bg-muted ring-1 ring-inset ring-border/70"
                transition={reduceMotion ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
              />
            ) : null;

            return (
              <div
                key={item.path}
                ref={group ? (el) => { groupRefs.current[group] = el; } : undefined}
                className={splitTrigger ? "relative flex items-center" : undefined}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "mouse") return;
                  setHighlightPath(item.path);
                  scheduleGroup(group ?? null);
                }}
                onFocus={() => setHighlightPath(item.path)}
              >
                {splitTrigger && indicator}
                {splitTrigger && itemLink(item, cn(className, "pr-0"), closeGroup)}
                {group ? (
                  <button
                    type="button"
                    aria-label={splitTrigger ? `${nav.openMenu}: ${item.label}` : undefined}
                    aria-expanded={expanded}
                    aria-controls={expanded ? menuId : undefined}
                    onClick={() => {
                      window.clearTimeout(hoverTimer.current);
                      activateGroup(expanded ? null : group);
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowDown") return;
                      event.preventDefault();
                      window.clearTimeout(hoverTimer.current);
                      activateGroup(group);
                      requestAnimationFrame(() => {
                        document.getElementById(menuId)?.querySelector("a")?.focus();
                      });
                    }}
                    className={cn(
                      className,
                      "cursor-pointer",
                      expanded && "text-foreground",
                      splitTrigger && "pl-1",
                    )}
                  >
                    {!splitTrigger && indicator}
                    {!splitTrigger && <span className="relative">{item.label}</span>}
                    <ChevronDown
                      aria-hidden
                      className={cn(
                        "relative size-3 opacity-70 transition-transform motion-reduce:transition-none",
                        expanded && "rotate-180",
                      )}
                    />
                  </button>
                ) : itemLink(item, className, closeGroup, indicator)}
              </div>
            );
          })}
          <AnimatePresence>
            {openGroup && (
              <motion.div
                key="desktop-panel"
                id={menuId}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "mouse") return;
                  window.clearTimeout(hoverTimer.current);
                  setHighlightPath(openPath);
                }}
                initial={reduceMotion ? false : { opacity: 0, y: -4, x: panelX }}
                animate={{ opacity: 1, y: 0, x: panelX }}
                exit={{ opacity: 0, y: -4, x: panelX, pointerEvents: "none" }}
                transition={{ duration: reduceMotion ? 0 : 0.16, ease: "easeOut" }}
                className="absolute left-0 top-full z-20 pt-1.5"
              >
                <motion.div
                  layout={animateLayout}
                  transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
                  className={cn(
                    secondaryButtonBackground,
                    "overflow-hidden rounded-2xl border border-border/70 shadow-lg",
                    panelWidth[openGroup],
                  )}
                >
                  <NavigationPanel group={openGroup} className="max-h-[min(34rem,70svh)]" onNavigate={closeGroup} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          layout={animateLayout}
          transition={spring}
          className={cn(
            "hidden items-center gap-1.5 xl:flex [&>*]:pointer-events-auto",
            !scrolled && "xl:flex-1 xl:justify-end",
          )}
        >
          <GitHubLink className={cn(navIconButton, "text-foreground")} />

          <LanguageSelect
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "gap-1.5 rounded-full px-2.5 text-foreground/80 shadow-none hover:text-foreground has-[>svg]:px-2.5 dark:shadow-none [&>svg:first-child]:size-4 [&>svg:last-child]:size-3",
            )}
          />

          <SoundToggle className={cn(navIconButton, "[&_svg]:size-4.5")} />

          <ThemeToggle className={cn(navIconButton, "[&_svg]:size-5")} />
        </motion.div>

        <motion.button
          layout={animateLayout}
          transition={spring}
          type="button"
          onClick={() => { setMobileGroup(null); setMenuOpen((open) => !open); }}
          aria-label={menuOpen ? m.common.nav.closeMenu : m.common.nav.openMenu}
          aria-expanded={menuOpen}
          className={cn(
            navIconButton,
            "pointer-events-auto size-11 text-foreground xl:hidden",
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
            className="pointer-events-auto fixed inset-0 z-0 overflow-y-auto overscroll-contain bg-background/95 backdrop-blur-2xl xl:hidden dark:bg-neutral-950/95"
          >
            <div className="mx-auto flex min-h-full max-w-lg flex-col justify-center gap-2 px-6 pb-8 pt-28">
              {links.map((item, i) => (
                <motion.div
                  key={item.path}
                  initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { ...popSpring, delay: 0.06 + i * 0.06 }
                  }
                >
                  {item.group === "sounds" || item.group === "effects" ? (
                    <div className={mobileMenuItem}>
                      <div className="flex items-center">
                        {itemLink(item, "flex-1 py-3 pl-4 text-base font-medium aria-[current]:text-accent-foreground", () => setMenuOpen(false))}
                        <button
                          type="button"
                          className="grid size-12 place-items-center rounded-2xl"
                          aria-label={`${nav.openMenu} · ${item.label}`}
                          aria-expanded={mobileGroup === item.group}
                          aria-controls={`${menuId}-mobile-${item.group}`}
                          onClick={() => setMobileGroup(mobileGroup === item.group ? null : (item.group ?? null))}
                        >
                          <ChevronDown aria-hidden className={cn("size-4 text-muted-foreground", mobileGroup === item.group && "rotate-180")} />
                        </button>
                      </div>
                      <div id={`${menuId}-mobile-${item.group}`} hidden={mobileGroup !== item.group}>
                        {mobileGroup === item.group && <NavigationPanel group={item.group} className="border-t border-border/70" onNavigate={() => setMenuOpen(false)} />}
                      </div>
                    </div>
                  ) : item.group ? (
                    <details className={cn("group", mobileMenuItem)}>
                      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-base font-medium [&::-webkit-details-marker]:hidden">
                        {item.label}
                        <ChevronDown aria-hidden className="size-4 text-muted-foreground group-open:rotate-180" />
                      </summary>
                      <NavigationPanel group={item.group} className="border-t border-border/70" onNavigate={() => setMenuOpen(false)} />
                    </details>
                  ) : itemLink(item, cn(mobileMenuItem, "block px-4 py-3 text-base font-medium aria-[current=page]:text-accent-foreground"), () => setMenuOpen(false))}
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { ...popSpring, delay: 0.06 + links.length * 0.06 }
                }
                className="mt-4 flex items-center justify-center gap-2"
              >
                <Button
                  asChild
                  variant="secondary"
                  size="icon-lg"
                  className="size-12 rounded-full shadow-none dark:shadow-none"
                >
                  <a
                    href={SITE_REPO}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub"
                  >
                    <GithubIcon className="size-6" />
                  </a>
                </Button>
                <LanguageSelect
                  side="top"
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "lg" }),
                    "h-12 gap-1.5 rounded-full px-3.5 text-foreground/80 shadow-none hover:text-foreground has-[>svg]:px-3.5 dark:shadow-none",
                  )}
                />
                <SoundToggle
                  className={cn(navIconButton, "size-12 [&_svg]:size-5")}
                />
                <ThemeToggle
                  className={cn(navIconButton, "size-12 [&_svg]:size-6")}
                />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
