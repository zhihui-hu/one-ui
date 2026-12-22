import {
  CheckCircle2,
  Compass,
  CreditCard,
  Folder,
  LayoutDashboard,
  LayoutGrid,
  MessageSquare,
  MousePointerClick,
  Play,
  Settings,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type DocsModule = "components" | "blocks" | "icons";

export function resolveDocsModule(pathname: string): DocsModule {
  if (pathname === "/blocks" || pathname.startsWith("/blocks/")) {
    return "blocks";
  }
  if (pathname === "/icons" || pathname.startsWith("/icons/")) {
    return "icons";
  }
  return "components";
}

export type BlockCategorySlug =
  | "auth"
  | "dashboard"
  | "pricing"
  | "settings"
  | "ai";

export type BlockCategoryMeta = {
  slug: BlockCategorySlug;
  href: string;
  label: { en: string; zh: string };
  Icon: LucideIcon;
  count: number;
};

export const BLOCK_CATEGORIES: readonly BlockCategoryMeta[] = [
  {
    slug: "auth",
    href: "/blocks/auth",
    label: { en: "Authentication", zh: "认证与登录" },
    Icon: ShieldCheck,
    count: 2,
  },
  {
    slug: "dashboard",
    href: "/blocks/dashboard",
    label: { en: "Dashboard", zh: "仪表盘与用量" },
    Icon: LayoutDashboard,
    count: 3,
  },
  {
    slug: "pricing",
    href: "/blocks/pricing",
    label: { en: "Pricing", zh: "定价与套餐" },
    Icon: CreditCard,
    count: 3,
  },
  {
    slug: "settings",
    href: "/blocks/settings",
    label: { en: "Settings", zh: "设置与偏好" },
    Icon: SlidersHorizontal,
    count: 2,
  },
  {
    slug: "ai",
    href: "/blocks/ai",
    label: { en: "AI & Chat", zh: "AI 对话" },
    Icon: Sparkles,
    count: 2,
  },
];

export type BlockNavItem = {
  id: string;
  category: BlockCategorySlug;
  href: string;
  label: { en: string; zh: string };
};

export const BLOCK_NAV_ITEMS: readonly BlockNavItem[] = [
  {
    id: "login-01",
    category: "auth",
    href: "/blocks/auth#login-01",
    label: { en: "Sign In Card", zh: "登录卡片" },
  },
  {
    id: "signup-01",
    category: "auth",
    href: "/blocks/auth#signup-01",
    label: { en: "Sign Up & Verify", zh: "注册与验证" },
  },
  {
    id: "dashboard-01",
    category: "dashboard",
    href: "/blocks/dashboard#dashboard-01",
    label: { en: "Dashboard KPI", zh: "仪表盘指标" },
  },
  {
    id: "billing-01",
    category: "dashboard",
    href: "/blocks/dashboard#billing-01",
    label: { en: "Usage & Billing", zh: "用量与账单" },
  },
  {
    id: "team-01",
    category: "dashboard",
    href: "/blocks/dashboard#team-01",
    label: { en: "Team & Roles", zh: "团队与角色" },
  },
  {
    id: "hero-01",
    category: "pricing",
    href: "/blocks/pricing#hero-01",
    label: { en: "Product Hero", zh: "产品主视觉" },
  },
  {
    id: "pricing-01",
    category: "pricing",
    href: "/blocks/pricing#pricing-01",
    label: { en: "Pricing Plans", zh: "定价方案" },
  },
  {
    id: "faq-01",
    category: "pricing",
    href: "/blocks/pricing#faq-01",
    label: { en: "Interactive FAQ", zh: "常见问题" },
  },
  {
    id: "settings-01",
    category: "settings",
    href: "/blocks/settings#settings-01",
    label: { en: "Workspace Settings", zh: "工作区设置" },
  },
  {
    id: "appearance-01",
    category: "settings",
    href: "/blocks/settings#appearance-01",
    label: { en: "Appearance Controls", zh: "外观与显示" },
  },
  {
    id: "ai-chat-01",
    category: "ai",
    href: "/blocks/ai#ai-chat-01",
    label: { en: "AI Assistant", zh: "AI 对话助手" },
  },
  {
    id: "ai-workflow-01",
    category: "ai",
    href: "/blocks/ai#ai-workflow-01",
    label: { en: "AI Agent Pipeline", zh: "AI 任务流水线" },
  },
];

export function isBlockCategory(value: string): value is BlockCategorySlug {
  return BLOCK_CATEGORIES.some((item) => item.slug === value);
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
