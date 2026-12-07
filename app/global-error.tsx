"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { reloadForUpdate } from "@/lib/app-update";
import { splitLocale } from "@/lib/i18n/config";
import "./globals.css";

const BUILD_TIME = process.env.NEXT_PUBLIC_BUILD_TIME;
const RECOVERY_KEY = "one-ui:deployment-recovery";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  const isChinese = splitLocale(usePathname() ?? "/").lang === "zh";

  useEffect(() => {
    if (!BUILD_TIME || process.env.NODE_ENV !== "production") return;

    const recoveryKey = `${RECOVERY_KEY}:${BUILD_TIME}`;
    const controller = new AbortController();
    const manifest = new URL("/app-version.json", window.location.origin);
    manifest.searchParams.set("t", String(Date.now()));

    void fetch(manifest, { cache: "no-store", signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((version) => {
        const nextBuild = version?.build;
        if (
          controller.signal.aborted ||
          typeof nextBuild !== "string" ||
          !nextBuild ||
          nextBuild === BUILD_TIME
        ) {
          return;
        }

        if (window.sessionStorage.getItem(recoveryKey)) return;
        window.sessionStorage.setItem(recoveryKey, "1");
        reloadForUpdate();
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  return (
    <html lang={isChinese ? "zh-CN" : "en"}>
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>
        <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
          <div className="w-full max-w-sm">
            <h1 className="text-2xl font-semibold tracking-tight">
              {isChinese ? "页面暂时无法加载" : "This page couldn’t load"}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {isChinese
                ? "刷新重试，或返回上一页。"
                : "Reload to try again, or go back."}
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={reloadForUpdate}
                className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
              >
                {isChinese ? "刷新" : "Reload"}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.history.length > 1) window.history.back();
                  else window.location.assign(isChinese ? "/zh" : "/");
                }}
                className="cursor-pointer rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-accent"
              >
                {isChinese ? "返回" : "Back"}
              </button>
            </div>
            {error.digest && (
              <p className="mt-4 text-xs text-muted-foreground">
                Error {error.digest}
              </p>
            )}
          </div>
        </main>
      </body>
    </html>
  );
}
