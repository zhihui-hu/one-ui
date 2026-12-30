"use client";

import { createRetryPage } from "@/components/not-found/ErrorPage";

export default createRetryPage({
  code: "500",
  en: {
    headline: "Something went wrong.",
    body: "Our server couldn’t load this page. Try reloading it or come back later.",
    action: "Reload page",
  },
  zh: {
    headline: "服务器出了点问题。",
    body: "服务器未能加载这个页面。请重新加载，或稍后再来。",
    action: "重新加载",
  },
});
