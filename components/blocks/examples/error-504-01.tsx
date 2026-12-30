"use client";

import { createRetryPage } from "@/components/not-found/ErrorPage";

export default createRetryPage({
  code: "504",
  en: {
    headline: "The request timed out.",
    body: "The gateway waited too long for another server to respond. Try again in a moment.",
    action: "Try again",
  },
  zh: {
    headline: "等待响应超时。",
    body: "上游服务未能及时响应。请稍后再试，或返回首页。",
    action: "重新尝试",
  },
});
