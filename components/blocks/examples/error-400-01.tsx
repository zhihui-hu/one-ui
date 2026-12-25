"use client";

import { useState } from "react";
import ErrorPage, { type ErrorPageOptions } from "@/components/not-found/ErrorPage";

export default function BadRequest({
  isZh = false,
  ...options
}: ErrorPageOptions) {
  const [showHelp, setShowHelp] = useState(false);
  const message = isZh
    ? "网址格式有误，或提交的内容不完整。"
    : "The address may be invalid or part of your request may be missing.";
  const help = isZh
    ? "检查复制的链接是否完整。如果刚提交了表单，请返回并补全必填项。"
    : "Check that you copied the entire link. If you submitted a form, go back and fill in all required fields.";

  return (
    <ErrorPage
      {...options}
      isZh={isZh}
      code="400"
      headline={isZh ? "无法处理这个请求。" : "We couldn’t read your request."}
      body={showHelp ? help : message}
      primary={
        <button
          type="button"
          onClick={() => setShowHelp((value) => !value)}
        >
          {showHelp
            ? isZh ? "查看错误原因" : "Show the problem"
            : isZh ? "如何解决" : "How to fix it"}
        </button>
      }
    />
  );
}
