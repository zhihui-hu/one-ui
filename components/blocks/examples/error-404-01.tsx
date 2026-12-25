"use client";

import type { ReactElement } from "react";
import ErrorPage, { type ErrorPageOptions } from "@/components/not-found/ErrorPage";

type NotFoundOptions = ErrorPageOptions & {
  actionHref?: string;
  headline?: string;
  body?: string;
  primary?: ReactElement;
  secondary?: ReactElement;
};

export default function PageNotFound({
  isZh = false,
  actionHref = "/components",
  headline = isZh ? "这个页面走丢了。" : "This page went missing.",
  body = isZh
    ? "链接已失效或页面已移动。所有组件都还在原处。"
    : "The link is broken or the page moved. Every component is still right where you left it.",
  primary = <a href={actionHref}>{isZh ? "浏览组件" : "Browse components"}</a>,
  ...options
}: NotFoundOptions) {
  return (
    <ErrorPage
      {...options}
      isZh={isZh}
      code="404"
      headline={headline}
      body={body}
      primary={primary}
    />
  );
}
