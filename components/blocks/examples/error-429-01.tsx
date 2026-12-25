"use client";

import { useEffect, useState } from "react";
import ErrorPage, { type RetryPageOptions } from "@/components/not-found/ErrorPage";

export default function TooManyRequests({
  retryAfter = 10,
  ...options
}: RetryPageOptions & { retryAfter?: number }) {
  const delay = Math.max(0, Math.ceil(retryAfter));
  return <RateLimitPage key={delay} delay={delay} {...options} />;
}

function RateLimitPage({
  isZh = false,
  delay,
  retryAction = () => window.location.reload(),
  ...options
}: RetryPageOptions & { delay: number }) {
  const [remaining, setRemaining] = useState(delay);
  const waiting = remaining > 0;
  const message = isZh
    ? "短时间内发送了太多请求。请稍等片刻再试。"
    : "You’ve made several requests in a short time. Give it a moment before trying again.";
  const ready = isZh ? "等待时间已结束，现在可以重试了。" : "You can try again now.";

  useEffect(() => {
    if (!waiting) return;
    const deadline = Date.now() + delay * 1000;
    const timer = window.setInterval(() => {
      setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [delay, waiting]);

  return (
    <ErrorPage
      {...options}
      isZh={isZh}
      code="429"
      headline={isZh ? "请求太频繁了。" : "Too many requests."}
      body={waiting ? message : ready}
      primary={
        <button
          type="button"
          className="tabular-nums"
          disabled={waiting}
          onClick={() => {
            setRemaining(delay);
            retryAction();
          }}
        >
          {waiting
            ? isZh ? `${remaining} 秒后重试` : `Retry in ${remaining}s`
            : isZh ? "重新尝试" : "Try again"}
        </button>
      }
    />
  );
}
