import type { MetadataRoute } from "next";
import { galleries, galleryPages } from "@/components/galleries/catalog";
import { components } from "@/lib/components";
import { BLOCKS } from "@/lib/blocks";
import { GUIDE_PATHS } from "@/lib/guide-pages";
import { LOCALES, localizePath } from "@/lib/i18n/config";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

type Entry = Omit<MetadataRoute.Sitemap[number], "url" | "alternates"> & {
  path: string;
};

const ENTRIES: Entry[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  {
    path: "/components",
    changeFrequency: "weekly",
    priority: 0.9,
  },
  ...galleries.map(({ path }) => ({ path, changeFrequency: "weekly" as const, priority: 0.8 })),
  ...galleryPages.map(({ path }) => ({
    path,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  })),
  ...BLOCKS.map((block) => ({
    path: block.href,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  })),
  {
    path: "/mcp",
    changeFrequency: "monthly",
    priority: 0.6,
  },
  {
    path: "/stats",
    changeFrequency: "daily",
    priority: 0.4,
  },
  ...Object.values(GUIDE_PATHS).map((path) => ({
    path,
    changeFrequency: "monthly" as const,
  })),
  ...(["/privacy", "/terms", "/dmca"] as const).map((path) => ({
    path,
    lastModified: new Date("2026-11-24"),
    changeFrequency: "yearly" as const,
    priority: 0.3,
  })),
  ...components.map((component) => ({
    path: component.href,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  })),
];

const absolute = (path: string) =>
  path === "/" ? SITE_URL : `${SITE_URL}${path}`;

export default function sitemap(): MetadataRoute.Sitemap {
  return ENTRIES.flatMap(({ path, ...entry }) =>
    LOCALES.map((lang) => ({
      ...entry,
      url: absolute(localizePath(path, lang)),
    })),
  );
}
