export const GUIDE_PATHS = {
  introduction: "/docs",
  installation: "/docs/installation",
  building: "/docs/building-a-screen",
  theming: "/docs/theming",
  changelog: "/changelog",
  sponsors: "/sponsors",
} as const;

export type GuidePageKey = keyof typeof GUIDE_PATHS;

export const DOC_TOPICS = [
  "introduction",
  "installation",
  "building",
  "theming",
] as const;
