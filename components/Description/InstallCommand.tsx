"use client";

import { useMemo, useState } from "react";
import {
  installCommand,
  PACKAGE_MANAGERS,
  type ComponentItem,
  type PackageManager,
} from "@/lib/components";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { LOGOS } from "../logos";
import CopyButton from "../CopyButton";
import Tooltip from "../Tooltip";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function InstallCommand({ item }: { item: Pick<ComponentItem, "registry"> }) {
  const { m } = useI18n();
  const [pm, setPm] = useState<PackageManager>("npm");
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

  if (!command) return null;

  return (
    <div className="flex flex-col gap-2.5">
      <GlassTabs
        aria-label={m.docs.install.changePm}
        size="sm"
        options={options}
        value={pm}
        onValueChange={setPm}
        className="w-fit [&>button]:px-2 sm:[&>button]:px-3"
      />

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
