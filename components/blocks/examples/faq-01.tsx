"use client";

import * as React from "react";
import {
  Check,
  Clock,
  HelpCircle,
  Mail,
  Search,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type FaqCategory = "all" | "general" | "billing" | "security" | "technical";

type FaqEntry = {
  id: string;
  category: Exclude<FaqCategory, "all">;
  q: { en: string; zh: string };
  a: { en: string; zh: string };
};

const FAQ_ITEMS: FaqEntry[] = [
  {
    id: "faq-commercial",
    category: "general",
    q: {
      en: "Can I use One UI blocks in commercial client projects?",
      zh: "One UI 的代码块可以用于商业或外包项目吗？",
    },
    a: {
      en: "Yes. Every component and block is open source and safe to customize for personal, SaaS, or client deliverables without attribution requirements.",
      zh: "可以。所有组件与代码块均采用宽松开源许可，支持个人、SaaS 与客户商业项目自由定制和发布。",
    },
  },
  {
    id: "faq-updates",
    category: "general",
    q: {
      en: "How do I receive updates after copying a block?",
      zh: "复制源码后如何获取后续更新？",
    },
    a: {
      en: "Re-run the shadcn CLI add command anytime to pull the latest version, or inspect the diff in the block's Code tab before merging changes.",
      zh: "随时重新运行 shadcn CLI 安装命令即可拉取最新版本，也可以先在源码面板对比改动后再合并。",
    },
  },
  {
    id: "faq-prorate",
    category: "billing",
    q: {
      en: "Can I switch billing cycles or adjust team seats anytime?",
      zh: "支持随时切换计费周期或增减团队席位吗？",
    },
    a: {
      en: "Yes. Plan upgrades and extra seats prorate automatically for the remaining days in your billing period, and new quotas activate immediately.",
      zh: "可以。方案升级与席位调整会按当前计费周期剩余天数自动折算差价，新配额立即生效。",
    },
  },
  {
    id: "faq-refund",
    category: "billing",
    q: {
      en: "Do paid plans include a trial and invoice export?",
      zh: "付费方案提供试用期和正规发票导出吗？",
    },
    a: {
      en: "Every Pro workspace starts with a 14-day full-featured trial. PDF invoices with VAT or tax IDs are generated automatically on each charge.",
      zh: "每个 Pro 工作区均提供 14 天全功能免费试用，每次扣费后自动生成包含税号信息的 PDF 账单。",
    },
  },
  {
    id: "faq-security",
    category: "security",
    q: {
      en: "How are private registry tokens and secrets protected?",
      zh: "私有组件源的访问令牌与密钥如何保障安全？",
    },
    a: {
      en: "Tokens are scoped per environment, stored hashed at rest, and support zero-downtime key rotation with a 24-hour grace window.",
      zh: "所有令牌按环境隔离并加密哈希存储，支持 24 小时平滑过渡期的零停机密钥轮换。",
    },
  },
  {
    id: "faq-compliance",
    category: "security",
    q: {
      en: "Do you support SAML SSO and audit logging?",
      zh: "是否支持 SAML 单点登录与操作审计日志？",
    },
    a: {
      en: "Enterprise workspaces include Okta, Google Workspace, and Entra ID SAML SSO plus 365-day exportable audit trails.",
      zh: "企业版内置 Okta、Google Workspace 与 Entra ID 单点登录，并提供 365 天可导出审计日志。",
    },
  },
  {
    id: "faq-dark-motion",
    category: "technical",
    q: {
      en: "Do blocks support dark mode and prefers-reduced-motion?",
      zh: "组件是否原生适配深色模式与减少动态效果？",
    },
    a: {
      en: "All blocks use semantic Tailwind CSS tokens for light and dark surfaces and automatically disable spring motion when reduced motion is enabled.",
      zh: "全部代码块均基于语义化 Tailwind 深浅色变量，并在系统开启减少动态效果时自动降级弹簧动画。",
    },
  },
  {
    id: "faq-runtime",
    category: "technical",
    q: {
      en: "Is a proprietary theme provider required at runtime?",
      zh: "运行时需要引入专有主题框架吗？",
    },
    a: {
      en: "No. Components compile cleanly with standard React 19, Tailwind CSS v4, and your existing CSS variables.",
      zh: "不需要。所有组件均基于标准 React 19 与 Tailwind CSS v4，直接复用你项目现有的 CSS 变量即可。",
    },
  },
];

export default function FaqBlock({ isZh = false }: { isZh?: boolean }) {
  const [category, setCategory] = React.useState<FaqCategory>("all");
  const [query, setQuery] = React.useState("");
  const [votes, setVotes] = React.useState<Record<string, "yes" | "no">>({});
  const [contacted, setContacted] = React.useState(false);

  const categories: { id: FaqCategory; label: string }[] = [
    { id: "all", label: isZh ? "全部" : "All" },
    { id: "general", label: isZh ? "通用" : "General" },
    { id: "billing", label: isZh ? "计费" : "Billing" },
    { id: "security", label: isZh ? "安全" : "Security" },
    { id: "technical", label: isZh ? "技术" : "Technical" },
  ];

  const trimmed = query.trim().toLowerCase();

  const filtered = React.useMemo(() => {
    return FAQ_ITEMS.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!trimmed) return true;
      return (
        item.q.en.toLowerCase().includes(trimmed) ||
        item.q.zh.toLowerCase().includes(trimmed) ||
        item.a.en.toLowerCase().includes(trimmed) ||
        item.a.zh.toLowerCase().includes(trimmed)
      );
    });
  }, [category, trimmed]);

  const lang = isZh ? "zh" : "en";

  return (
    <div className="@container mx-auto w-full max-w-2xl">
      <Card className="overflow-hidden">
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="text-lg">
                {isZh ? "帮助与常见问题" : "Help & Frequently Asked Questions"}
              </CardTitle>
              <CardDescription className="mt-1 text-xs">
                {isZh
                  ? "按分类或关键词快速查找授权、计费、安全与集成解答。"
                  : "Filter by topic or search instant answers on licensing, billing, security, and setup."}
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-foreground/[0.05] px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
              {filtered.length} / {FAQ_ITEMS.length}
            </span>
          </div>

          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={
                isZh
                  ? "搜索问题，例如：SSO、发票、深色模式..."
                  : "Search questions, e.g. SSO, billing, dark mode..."
              }
              aria-label={isZh ? "搜索常见问题" : "Search FAQ"}
              className="h-9 w-full rounded-full border border-foreground/10 bg-foreground/[0.03] pl-9 pr-9 text-xs text-foreground placeholder:text-muted-foreground/75 outline-none transition-colors focus:border-foreground/25 focus:bg-background [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={isZh ? "清除搜索" : "Clear search"}
                className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.08] hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label={isZh ? "问题分类" : "FAQ categories"}
            className="flex flex-wrap gap-1.5"
          >
            {categories.map((cat) => {
              const active = category === cat.id;
              const count =
                cat.id === "all"
                  ? FAQ_ITEMS.length
                  : FAQ_ITEMS.filter((item) => item.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playSound("softTap", { volume: 0.35 });
                    setCategory(cat.id);
                  }}
                  className={cn(
                    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors",
                    active
                      ? "bg-foreground text-background"
                      : "bg-foreground/[0.05] text-foreground/75 hover:bg-foreground/[0.09] dark:bg-white/[0.07]",
                  )}
                >
                  <span>{cat.label}</span>
                  <span
                    className={cn(
                      "font-mono text-[10px] tabular-nums",
                      active ? "opacity-75" : "text-muted-foreground",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </CardHeader>

        <CardContent>
          {filtered.length > 0 ? (
            <Accordion
              type="single"
              collapsible
              defaultValue={filtered[0]?.id}
            >
              {filtered.map((item) => {
                const vote = votes[item.id];
                return (
                  <AccordionItem key={item.id} value={item.id}>
                    <AccordionTrigger className="text-left text-[13.5px]">
                      {item.q[lang]}
                    </AccordionTrigger>
                    <AccordionContent className="space-y-3 text-xs leading-relaxed text-muted-foreground">
                      <p>{item.a[lang]}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-foreground/[0.03] px-3 py-2 dark:bg-white/[0.04]">
                        <span className="text-[11px] text-muted-foreground">
                          {vote
                            ? isZh
                              ? "感谢你的反馈，我们会持续优化文档。"
                              : "Thanks for your feedback."
                            : isZh
                              ? "这条回答对你有帮助吗？"
                              : "Was this answer helpful?"}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-pressed={vote === "yes"}
                            onClick={() => {
                              playSound("softTap", { volume: 0.35 });
                              setVotes((prev) => ({ ...prev, [item.id]: "yes" }));
                            }}
                            className={cn(
                              "inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors",
                              vote === "yes"
                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : "border-foreground/10 bg-background text-muted-foreground hover:text-foreground",
                            )}
                          >
                            <ThumbsUp className="size-2.5" />
                            {isZh ? "有帮助" : "Yes"}
                          </button>
                          <button
                            type="button"
                            aria-pressed={vote === "no"}
                            onClick={() => {
                              playSound("softTap", { volume: 0.35 });
                              setVotes((prev) => ({ ...prev, [item.id]: "no" }));
                            }}
                            className={cn(
                              "inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors",
                              vote === "no"
                                ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                : "border-foreground/10 bg-background text-muted-foreground hover:text-foreground",
                            )}
                          >
                            <ThumbsDown className="size-2.5" />
                            {isZh ? "没帮助" : "No"}
                          </button>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-foreground/15 py-8 text-center">
              <HelpCircle aria-hidden className="size-5 text-muted-foreground" />
              <p className="text-xs font-medium text-foreground">
                {isZh ? "未找到相关问题" : "No matching questions"}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-1 h-7 rounded-full text-xs"
                onClick={() => {
                  setCategory("all");
                  setQuery("");
                }}
              >
                {isZh ? "重置筛选" : "Reset filters"}
              </Button>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex-wrap justify-between gap-3 border-t border-foreground/8 bg-foreground/[0.02] py-4 dark:bg-white/[0.02]">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-foreground">
              {contacted
                ? isZh
                  ? "已收到你的支持请求"
                  : "Support request received"
                : isZh
                  ? "还有其他定制或企业采购问题？"
                  : "Still need help with your setup?"}
            </p>
            <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock aria-hidden className="size-3" />
              {contacted
                ? isZh
                  ? "工程师将在 2 小时内通过邮件回复你。"
                  : "An engineer will reply by email within 2 hours."
                : isZh
                  ? "平均响应时间少于 2 小时"
                  : "Average reply time under 2 hours"}
            </p>
          </div>
          <Button
            type="button"
            variant={contacted ? "secondary" : "default"}
            size="sm"
            className="rounded-full text-xs"
            onClick={() => {
              playSound(contacted ? "softTap" : "success", { volume: 0.45 });
              setContacted((prev) => !prev);
            }}
          >
            {contacted ? (
              <>
                <Check className="size-3.5" />
                {isZh ? "已发送" : "Sent"}
              </>
            ) : (
              <>
                <Mail className="size-3.5" />
                {isZh ? "联系支持团队" : "Contact support"}
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
