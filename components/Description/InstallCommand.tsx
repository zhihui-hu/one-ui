"use client";

import { useMemo, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import {
  installCommand,
  PACKAGE_MANAGERS,
  type ComponentItem,
  type PackageManager,
} from "@/lib/components";
import { buildAiPrompt } from "@/components/catalog/ai-prompt";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { LOGOS } from "../logos";
import CopyButton from "../CopyButton";
import Tooltip from "../Tooltip";
import { useI18n } from "@/components/i18n/I18nProvider";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";

type InstallCommandItem = Pick<ComponentItem, "registry"> &
  Partial<
    Pick<ComponentItem, "name" | "description" | "interaction" | "usage" | "props">
  >;

export default function InstallCommand({
  item,
  showAiPrompt = true,
}: {
  item: InstallCommandItem;
  showAiPrompt?: boolean;
}) {
  const { lang, m } = useI18n();
  const zh = lang === "zh";
  const [pm, setPm] = useState<PackageManager>("npm");
  const { copied: promptCopied, copy: copyPrompt } = useClipboard(1600);
  const command = installCommand(item, pm);

  const options = useMemo<readonly GlassTabOption<PackageManager>[]>(
    () =>
      PACKAGE_MANAGERS.map((manager) => {
        const Logo = LOGOS[manager];
        return {
          value: manager,
          label: manager,
          icon: <Logo className="size-3.5" />,
        };
      }),
    [],
  );

  const aiPrompt = useMemo(() => {
    if (!item.registry) return "";
    return buildAiPrompt({
      name: item.name,
      registry: item.registry,
      description: item.description,
      interaction: item.interaction,
      usage: item.usage,
      props: item.props,
      lang,
    });
  }, [item, lang]);

  if (!command) return null;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <GlassTabs
          aria-label={m.docs.install.changePm}
          size="sm"
          options={options}
          value={pm}
          onValueChange={setPm}
          className="w-fit [&>button]:px-2 sm:[&>button]:px-3"
        />

        {showAiPrompt && aiPrompt && (
          <button
            type="button"
            onClick={() => {
              playSound("copy", { volume: 0.55 });
              void copyPrompt(aiPrompt);
            }}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground/[0.06] px-3 text-xs font-medium text-foreground transition-all hover:bg-foreground/[0.1] active:scale-95 dark:bg-white/[0.08] dark:hover:bg-white/[0.14]"
          >
            {promptCopied ? (
              <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Sparkles className="size-3.5 text-primary" />
            )}
            <span>
              {promptCopied
                ? zh
                  ? "已复制 AI 提示词"
                  : "Prompt copied"
                : zh
                  ? "复制 AI 提示词"
                  : "Copy AI prompt"}
            </span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 rounded-lg bg-muted p-2 pl-3">
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-foreground/80">
          {command}
        </code>
        <Tooltip label={m.common.copyCommand} align="end">
          <CopyButton value={command} title="" />
        </Tooltip>
      </div>
    </div>
  );
}
