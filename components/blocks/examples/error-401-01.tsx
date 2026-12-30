"use client";

import { createLinkPage } from "@/components/not-found/ErrorPage";

export default createLinkPage({
  code: "401",
  en: {
    headline: "Sign in to continue.",
    body: "You’re signed out or your session has expired. Sign in to open this page.",
    action: "Sign in",
  },
  zh: {
    headline: "请先登录。",
    body: "你尚未登录，或登录状态已失效。登录后即可继续访问。",
    action: "去登录",
  },
}, "/login");
