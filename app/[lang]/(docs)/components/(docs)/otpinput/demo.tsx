"use client";

import { useState } from "react";
import OtpInput, { type OtpStatus } from "@/components/ui/otp-input";
import { useI18n } from "@/components/i18n/I18nProvider";
import { format } from "@/lib/i18n/format";

const CORRECT_CODE = "123456";

export default function OtpInputPage() {
  const { m } = useI18n();
  const t = m.demos.otpinput;
  const [status, setStatus] = useState<OtpStatus>("idle");

  return (
    <div className="relative flex h-full items-center justify-center p-4">
      <div className="flex flex-col items-center gap-5 rounded-[24px] bg-background px-7 py-6 shadow-sm ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08]">
        <OtpInput
          length={6}
          status={status}
          size="md"
          labels={{
            digit: (position, length) =>
              format(t.labels.digit, { position, length }),
            character: (position, length) =>
              format(t.labels.character, { position, length }),
          }}
          onChange={() => setStatus("idle")}
          onComplete={(code) =>
            setStatus(code === CORRECT_CODE ? "success" : "error")
          }
        />
        <p className="text-xs text-foreground/55">
          {format(t.hint, { code: CORRECT_CODE })}
        </p>
      </div>
    </div>
  );
}
