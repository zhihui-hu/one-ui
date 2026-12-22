"use client";

import { useState } from "react";
import { FolderLock, RotateCcw } from "lucide-react";
import { ActionApproval, type ApprovalStatus } from "@/components/ui/action-approval";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { playSound } from "@/lib/sounds";

export default function AccessRequest({ isZh = false }: { isZh?: boolean }) {
  const [role, setRole] = useState("view");
  const [status, setStatus] = useState<ApprovalStatus>("pending");
  const roles = isZh
    ? { view: "仅查看", comment: "查看和评论", edit: "编辑内容" }
    : { view: "View only", comment: "View and comment", edit: "Edit content" };
  const permission = roles[role as keyof typeof roles];
  const done = status !== "pending";

  return (
    <section className="mx-auto w-full max-w-md rounded-[28px] border bg-background p-2 text-sm text-foreground shadow-sm">
      <header className="flex items-center gap-2 p-3">
        <FolderLock className="size-4" />
        <strong>{isZh ? "设计资源库" : "Design library"}</strong>
        <span className="ml-auto text-xs text-muted-foreground">{isZh ? "本地模拟" : "Local demo"}</span>
      </header>
      <div className="flex flex-wrap items-center gap-3 p-3">
        <Avatar hint="Nora Yu" size="lg"><AvatarFallback className="bg-orange-100 font-medium text-orange-900">NY</AvatarFallback></Avatar>
        <div className="min-w-0 flex-1">
          <strong>Nora Yu</strong>
          <p className="text-xs text-muted-foreground">{isZh ? "外部协作者" : "External collaborator"}</p>
        </div>
        <select value={role} disabled={done} aria-label={isZh ? "访问权限" : "Access level"}
          onChange={e => setRole(e.target.value)} className="max-w-full rounded-lg border bg-background px-2 py-2 text-xs">
          {Object.entries(roles).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>
      <ActionApproval
        lang={isZh ? "zh" : "en"}
        className="border-0 bg-muted/60 p-4 shadow-none"
        status={status}
        heading={done ? (isZh ? "访问申请已处理" : "Request reviewed") : (isZh ? "允许本次访问？" : "Allow this session?")}
        description={status === "declined"
          ? (isZh ? "Nora 无法打开此文件夹。" : "Nora cannot open this folder.")
          : (isZh ? `本次访问权限为「${permission}」，仅适用于封面素材文件夹。关闭会话后失效。` : `“${permission}” applies to the Cover art folder only. Access ends when the session closes.`)}
        onDecision={action => {
          const approved = action === "approve";
          setStatus(approved ? "approved" : "declined");
          playSound(approved ? "success" : "close", { volume: 0.6 });
        }}
      />
      {done && (
        <button type="button" className="mx-auto mt-1 flex items-center gap-1.5 rounded-full px-4 py-2 text-xs hover:bg-muted"
          onClick={() => { setRole("view"); setStatus("pending"); }}>
          <RotateCcw className="size-3.5" />{isZh ? "重新演示" : "Start over"}
        </button>
      )}
    </section>
  );
}
