"use client";

import { KeyRound } from "lucide-react";
import { CopyField } from "@/components/ui/copy-field";
import { SecretField } from "@/components/ui/secret-field";

export default function KeyReveal({ isZh = false }: { isZh?: boolean }) {
  const lang = isZh ? "zh" : "en";
  return (
    <section className="mx-auto w-full max-w-md space-y-4 rounded-3xl border border-border bg-background p-5 text-foreground shadow-sm">
      <header className="flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary"><KeyRound aria-hidden className="size-4" /></span>
        <h3 className="text-sm font-semibold">{isZh ? "开发者凭据" : "Developer credentials"}</h3>
        <span className="ml-auto rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{isZh ? "示例" : "Demo"}</span>
      </header>
      <div>
        <h4 className="mb-2 text-xs font-medium text-muted-foreground">{isZh ? "接口地址" : "Endpoint"}</h4>
        <CopyField lang={lang} value="https://api.example.com/v1" />
      </div>
      <div>
        <h4 className="mb-2 text-xs font-medium text-muted-foreground">{isZh ? "示例密钥" : "Example key"}</h4>
        <SecretField lang={lang} value="demo_only_preview_7248" />
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{isZh ? "按住眼睛图标或空格键查看，松开即隐藏。复制会包含完整示例密钥。" : "Hold the eye or Space to reveal. Copy includes the entire example key."}</p>
    </section>
  );
}
