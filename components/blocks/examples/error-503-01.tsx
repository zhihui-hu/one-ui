"use client";

import { createLinkPage } from "@/components/not-found/ErrorPage";

export default createLinkPage({
  code: "503",
  en: {
    headline: "Service temporarily unavailable.",
    body: "The service may be busy or under maintenance. Check the status page for updates.",
    action: "Check status",
  },
  zh: {
    headline: "服务暂时不可用。",
    body: "服务可能正在维护或当前访问量过大。你可以查看服务状态，了解恢复进度。",
    action: "查看服务状态",
  },
}, "/status");
