import {
  BookOpenText,
  CheckCircle2,
  Compass,
  CreditCard,
  Folder,
  LayoutDashboard,
  Headphones,
  LayoutGrid,
  Megaphone,
  MessageSquare,
  MousePointerClick,
  PanelsTopLeft,
  Play,
  Settings,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { BLOCKS, type Block, type BlockCategorySlug } from "./blocks";

export type { BlockCategorySlug } from "./blocks";

export type DocsModule = "docs" | "components" | "blocks" | "icons" | "sounds" | "effects";

export function resolveDocsModule(pathname: string): DocsModule {
  if (
    pathname === "/docs" ||
    pathname.startsWith("/docs/") ||
    pathname === "/mcp" ||
    pathname === "/changelog" ||
    pathname === "/sponsors"
  ) {
    return "docs";
  }
  if (pathname === "/blocks" || pathname.startsWith("/blocks/")) {
    return "blocks";
  }
  if (pathname === "/icons" || pathname.startsWith("/icons/")) {
    return "icons";
  }
  if (pathname === "/sounds" || pathname.startsWith("/sounds/")) {
    return "sounds";
  }
  if (pathname === "/effects" || pathname.startsWith("/effects/")) {
    return "effects";
  }
  return "components";
}

export type BlockCategoryMeta = {
  slug: BlockCategorySlug;
  href: string;
  label: { en: string; zh: string };
  Icon: LucideIcon;
  count: number;
  items: readonly Block[];
};

const groups = {
  interactive: { label: { en: "Interactive showcase", zh: "交互动效展示" }, Icon: MousePointerClick },
  ai: { label: { en: "AI chat & models", zh: "AI 对话与模型" }, Icon: Sparkles },
  media: { label: { en: "Audio & presence", zh: "音频与协作" }, Icon: Headphones },
  knowledge: { label: { en: "Research & writing", zh: "知识检索与写作" }, Icon: BookOpenText },
  agent: { label: { en: "Agent workflows", zh: "Agent 任务与审批" }, Icon: Workflow },
  layout: { label: { en: "Workspace navigation", zh: "工作区导航" }, Icon: PanelsTopLeft },
  dashboard: { label: { en: "Analytics", zh: "数据看板" }, Icon: LayoutDashboard },
  auth: { label: { en: "Sign-in & sign-up", zh: "登录与注册" }, Icon: ShieldCheck },
  management: { label: { en: "Teams & billing", zh: "团队与账单" }, Icon: CreditCard },
  settings: { label: { en: "Settings & preferences", zh: "设置与偏好" }, Icon: SlidersHorizontal },
  pricing: { label: { en: "Marketing & pricing", zh: "产品展示与定价" }, Icon: Megaphone },
} satisfies Record<BlockCategorySlug, Pick<BlockCategoryMeta, "label" | "Icon">>;

export const BLOCK_CATEGORIES: readonly BlockCategoryMeta[] = (
  Object.keys(groups) as BlockCategorySlug[]
).map((slug) => {
  const items = BLOCKS.filter((item) => item.category === slug);
  return { slug, ...groups[slug], href: `/blocks/${slug}`, count: items.length, items };
});

export type BlockNavItem = Pick<Block, "id" | "category" | "href" | "label">;

export const BLOCK_NAV_ITEMS: readonly BlockNavItem[] = BLOCK_CATEGORIES.flatMap(
  (group) => group.items,
);

export function isBlockCategory(value: string): value is BlockCategorySlug {
  return BLOCK_CATEGORIES.some((group) => group.slug === value);
}

export type IconCategorySlug =
  | "navigation"
  | "actions"
  | "media"
  | "communication"
  | "files"
  | "system"
  | "status"
  | "commerce"
  | "layout";

export type IconCategoryMeta = {
  slug: IconCategorySlug;
  href: string;
  label: { en: string; zh: string };
  Icon: LucideIcon;
};

export const ICON_CATEGORIES: readonly IconCategoryMeta[] = [
  {
    slug: "navigation",
    href: "/icons/navigation",
    label: { en: "Navigation", zh: "导航" },
    Icon: Compass,
  },
  {
    slug: "actions",
    href: "/icons/actions",
    label: { en: "Actions", zh: "操作" },
    Icon: MousePointerClick,
  },
  {
    slug: "media",
    href: "/icons/media",
    label: { en: "Media", zh: "媒体" },
    Icon: Play,
  },
  {
    slug: "communication",
    href: "/icons/communication",
    label: { en: "Communication", zh: "通信" },
    Icon: MessageSquare,
  },
  {
    slug: "files",
    href: "/icons/files",
    label: { en: "Files", zh: "文件" },
    Icon: Folder,
  },
  {
    slug: "system",
    href: "/icons/system",
    label: { en: "System", zh: "系统" },
    Icon: Settings,
  },
  {
    slug: "status",
    href: "/icons/status",
    label: { en: "Status", zh: "状态" },
    Icon: CheckCircle2,
  },
  {
    slug: "commerce",
    href: "/icons/commerce",
    label: { en: "Commerce", zh: "电商" },
    Icon: ShoppingBag,
  },
  {
    slug: "layout",
    href: "/icons/layout",
    label: { en: "Layout", zh: "布局" },
    Icon: LayoutGrid,
  },
];

export function isIconCategory(value: string): value is IconCategorySlug {
  return ICON_CATEGORIES.some((item) => item.slug === value);
}
