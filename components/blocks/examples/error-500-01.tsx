"use client";

import ErrorPage, { type RetryPageOptions } from "@/components/not-found/ErrorPage";

export default function InternalServerError({
  isZh = false,
  retryAction = () => window.location.reload(),
  ...options
}: RetryPageOptions) {
  return (
    <ErrorPage
      {...options}
      isZh={isZh}
      code="500"
      headline={isZh ? "服务器出了点问题。" : "Something went wrong."}
      body={
        isZh
          ? "服务器未能加载这个页面。请重新加载，或稍后再来。"
          : "Our server couldn’t load this page. Try reloading it or come back later."
      }
      primary={
        <button type="button" onClick={retryAction}>
          {isZh ? "重新加载" : "Reload page"}
        </button>
      }
    />
  );
}
