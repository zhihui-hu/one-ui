"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";
import { registryItemUrl } from "@/lib/site";

export default function Demo() {
  const { m } = useI18n();
  const t = m.demos.liquidglass.action;
  const command = `npx shadcn@latest add ${registryItemUrl("glass-action-button")}`;

  return (
    <div className="grid h-full place-items-center px-6">
      <GlassActionButton
        size="lg"
        material="tinted"
        className="bg-primary text-primary-foreground"
        onAction={() => navigator.clipboard.writeText(command)}
        pendingLabel={t.pending}
        successLabel={t.done}
        errorLabel={t.error}
        resetAfter={1500}
      >
        {t.label}
      </GlassActionButton>
    </div>
  );
}
