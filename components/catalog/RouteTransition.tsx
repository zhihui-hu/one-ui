"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";

type NavigateOptions = {
  key?: string;
  direction?: "forward" | "back";
  scroll?: boolean;
};

type RouteTransitionContextValue = {
  navigate: (href: string, options?: NavigateOptions) => void;
  activeKey: string | null;
  isTransitioning: boolean;
};

const RouteTransitionContext =
  createContext<RouteTransitionContextValue | null>(null);

function clearInlineTransitionNames() {
  document
    .querySelectorAll<HTMLElement>("[data-vt-inline]")
    .forEach((el) => {
      el.style.viewTransitionName = "";
      delete el.dataset.vtInline;
    });
}

function tagSourceByKey(key: string) {
  clearInlineTransitionNames();
  const card = document.querySelector<HTMLElement>(
    `[data-vt-card="${CSS.escape(key)}"]`,
  );
  if (card) {
    card.style.viewTransitionName = "vt-card";
    card.dataset.vtInline = "1";
  }
  const hero = document.querySelector<HTMLElement>(
    `[data-vt-hero="${CSS.escape(key)}"]`,
  );
  if (hero) {
    hero.style.viewTransitionName = "vt-hero";
    hero.dataset.vtInline = "1";
  }
}

export function RouteTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const pendingResolveRef = useRef<(() => void) | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const lastPathnameRef = useRef(pathname);

  useLayoutEffect(() => {
    if (lastPathnameRef.current !== pathname) {
      lastPathnameRef.current = pathname;
      if (pendingResolveRef.current) {
        pendingResolveRef.current();
        pendingResolveRef.current = null;
      }
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      delete document.documentElement.dataset.routeTransition;
      clearInlineTransitionNames();
    };
  }, []);

  const navigate = useCallback(
    (href: string, options?: NavigateOptions) => {
      const direction = options?.direction ?? "forward";
      const key = options?.key;
      if (key) setActiveKey(key);

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (
        typeof document === "undefined" ||
        typeof document.startViewTransition !== "function" ||
        reduced
      ) {
        router.push(href, { scroll: options?.scroll });
        return;
      }

      if (direction === "forward" && key) {
        tagSourceByKey(key);
      }

      document.documentElement.dataset.routeTransition = direction;
      setIsTransitioning(true);

      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            pendingResolveRef.current = resolve;
            timeoutRef.current = window.setTimeout(() => {
              if (pendingResolveRef.current) {
                pendingResolveRef.current();
                pendingResolveRef.current = null;
              }
            }, 450);
            router.push(href, { scroll: options?.scroll });
          }),
      );

      void transition.finished
        .catch(() => undefined)
        .finally(() => {
          delete document.documentElement.dataset.routeTransition;
          clearInlineTransitionNames();
          setIsTransitioning(false);
        });
    },
    [router],
  );

  return (
    <RouteTransitionContext.Provider
      value={{ navigate, activeKey, isTransitioning }}
    >
      {children}
    </RouteTransitionContext.Provider>
  );
}

export function useRouteTransition() {
  const ctx = useContext(RouteTransitionContext);
  const router = useRouter();
  if (ctx) return ctx;
  return {
    navigate: (href: string, options?: NavigateOptions) => {
      router.push(href, { scroll: options?.scroll });
    },
    activeKey: null,
    isTransitioning: false,
  };
}

type TransitionLinkProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    transitionKey?: string;
    direction?: "forward" | "back";
  };

export function TransitionLink({
  href,
  transitionKey,
  direction = "forward",
  onClick,
  scroll,
  ...props
}: TransitionLinkProps) {
  const { navigate } = useRouteTransition();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      props.target === "_blank"
    ) {
      return;
    }
    const target = typeof href === "string" ? href : href.pathname;
    if (!target) return;
    event.preventDefault();
    navigate(target, { key: transitionKey, direction, scroll });
  }

  return <Link href={href} scroll={scroll} onClick={handleClick} {...props} />;
}
