"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Copy,
  MessageSquare,
  Search,
  Send,
  Sparkles,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type CategoryId = "all" | "writing" | "engineering" | "product" | "marketing";

type PromptItem = {
  id: string;
  category: Exclude<CategoryId, "all">;
  title: { en: string; zh: string };
  summary: { en: string; zh: string };
  template: { en: string; zh: string };
  defaults: Record<string, { en: string; zh: string }>;
};

const PROMPTS: PromptItem[] = [
  {
    id: "launch-note",
    category: "marketing",
    title: { en: "Release announcement", zh: "版本发布公告" },
    summary: {
      en: "Turn changelog bullets into a crisp product update.",
      zh: "将更新日志整理为简洁的产品发布说明。",
    },
    template: {
      en: "Write a {{tone}} release note for {{audience}} announcing {{feature}}. Lead with the user benefit and end with a clear next step.",
      zh: "以{{tone}}的语气，为{{audience}}撰写关于{{feature}}的发布公告。开篇突出用户收益，结尾给出明确行动指引。",
    },
    defaults: {
      tone: { en: "confident, concise", zh: "克制、清晰" },
      audience: { en: "design engineers", zh: "设计工程师" },
      feature: { en: "live variable templates", zh: "实时变量模板" },
    },
  },
  {
    id: "pr-review",
    category: "engineering",
    title: { en: "Pull request review", zh: "代码评审助手" },
    summary: {
      en: "Audit a diff for edge cases, regressions, and readability.",
      zh: "针对变更代码检查边界条件、回归风险与可读性。",
    },
    template: {
      en: "Review this {{stack}} pull request focused on {{focus}}. Flag correctness risks first, then suggest concise refactors.",
      zh: "请评审这份基于 {{stack}} 的代码变更，重点关注{{focus}}。优先指出正确性风险，再给出精简重构建议。",
    },
    defaults: {
      stack: { en: "TypeScript + React", zh: "TypeScript + React" },
      focus: { en: "state race conditions", zh: "状态竞态条件" },
    },
  },
  {
    id: "prd-outline",
    category: "product",
    title: { en: "One-page PRD brief", zh: "一页纸需求文档" },
    summary: {
      en: "Structure goals, scope, and success metrics in minutes.",
      zh: "快速梳理目标、范围与核心衡量指标。",
    },
    template: {
      en: "Draft a one-page PRD for {{product}} aimed at {{goal}}. Include problem statement, non-goals, and 3 measurable launch criteria.",
      zh: "为{{product}}起草一份围绕{{goal}}的一页纸 PRD，包含问题定义、不做项以及 3 条可量化验收标准。",
    },
    defaults: {
      product: { en: "Team Prompt Hub", zh: "团队提示词库" },
      goal: { en: "cutting draft time by 40%", zh: "将起草耗时缩短 40%" },
    },
  },
  {
    id: "executive-summary",
    category: "writing",
    title: { en: "Executive brief", zh: "高管摘要提炼" },
    summary: {
      en: "Distill long meeting notes into decisions and owners.",
      zh: "将长篇会议纪要压缩为结论与负责人清单。",
    },
    template: {
      en: "Summarize the notes below in a {{tone}} voice for {{audience}}. Group output into Decisions, Risks, and Next Actions.",
      zh: "请用{{tone}}的风格为{{audience}}提炼以下纪要，按「关键结论」「潜在风险」「下一步行动」三部分输出。",
    },
    defaults: {
      tone: { en: "direct, scannable", zh: "直白、易扫读" },
      audience: { en: "product leadership", zh: "产品负责人" },
    },
  },
];

function extractVars(template: string): string[] {
  const matches = template.match(/\{\{(\w+)\}\}/g) ?? [];
  return Array.from(new Set(matches.map((m) => m.slice(2, -2))));
}

