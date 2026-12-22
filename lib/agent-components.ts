import type { ComponentSource } from "./components";
import { SITE_REPO } from "./site";

const agents = {
  "automation-sentence": {
    component: "AutomationSentence",
    example: "autoPlay",
    props: [
      { name: "value", type: "AutomationRule" },
      { name: "defaultValue", type: "AutomationRule" },
      { name: "autoPlay", type: "boolean", default: "false" },
      { name: "onValueChange", type: "(rule: AutomationRule) => void" },
      { name: "suggestions", type: "AutomationSuggestions" },
      { name: "onApply", type: "(prompt: string, rule: AutomationRule) => void" },
      { name: "onCancel", type: "() => void" },
      { name: "onEnabledChange", type: "(enabled: boolean, rule: AutomationRule) => void" },
    ],
  },
  "agent-trace": {
    component: "AgentTrace",
    example: "steps={[{ id: \"read\", label: \"Read notes\", detail: \"3 sources\", status: \"done\" }]}",
    props: [
      { name: "steps", type: "TraceStep[]" },
      { name: "open", type: "boolean" },
      { name: "defaultOpen", type: "boolean", default: "true" },
      { name: "onOpenChange", type: "(open: boolean) => void" },
    ],
  },
  "tool-chips": {
    component: "ToolChips",
    example: "tools={[{ id: \"build\", label: \"Compile\", status: \"done\", detail: \"Ready\" }]}",
    props: [
      { name: "tools", type: "ToolCall[]" },
      { name: "activeId", type: "string | null" },
      { name: "onActiveChange", type: "(id: string | null) => void" },
    ],
  },
  "agent-question": {
    component: "AgentQuestion",
    example: "questions={[{ id: \"style\", prompt: \"Choose a style\", options: [\"Brief\", \"Detailed\"] }]}",
    props: [
      { name: "questions", type: "AgentPrompt[]" },
      { name: "answers", type: "Record<string, string[]>" },
      { name: "onAnswersChange", type: "(answers: Record<string, string[]>) => void" },
      { name: "onComplete", type: "(answers: Record<string, string[]>) => void" },
    ],
  },
  "action-approval": {
    component: "ActionApproval",
    example: "heading=\"Publish report?\" description=\"The team will be able to read it.\"",
    props: [
      { name: "heading", type: "string" },
      { name: "description", type: "string" },
      { name: "status", type: "ApprovalStatus" },
      { name: "expiresAt", type: "number" },
      { name: "onDecision", type: "(decision: ApprovalDecision) => void" },
      { name: "onExpire", type: "() => void" },
    ],
  },
  "task-plan": {
    component: "TaskPlan",
    example: "",
    props: [
      { name: "heading", type: "string" },
      { name: "steps", type: "PlanStep[]" },
      { name: "onStepsChange", type: "(steps: PlanStep[]) => void" },
      { name: "onAction", type: "(action: PlanAction, id: string) => void" },
    ],
  },
  flowchart: {
    component: "Flowchart",
    example: `trigger={{ title: "New order", source: "order" }}
    fields={[
      { id: "flavor", label: "flavor", values: ["Vanilla", "Mint"] },
      { id: "size", label: "size", values: ["Small", "Large"] },
    ]}`,
    props: [
      {
        name: "trigger",
        type: "{ title: string; source: string; description?: string; icon?: ReactNode }",
        required: true,
      },
      { name: "fields", type: "readonly FlowchartField[]", required: true },
      { name: "value", type: "readonly FlowchartCondition[]" },
      { name: "defaultValue", type: "readonly FlowchartCondition[]" },
      { name: "onValueChange", type: "(conditions: FlowchartCondition[]) => void" },
      { name: "labels", type: "Partial<FlowchartLabels>" },
    ],
  },
  "context-cards": {
    component: "ContextCards",
    example: "chunks={[{ id: \"a\", title: \"Retention\", body: \"Keep backups for 30 days.\", source: \"Handbook\" }]}",
    props: [
      { name: "chunks", type: "ContextChunk[]" },
      { name: "activeId", type: "string | null" },
      { name: "onActiveChange", type: "(id: string | null) => void" },
    ],
  },
  "diff-table": {
    component: "DiffTable",
    example: "rows={[{ id: \"seat\", label: \"Seats\", before: \"5\", after: \"8\" }]}",
    props: [
      { name: "rows", type: "DiffRow[]" },
      { name: "selectedIds", type: "string[]" },
      { name: "onSelectionChange", type: "(ids: string[]) => void" },
      { name: "onApply", type: "(rows: DiffRow[]) => void" },
    ],
  },
  "agent-ask": {
    component: "AgentAsk",
    example: "requests={[{ id: \"docs\", service: \"Docs\", reason: \"Find the brief\", scope: \"Read files\" }]}",
    props: [
      { name: "requests", type: "AgentRequest[]" },
      { name: "onRespond", type: "(id: string, allow: boolean) => void" },
    ],
  },
  "recommendation-card": {
    component: "RecommendationCard",
    example: "",
    props: [
      { name: "options", type: "Recommendation[]" },
      { name: "selectedId", type: "string" },
      { name: "onSelectedChange", type: "(id: string) => void" },
      { name: "onAccept", type: "(item: Recommendation) => void" },
    ],
  },
  "selection-actions": {
    component: "SelectionActions",
    example: "",
    props: [
      { name: "text", type: "string" },
      { name: "actions", type: "SelectionAction[]" },
      { name: "onTextChange", type: "(text: string) => void" },
    ],
  },
};

export type AgentSlug = keyof typeof agents;

export function isAgentSlug(slug: string): slug is AgentSlug {
  return Object.hasOwn(agents, slug);
}

export const agentComponentSources: ComponentSource[] = Object.entries(agents).map(
  ([slug, { component, example, props }]) => ({
    href: `/components/${slug}`,
    category: ["automation-sentence", "context-cards", "selection-actions"].includes(slug) ? "ai" : "agent",
    isNew: true,
    registry: slug,
    source: `${SITE_REPO}/blob/main/components/ui/${slug}.tsx`,
    dependencies: [
      { name: "lucide-react" },
      ...(slug === "flowchart" ? [{ name: "motion" }] : []),
    ],
    props: [
      ...props,
      { name: "lang", type: '"en" | "zh"', default: '"en"' },
      { name: "className", type: "string" },
    ],
    usage: `import { ${component} } from "@/components/ui/${slug}"

export function Example() {
  return <${component}${example ? ` ${example}` : ""} />
}`,
  }),
);
