"use client";

import { useEffect, useState, type ComponentType } from "react";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { RetryPageOptions } from "@/components/not-found/ErrorPage";

export function errorPagePreview(
  Page: ComponentType<RetryPageOptions & { actionHref?: string }>,
  actionPath?: string,
) {
  return function ErrorPagePreview({ isZh }: { isZh?: boolean }) {
    const { href } = useI18n();
    const [attempt, setAttempt] = useState(0);
    const [retrying, setRetrying] = useState(false);

    useEffect(() => {
      if (!retrying) return;
      const timer = window.setTimeout(() => {
        setAttempt((value) => value + 1);
        setRetrying(false);
      }, 800);
      return () => window.clearTimeout(timer);
    }, [retrying]);

    return (
      <div className="relative w-full">
        <Page
          key={attempt}
          embedded
          isZh={isZh}
          homeHref={href("/")}
          actionHref={actionPath ? href(actionPath) : undefined}
          retryAction={() => setRetrying(true)}
        />
        {retrying && (
          <p
            role="status"
            className="pointer-events-none absolute inset-x-0 bottom-2 flex items-center justify-center gap-2 text-xs text-muted-foreground"
          >
            <Spinner aria-hidden className="size-3.5" />
            {isZh ? "正在重新加载预览…" : "Reloading preview…"}
          </p>
        )}
      </div>
    );
  };
}
