"use client";

import { useId, useRef, useState, type ComponentProps } from "react";
import { ArrowLeft, ArrowRight, Check, MessageCircleQuestionMark, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

export type AgentPrompt = {
  id: string;
  prompt: string;
  options: string[];
  multiple?: boolean;
  allowCustom?: boolean;
};

export type QuestionAnswers = Record<string, string[]>;

export type AgentQuestionProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  lang?: "zh" | "en";
  questions?: AgentPrompt[];
  answers?: QuestionAnswers;
  onAnswersChange?: (answers: QuestionAnswers) => void;
  onComplete?: (answers: QuestionAnswers) => void;
};

const button = "inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-45 motion-safe:transition-colors";

export function AgentQuestion({
  lang = "en",
  questions,
  answers,
  onAnswersChange,
  onComplete,
  className,
  ...props
}: AgentQuestionProps) {
  const zh = lang === "zh";
  const prompts = questions ?? [
    {
      id: "audience",
      prompt: zh ? "这份报告主要给谁看？" : "Who will read this report?",
      options: zh ? ["项目成员", "管理团队", "客户"] : ["Project team", "Leadership", "Customers"],
      allowCustom: true,
    },
    {
      id: "sections",
      prompt: zh ? "需要包含哪些内容？" : "Which sections should I include?",
      options: zh ? ["进展摘要", "关键数据", "风险和下一步"] : ["Progress summary", "Key metrics", "Risks and next steps"],
      multiple: true,
      allowCustom: true,
    },
  ];
  const group = useId();
  const heading = useRef<HTMLLegendElement>(null);
  const [step, setStep] = useState(0);
  const [local, setLocal] = useState<QuestionAnswers>({});
  const [other, setOther] = useState<string>();
  const [submitted, setSubmitted] = useState(false);
  const values = answers ?? local;
  const index = Math.min(step, prompts.length - 1);
  const current = prompts[index];
  const chosen = current && Array.isArray(values[current.id]) ? values[current.id] : [];
  const last = index === prompts.length - 1;
  const custom = other !== undefined && chosen.includes(other)
    ? other
    : chosen.find((value) => !current.options.includes(value));

  const goTo = (next: number) => {
    setStep(next);
    setSubmitted(false);
    setOther(undefined);
    requestAnimationFrame(() => heading.current?.focus());
  };
  const update = (next: string[]) => {
    const nextAnswers = { ...values, [current.id]: next };
    if (!answers) setLocal(nextAnswers);
    onAnswersChange?.(nextAnswers);
  };
  const advance = () => {
    if (!last) {
      goTo(index + 1);
      return;
    }
    const cleaned = Object.fromEntries(prompts.map(({ id }) => [
      id,
      [...new Set((values[id] ?? []).map((text) => text.trim()).filter(Boolean))],
    ]));
    const missing = prompts.findIndex(({ id }) => !cleaned[id].length);
    if (missing !== -1) {
      goTo(missing);
      return;
    }
    setSubmitted(true);
    onComplete?.(cleaned);
  };

  return (
    <div
      {...props}
      lang={lang}
      data-slot="agent-question"
      className={cn("w-full max-w-md rounded-3xl border border-border bg-background p-5 text-sm text-foreground shadow-sm dark:bg-neutral-900", className)}
    >
      {!current ? (
        <p className="text-muted-foreground">{zh ? "暂无问题" : "No questions"}</p>
      ) : submitted ? (
        <div className="space-y-4">
          <p role="status" className="flex items-center gap-2 font-medium">
            <Check aria-hidden className="size-4 text-emerald-600" />
            {zh ? "已确认偏好" : "Preferences confirmed"}
          </p>
          <dl className="space-y-3">
            {prompts.map((item) => (
              <div key={item.id}>
                <dt className="text-xs text-muted-foreground">{item.prompt}</dt>
                <dd className="mt-1 [overflow-wrap:anywhere]">{values[item.id]?.filter((value) => value.trim()).join(zh ? "、" : ", ")}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            className={cn(button, "bg-muted hover:bg-foreground/10")}
            onClick={() => goTo(0)}
          >
            <Pencil aria-hidden className="size-3.5" />
            {zh ? "修改回答" : "Edit answers"}
          </button>
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
            <MessageCircleQuestionMark aria-hidden className="size-4 text-primary" />
            {current.multiple ? (zh ? "可多选" : "Choose one or more") : (zh ? "单选" : "Choose one")}
            <span className="ml-auto font-mono">{index + 1} / {prompts.length}</span>
          </div>
          <fieldset key={current.id} disabled={!!answers && !onAnswersChange} className="min-w-0 space-y-2">
            <legend ref={heading} tabIndex={-1} className="mb-3 text-base font-semibold outline-none [overflow-wrap:anywhere]">
              {current.prompt}
            </legend>
            {current.options.map((option) => (
              <label
                key={option}
                className={cn(
                  "flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 has-focus-visible:outline-2 has-focus-visible:outline-ring motion-safe:transition-colors",
                  chosen.includes(option) ? "border-primary/40 bg-accent" : "border-border hover:bg-muted",
                )}
              >
                <input
                  type={current.multiple ? "checkbox" : "radio"}
                  name={group}
                  checked={chosen.includes(option)}
                  onChange={(event) => {
                    if (!current.multiple || option === custom) setOther(undefined);
                    update(!current.multiple ? [option] : event.target.checked
                      ? [...chosen, option] : chosen.filter((value) => value !== option));
                  }}
                  className="size-4 shrink-0 cursor-pointer accent-primary"
                />
                <span className="[overflow-wrap:anywhere]">{option}</span>
              </label>
            ))}
            {current.allowCustom && (
              <input
                aria-label={zh ? "其他回答" : "Custom answer"}
                placeholder={zh ? "其他回答…" : "Other answer…"}
                value={custom ?? ""}
                onChange={(event) => {
                  const value = event.target.value;
                  const others = current.multiple ? chosen.filter((answer) => answer !== custom) : [];
                  setOther(value);
                  update(value && !others.includes(value) ? [...others, value] : others);
                }}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                  event.preventDefault();
                  if (chosen.some((answer) => answer.trim())) advance();
                }}
                className="min-h-10 w-full rounded-xl border border-border px-3 text-base focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
              />
            )}
          </fieldset>
          <div className="mt-4 flex justify-end gap-2">
            {index > 0 && (
              <button type="button" className={cn(button, "mr-auto hover:bg-muted")} onClick={() => goTo(index - 1)}>
                <ArrowLeft aria-hidden className="size-4" /> {zh ? "返回" : "Back"}
              </button>
            )}
            <button type="button" className={cn(button, "bg-primary text-primary-foreground enabled:hover:bg-primary/90")} disabled={!chosen.some((answer) => answer.trim())} onClick={advance}>
              {last ? (zh ? "确认" : "Confirm") : (zh ? "继续" : "Continue")}
              {last ? <Check aria-hidden className="size-4" /> : <ArrowRight aria-hidden className="size-4" />}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default AgentQuestion;
