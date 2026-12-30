"use client";

import { createRetryPage } from "@/components/not-found/ErrorPage";

export default createRetryPage({
  code: "502",
  en: {
    headline: "We couldn’t connect.",
    body: "The gateway received an invalid response from another server. Try reconnecting in a moment.",
    action: "Reconnect",
  },
  zh: {
    headline: "服务连接异常。",
    body: "网关收到了无效的响应。请稍等片刻，再重新连接。",
    action: "重新连接",
  },
});
