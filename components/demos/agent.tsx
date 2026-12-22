"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { Locale } from "@/lib/i18n/config";
import type { AgentSlug } from "@/lib/agent-components";

const AutomationSentence = dynamic(() => import("@/components/ui/automation-sentence"));

const demos: Record<AgentSlug, ComponentType<{ lang: Locale }>> = {
  "automation-sentence": ({ lang }) => <AutomationSentence key={lang} lang={lang} autoPlay />,
  "agent-trace": dynamic(() => import("@/components/ui/agent-trace").then((mod) => mod.AgentTrace)),
  "tool-chips": dynamic(() => import("@/components/ui/tool-chips").then((mod) => mod.ToolChips)),
  "agent-question": dynamic(() => import("@/components/ui/agent-question").then((mod) => mod.AgentQuestion)),
  "action-approval": dynamic(() => import("@/components/ui/action-approval").then((mod) => mod.ActionApproval)),
  "task-plan": dynamic(() => import("@/components/ui/task-plan").then((mod) => mod.TaskPlan)),
  flowchart: dynamic(() => import("@/components/demos/flowchart")),
  "context-cards": dynamic(() => import("@/components/ui/context-cards").then((mod) => mod.ContextCards)),
  "diff-table": dynamic(() => import("@/components/ui/diff-table").then((mod) => mod.DiffTable)),
  "agent-ask": dynamic(() => import("@/components/ui/agent-ask").then((mod) => mod.AgentAsk)),
  "recommendation-card": dynamic(() => import("@/components/ui/recommendation-card").then((mod) => mod.RecommendationCard)),
  "selection-actions": dynamic(() => import("@/components/ui/selection-actions").then((mod) => mod.SelectionActions)),
};

export function AgentDemo({ slug, compact = false }: { slug: AgentSlug; compact?: boolean }) {
  const { lang } = useI18n();
  const Demo = demos[slug];

  if (compact) {
    return (
      <div aria-hidden inert className="pointer-events-none flex size-full items-center justify-center overflow-hidden">
        <div className="flex w-[148%] shrink-0 scale-[0.62] justify-center">
          <Demo lang={lang} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-w-0 flex-col overflow-auto overscroll-contain px-1 py-6 md:px-4 md:py-20">
      <div className="my-auto flex w-full shrink-0 justify-center">
        <Demo lang={lang} />
      </div>
    </div>
  );
}
