"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { localizePath, type Locale } from "@/lib/i18n/config";
import type {
  ClientMessages,
  CoreMessages,
  Messages,
} from "@/lib/i18n/messages";

type I18nValue = {
  lang: Locale;
  m: ClientMessages;
  href: (path: string) => string;
};

const EMPTY_COMPONENTS: Messages["components"] = {};
const EMPTY_DEMOS = {} as Messages["demos"];

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  lang,
  messages,
  children,
}: {
  lang: Locale;
  messages: CoreMessages;
  children: ReactNode;
}) {
  const value = useMemo<I18nValue>(
    () => ({
      lang,
      m: {
        ...messages,
        components: EMPTY_COMPONENTS,
        demos: EMPTY_DEMOS,
      },
      href: (path: string) => localizePath(path, lang),
    }),
    [lang, messages],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function I18nScope({
  components,
  demos,
  children,
}: {
  components?: Messages["components"];
  demos?: Messages["demos"];
  children: ReactNode;
}) {
  const parent = useI18n();
  const value = useMemo<I18nValue>(() => {
    if (!components && !demos) return parent;
    return {
      ...parent,
      m: {
        ...parent.m,
        components: components
          ? { ...parent.m.components, ...components }
          : parent.m.components,
        demos: demos ?? parent.m.demos,
      },
    };
  }, [parent, components, demos]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}