export default function PromptLibraryBlock({
  isZh = false,
}: {
  isZh?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const [category, setCategory] = React.useState<CategoryId>("all");
  const [query, setQuery] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string>(PROMPTS[0].id);
  const [valuesByPrompt, setValuesByPrompt] = React.useState<
    Record<string, Record<string, string>>
  >({});
  const [copied, setCopied] = React.useState(false);
  const [chatPreview, setChatPreview] = React.useState<string | null>(null);

  const categories: { id: CategoryId; label: string }[] = [
    { id: "all", label: isZh ? "全部" : "All" },
    { id: "writing", label: isZh ? "写作" : "Writing" },
    { id: "engineering", label: isZh ? "工程" : "Engineering" },
    { id: "product", label: isZh ? "产品" : "Product" },
    { id: "marketing", label: isZh ? "增长" : "Marketing" },
  ];

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROMPTS.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      const title = (isZh ? item.title.zh : item.title.en).toLowerCase();
      const summary = (isZh ? item.summary.zh : item.summary.en).toLowerCase();
      return title.includes(q) || summary.includes(q);
    });
  }, [category, query, isZh]);

  const activePrompt =
    PROMPTS.find((item) => item.id === selectedId) ?? PROMPTS[0];
  const templateText = isZh
    ? activePrompt.template.zh
    : activePrompt.template.en;
  const variableNames = React.useMemo(
    () => extractVars(templateText),
    [templateText],
  );

  const getVarValue = (prompt: PromptItem, name: string) => {
    const custom = valuesByPrompt[prompt.id]?.[name];
    if (custom !== undefined) return custom;
    const def = prompt.defaults[name];
    return def ? (isZh ? def.zh : def.en) : "";
  };

  const renderedPrompt = React.useMemo(() => {
    return templateText.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
      const value = getVarValue(activePrompt, key).trim();
      return value || `{{${key}}}`;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateText, activePrompt, valuesByPrompt, isZh]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(renderedPrompt);
    } catch {
      // clipboard may be restricted in embedded previews
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="@container rounded-3xl border border-black/[0.08] bg-gradient-to-b from-[#fafafa] to-[#f4f5f8] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-10px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:from-[#161618] dark:to-[#111113] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_14px_34px_-10px_rgba(0,0,0,0.6)] @md:p-6">
      <div className="flex flex-col gap-3 pb-4 @md:flex-row @md:items-center @md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="size-3" />
              {isZh ? "提示词库" : "Prompt Library"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {filtered.length} {isZh ? "条模板" : "templates"}
            </span>
          </div>
          <h3 className="mt-1.5 font-runde text-lg font-semibold tracking-tight @sm:text-xl">
            {isZh ? "可复用 AI 变量模板" : "Reusable AI prompts with variables"}
          </h3>
        </div>

        <div className="relative w-full @md:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isZh ? "搜索提示词..." : "Search prompts..."}
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 pb-4">
        {categories.map((item) => {
          const active = category === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.id)}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 text-xs font-medium motion-safe:transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-white text-muted-foreground ring-1 ring-black/[0.07] hover:text-foreground dark:bg-[#1e1e21] dark:ring-white/[0.09]",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 @lg:grid-cols-12">
        <div className="grid gap-3 @sm:grid-cols-2 @lg:col-span-7">
          {filtered.length === 0 ? (
            <Card className="@sm:col-span-2">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                {isZh ? "没有匹配的提示词模板。" : "No matching prompt templates."}
              </CardContent>
            </Card>
          ) : (
            filtered.map((item) => {
              const selected = item.id === activePrompt.id;
              const vars = extractVars(
                isZh ? item.template.zh : item.template.en,
              );
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setChatPreview(null);
                  }}
                  className={cn(
                    "group flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left motion-safe:transition-all",
                    selected
                      ? "border-primary/50 bg-white shadow-[0_6px_20px_-8px_rgba(0,0,0,0.12)] ring-2 ring-primary/15 dark:bg-[#1e1e22]"
                      : "border-black/[0.07] bg-white/80 hover:border-black/[0.14] hover:bg-white dark:border-white/[0.08] dark:bg-[#1a1a1d]/80 dark:hover:bg-[#1e1e22]",
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm text-foreground">
                        {isZh ? item.title.zh : item.title.en}
                      </span>
                      <Badge variant="outline" className="text-[11px] capitalize">
                        {categories.find((c) => c.id === item.category)?.label}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {isZh ? item.summary.zh : item.summary.en}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {vars.map((v) => (
                      <span
                        key={v}
                        className="rounded-md bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary"
                      >
                        {`{{${v}}}`}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <Card className="@lg:col-span-5">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <SlidersHorizontal className="size-3.5" />
                {isZh ? "变量填充" : "Live variables"}
              </div>
              <Badge variant="secondary" className="font-mono text-[11px]">
                {variableNames.length} {isZh ? "个变量" : "vars"}
              </Badge>
            </div>
            <CardTitle className="text-base">
              {isZh ? activePrompt.title.zh : activePrompt.title.en}
            </CardTitle>
            <CardDescription className="text-xs">
              {isZh
                ? "修改变量值即可实时更新下方提示词。"
                : "Edit variables below to update the compiled prompt live."}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-3.5">
            <div className="grid gap-2.5">
              {variableNames.map((name) => (
                <label key={name} className="grid gap-1">
                  <span className="font-mono text-xs text-muted-foreground">
                    {`{{${name}}}`}
                  </span>
                  <Input
                    value={getVarValue(activePrompt, name)}
                    onChange={(e) => {
                      const next = e.target.value;
                      setValuesByPrompt((prev) => ({
                        ...prev,
                        [activePrompt.id]: {
                          ...prev[activePrompt.id],
                          [name]: next,
                        },
                      }));
                    }}
                    className="h-8 text-xs"
                  />
                </label>
              ))}
            </div>

            <div className="rounded-xl border border-black/[0.06] bg-muted/50 p-3 text-xs leading-relaxed text-foreground dark:border-white/[0.08]">
              {renderedPrompt}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={handleCopy}
              >
                {copied ? (
                  <>
                    <Check className="size-3.5" />
                    {isZh ? "已复制" : "Copied"}
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" />
                    {isZh ? "复制提示词" : "Copy prompt"}
                  </>
                )}
              </Button>
              <Button
                type="button"
                size="sm"
                className="flex-1"
                onClick={() => setChatPreview(renderedPrompt)}
              >
                <MessageSquare className="size-3.5" />
                {isZh ? "在对话中使用" : "Use in chat"}
              </Button>
            </div>

            <AnimatePresence>
              {chatPreview ? (
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: 4 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-xl border border-primary/25 bg-primary/5 p-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-1.5">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-primary">
                      <Send className="size-3" />
                      {isZh ? "已载入对话草稿" : "Loaded into chat draft"}
                    </span>
                    <button
                      type="button"
                      aria-label={isZh ? "关闭预览" : "Close preview"}
                      onClick={() => setChatPreview(null)}
                      className="cursor-pointer rounded-md p-0.5 text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                  <p className="line-clamp-3 text-xs text-foreground/90">
                    {chatPreview}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
