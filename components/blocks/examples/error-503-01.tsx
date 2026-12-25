"use client";

import ErrorPage, { type ErrorPageOptions } from "@/components/not-found/ErrorPage";

export default function ServiceUnavailable({
  isZh = false,
  actionHref = "/status",
  ...options
}: ErrorPageOptions & { actionHref?: string }) {
  return (
    <ErrorPage
      {...options}
      isZh={isZh}
      code="503"
      headline={isZh ? "服务暂时不可用。" : "Service temporarily unavailable."}
      body={
        isZh
          ? "服务可能正在维护或当前访问量过大。你可以查看服务状态，了解恢复进度。"
          : "The service may be busy or under maintenance. Check the status page for updates."
      }
      primary={<a href={actionHref}>{isZh ? "查看服务状态" : "Check status"}</a>}
    />
  );
}
