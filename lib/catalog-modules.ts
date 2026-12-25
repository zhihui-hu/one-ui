import {
  CheckCircle2,
  Code2,
  Compass,
  FileExclamationPoint,
  Folder,
  Headphones,
  LayoutDashboard,
  LayoutGrid,
  Megaphone,
  MessageSquare,
  MousePointerClick,
  PanelsTopLeft,
  Play,
  Settings,
  Shapes,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Users,
  WandSparkles,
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
  ai: { label: { en: "AI & Agents", zh: "AI 与智能体" }, Icon: Sparkles },
  dashboard: { label: { en: "Analytics & Data", zh: "数据与看板" }, Icon: LayoutDashboard },
  workspace: { label: { en: "Workspace & Admin", zh: "工作区与管理" }, Icon: PanelsTopLeft },
  collaboration: { label: { en: "Tasks & Collaboration", zh: "项目与协作" }, Icon: Users },
  auth: { label: { en: "Auth & Onboarding", zh: "登录与引导" }, Icon: ShieldCheck },
  marketing: { label: { en: "Marketing & Landing", zh: "官网与营销" }, Icon: Megaphone },
  media: { label: { en: "Audio & Media", zh: "音视频与媒体" }, Icon: Headphones },
  controls: { label: { en: "Inputs & Widgets", zh: "表单与控件" }, Icon: SlidersHorizontal },
  visual: { label: { en: "Visual & Motion", zh: "视觉与动效" }, Icon: WandSparkles },
  errors: { label: { en: "Error Pages", zh: "错误页面" }, Icon: FileExclamationPoint },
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
  | "communication"
  | "media"
  | "files"
  | "layout"
  | "system"
  | "status"
  | "commerce"
  | "development"
  | "users"
  | "brands"
  | "other";

export type IconCategoryMeta = {
  slug: IconCategorySlug;
  href: string;
  label: { en: string; zh: string };
  Icon: LucideIcon;
  count: number;
};

export const ICON_CATEGORIES: readonly IconCategoryMeta[] = [
  {
    slug: "navigation",
    href: "/icons/navigation",
    label: { en: "Navigation", zh: "导航与方向" },
    Icon: Compass,
    count: 1830,
  },
  {
    slug: "actions",
    href: "/icons/actions",
    label: { en: "Actions", zh: "操作与编辑" },
    Icon: MousePointerClick,
    count: 2106,
  },
  {
    slug: "communication",
    href: "/icons/communication",
    label: { en: "Communication", zh: "通信与消息" },
    Icon: MessageSquare,
    count: 1152,
  },
  {
    slug: "media",
    href: "/icons/media",
    label: { en: "Media", zh: "媒体与影音" },
    Icon: Play,
    count: 1001,
  },
  {
    slug: "files",
    href: "/icons/files",
    label: { en: "Files", zh: "文件与文档" },
    Icon: Folder,
    count: 1317,
  },
  {
    slug: "layout",
    href: "/icons/layout",
    label: { en: "Layout", zh: "布局与界面" },
    Icon: LayoutGrid,
    count: 1443,
  },
  {
    slug: "system",
    href: "/icons/system",
    label: { en: "System", zh: "系统与设备" },
    Icon: Settings,
    count: 1271,
  },
  {
    slug: "status",
    href: "/icons/status",
    label: { en: "Status", zh: "状态与安全" },
    Icon: CheckCircle2,
    count: 805,
  },
  {
    slug: "commerce",
    href: "/icons/commerce",
    label: { en: "Commerce", zh: "商业与金融" },
    Icon: ShoppingBag,
    count: 970,
  },
  {
    slug: "development",
    href: "/icons/development",
    label: { en: "Development", zh: "开发与数据" },
    Icon: Code2,
    count: 1104,
  },
  {
    slug: "users",
    href: "/icons/users",
    label: { en: "Users", zh: "用户与团队" },
    Icon: Users,
    count: 450,
  },
  {
    slug: "brands",
    href: "/icons/brands",
    label: { en: "Brands", zh: "品牌标志" },
    Icon: Tag,
    count: 3751,
  },
  {
    slug: "other",
    href: "/icons/other",
    label: { en: "Life & Other", zh: "生活与其他" },
    Icon: Shapes,
    count: 7398,
  },
];

export const TOTAL_UNIFIED_ICONS = ICON_CATEGORIES.reduce(
  (sum, item) => sum + item.count,
  0,
);

export function isIconCategory(value: string): value is IconCategorySlug {
  return ICON_CATEGORIES.some((item) => item.slug === value);
}
