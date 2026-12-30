"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useComponents } from "@/components/i18n/useComponents";
import { format } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import ViewAllCard from "./gallery/ViewAllCard";

const PLACEHOLDER_CLASS =
  "aspect-4/3 w-full rounded-[28px] bg-[color-mix(in_srgb,var(--foreground)_4.5%,var(--background))] dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))]";

const ComponentCard = dynamic(() => import("./gallery/ComponentCard"), {
  ssr: false,
});

export default function ComponentsShowcase() {
  const { m } = useI18n();
  const components = useComponents();
  const sectionRef = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setReady(true));
      return () => cancelAnimationFrame(raf);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const [hero, ...rest] = components.filter((item) => item.featured);
  if (!hero) return null;

  return (
    <section
      ref={sectionRef}
      className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-6 md:py-32"
    >
      <header className="flex flex-col items-center gap-3 text-center">
        <h2 className="page-title max-w-2xl">
          {format(m.common.componentsCount, { count: components.length })}
        </h2>
        <p className="page-intro max-w-lg text-balance text-muted-foreground">
          {m.home.showcaseSub}
        </p>
      </header>

      <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ready ? (
          <>
            <ComponentCard
              item={hero}
              large
              className="sm:col-span-2 lg:row-span-2"
            />
            {rest.map((item) => (
              <ComponentCard key={item.href} item={item} />
            ))}
          </>
        ) : (
          <>
            <div
              aria-hidden="true"
              className={cn(PLACEHOLDER_CLASS, "sm:col-span-2 lg:aspect-auto lg:h-full lg:row-span-2")}
            />
            {rest.map((item) => (
              <div
                key={item.href}
                aria-hidden="true"
                className={PLACEHOLDER_CLASS}
              />
            ))}
          </>
        )}
        <ViewAllCard
          count={components.length}
          className="sm:col-span-2 lg:col-span-1"
        />
      </div>
    </section>
  );
}
