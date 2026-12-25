"use client";

import ErrorPage, { type ErrorPageOptions } from "@/components/not-found/ErrorPage";

export default function AccessDenied({
  isZh = false,
  actionHref = "/login",
  ...options
}: ErrorPageOptions & { actionHref?: string }) {
  return (
    <ErrorPage
      {...options}
      isZh={isZh}
      code="403"
      headline={isZh ? "你没有访问权限。" : "This page is restricted."}
      body={
        isZh
          ? "请切换到有权限的账号，或联系页面所有者申请访问。"
          : "Switch to an account with access or ask the page owner for permission."
      }
      primary={<a href={actionHref}>{isZh ? "切换账号" : "Switch accounts"}</a>}
    />
  );
}
