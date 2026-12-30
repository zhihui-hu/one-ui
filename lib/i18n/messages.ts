import en from "@/locales/en";
import zh from "@/locales/zh";
import type { Locale } from "./config";
import type { ComponentTranslation } from "./types";

export type Messages = Omit<typeof en, "components"> & {
  components: Record<string, ComponentTranslation>;
};

export type CoreMessages = Pick<
  Messages,
  "common" | "docs" | "guides" | "home" | "mcp" | "stats"
>;

export type ClientMessages = CoreMessages & {
  components: Messages["components"];
  demos: Messages["demos"];
};

// typed against en so a missing or renamed key in another locale fails the build
const MESSAGES: Record<Locale, Messages> = { en, zh };

export function getMessages(lang: Locale): Messages {
  return MESSAGES[lang];
}

export function getCoreMessages(lang: Locale): CoreMessages {
  const { common, docs, guides, home, mcp, stats } = MESSAGES[lang];
  return { common, docs, guides, home, mcp, stats };
}

// en component text is already baked into lib/components.ts
export function getComponentNameTranslations(
  lang: Locale,
): Record<string, ComponentTranslation> {
  if (lang === "en") return {};
  const out: Record<string, ComponentTranslation> = {};
  for (const [slug, value] of Object.entries(MESSAGES[lang].components)) {
    if (value.name) out[slug] = { name: value.name };
  }
  return out;
}

export function getHomeComponentTranslations(
  lang: Locale,
  featuredSlugs: Iterable<string>,
): Record<string, ComponentTranslation> {
  if (lang === "en") return {};
  const featured = new Set(featuredSlugs);
  const out: Record<string, ComponentTranslation> = {};
  for (const [slug, value] of Object.entries(MESSAGES[lang].components)) {
    if (featured.has(slug)) {
      out[slug] = {
        name: value.name,
        description: value.description,
      };
    } else if (value.name) {
      out[slug] = { name: value.name };
    }
  }
  return out;
}
