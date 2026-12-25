"use client";

import ErrorPage, { type ErrorPageOptions } from "@/components/not-found/ErrorPage";

export default function SignInRequired({
  isZh = false,
  actionHref = "/login",
  ...options
}: ErrorPageOptions & { actionHref?: string }) {
  return (
    <ErrorPage
      {...options}
      isZh={isZh}
      code="401"
      headline={isZh ? "请先登录。" : "Sign in to continue."}
      body={
        isZh
          ? "你尚未登录，或登录状态已失效。登录后即可继续访问。"
          : "You’re signed out or your session has expired. Sign in to open this page."
      }
      primary={<a href={actionHref}>{isZh ? "去登录" : "Sign in"}</a>}
    />
  );
}
