"use client";

import ErrorPage, { type RetryPageOptions } from "@/components/not-found/ErrorPage";

export default function GatewayTimeout({
  isZh = false,
  retryAction = () => window.location.reload(),
  ...options
}: RetryPageOptions) {
  return (
    <ErrorPage
      {...options}
      isZh={isZh}
      code="504"
      headline={isZh ? "等待响应超时。" : "The request timed out."}
      body={
        isZh
          ? "上游服务未能及时响应。请稍后再试，或返回首页。"
          : "The gateway waited too long for another server to respond. Try again in a moment."
      }
      primary={
        <button type="button" onClick={retryAction}>
          {isZh ? "重新尝试" : "Try again"}
        </button>
      }
    />
  );
}
