"use client";

import PasswordInput from "@/components/ui/password-input";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function PasswordInputPage() {
  const { m } = useI18n();
  const t = m.demos.passwordinput;

  return (
    <div className="relative flex h-full items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-[24px] bg-background p-6 shadow-sm ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08]">
        <PasswordInput
          placeholder={t.placeholder}
          labels={t.labels}
          autoComplete="new-password"
        />
      </div>
    </div>
  );
}
