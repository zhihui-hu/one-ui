"use client";

import { createLinkPage } from "@/components/not-found/ErrorPage";

export default createLinkPage({
  code: "403",
  en: {
    headline: "This page is restricted.",
    body: "Switch to an account with access or ask the page owner for permission.",
    action: "Switch accounts",
  },
  zh: {
    headline: "你没有访问权限。",
    body: "请切换到有权限的账号，或联系页面所有者申请访问。",
    action: "切换账号",
  },
}, "/login");
