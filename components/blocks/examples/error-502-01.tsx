"use client";

import ErrorPage, { type RetryPageOptions } from "@/components/not-found/ErrorPage";

export default function BadGateway({
  isZh = false,
  retryAction = () => window.location.reload(),
  ...options
}: RetryPageOptions) {
  return (
    <ErrorPage
      {...options}
      isZh={isZh}
      code="502"
      headline={isZh ? "服务连接异常。" : "We couldn’t connect."}
      body={
        isZh
          ? "网关收到了无效的响应。请稍等片刻，再重新连接。"
          : "The gateway received an invalid response from another server. Try reconnecting in a moment."
      }
      primary={
        <button type="button" onClick={retryAction}>
          {isZh ? "重新连接" : "Reconnect"}
        </button>
      }
    />
  );
}
