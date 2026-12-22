import charts from "./showcase-charts.json";
import controls from "./showcase-controls.json";
import media from "./showcase-media.json";
import type { ComponentSource, ComponentCategory } from "./components";
import type { ComponentTranslation } from "./i18n/types";
import { SITE_REPO } from "./site";

type Entry = {
  slug: string;
  component: string;
  example?: string;
  usage?: string;
  category: string;
  props: ComponentSource["props"];
  dependencies?: string[];
  en: ComponentTranslation;
  zh: ComponentTranslation;
};

const entries = [...charts, ...controls, ...media] as Entry[];
const slugs = new Set(entries.map(({ slug }) => slug));
export const hasShowcase = (slug: string) => slugs.has(slug);

export function showcaseText(lang: "en" | "zh"): Record<string, ComponentTranslation> {
  return Object.fromEntries(entries.map((entry) => [entry.slug, entry[lang]]));
}

export const showcaseSources: ComponentSource[] = entries.map(({ slug, component, category, props, example, usage, dependencies }) => ({
  href: `/components/${slug}`,
  registry: slug,
  source: `${SITE_REPO}/blob/main/components/ui/${slug}.tsx`,
  category: category as ComponentCategory,
  isNew: true,
  dependencies: dependencies?.map((name) => ({ name })),
  props,
  usage: usage ?? `"use client"

import { ${component} } from "@/components/ui/${slug}"

export function Demo() {
  return <${component}${example ? " " + example : ""} />
}`,
}));
