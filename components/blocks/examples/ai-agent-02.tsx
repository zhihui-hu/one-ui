"use client";

import { useId, useState } from "react";
import { CalendarDays, FolderOpen, LockKeyhole, Mail, RotateCcw, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ActionApproval, type ApprovalStatus } from "@/components/ui/action-approval";
import { AiStatus } from "@/components/ui/ai-status";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Button } from "@/components/ui/button";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type Decision = { status: ApprovalStatus; expiresAt?: number };

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;
const initial: Decision[] = [{ status: "pending" }, { status: "pending" }, { status: "expired" }];

export default function ApprovalInbox({ isZh = false }: { isZh?: boolean }) {
  const id = useId();
  const reduced = useReducedMotion() ?? false;
  const [active, setActive] = useState(0);
  const [decisions, setDecisions] = useState(initial);

  const requests = [
    {
      icon: Mail,
      label: isZh ? "发送校样" : "Send proof",
      scope: isZh ? "只读链接 · 2 位收件人" : "Read-only link · 2 recipients",
      title: isZh ? "给两位编辑发送最终校样？" : "Email the final proof to both editors?",
      detail: isZh
        ? "将第 18 期的 PDF 校样发给林溪和周舟。邮件会附上只读链接，不包含源文件。"
        : "Lin and Jo will receive a read-only link to the issue 18 PDF. The working files stay private.",
    },
    {
      icon: CalendarDays,
      label: isZh ? "预约评审" : "Book review",
      scope: isZh ? "单次日程 · 6 位成员" : "Single event · 6 attendees",
      title: isZh ? "将评审会议添加到编辑日历？" : "Add a review to the editorial calendar?",
      detail: isZh
        ? "周四 14:00 至 14:30，邀请编辑组的 6 位成员。只允许创建这一次活动。"
        : "Invite six editors for Thursday, 14:00 to 14:30. This request covers one calendar event.",
    },
    {
      icon: FolderOpen,
      label: isZh ? "读取插画" : "Read artwork",
      scope: isZh ? "只读 Art/18 · 30 秒有效" : "Read-only Art/18 · 30s window",
      title: isZh ? "允许查看插画文件夹？" : "Allow access to the artwork folder?",
      detail: isZh
        ? "读取 Art/18 下的 12 张图片以生成目录。只读访问，重新请求后需在 30 秒内确认。"
        : "Read 12 images in Art/18 to build the index. A renewed request stays open for 30 seconds.",
    },
  ];

  const labels = isZh
    ? { pending: "待处理", approved: "已批准", declined: "已拒绝", expired: "已过期", failed: "失败" }
    : { pending: "Pending", approved: "Approved", declined: "Declined", expired: "Expired", failed: "Failed" };

  const pending = decisions.filter((d) => d.status === "pending").length;
  const current = requests[active];

  function update(index: number, decision: Decision) {
    playSound(decision.status === "approved" ? "success" : decision.status === "declined" ? "close" : "pop", {
      volume: 0.55,
    });
    setDecisions((items) => items.map((item, i) => (i === index ? decision : item)));
  }

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="@container mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-border/70 bg-background text-sm text-foreground shadow-xs"
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3">
        <ShieldCheck className="size-4 text-primary" />
        <h3 className="font-semibold tracking-tight">{isZh ? "操作审批中心" : "Approval inbox"}</h3>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          <AnimatedCounter value={pending} /> {isZh ? "项待处理" : "pending"}
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <AiStatus
            state={pending > 0 ? "waiting" : "done"}
            label={pending > 0 ? (isZh ? "等待授权" : "Needs review") : (isZh ? "已清空" : "Cleared")}
            timer={false}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={isZh ? "重置审批" : "Reset approvals"}
            onClick={() => {
              playSound("reset", { volume: 0.6 });
              setDecisions(initial);
              setActive(0);
            }}
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </header>

      <div className="grid divide-y divide-border/60 @[34rem]:grid-cols-[12.5rem_minmax(0,1fr)] @[34rem]:divide-x @[34rem]:divide-y-0">
        <div role="tablist" aria-label={isZh ? "审批请求" : "Approval requests"} className="flex gap-1 bg-muted/20 p-2 @[34rem]:flex-col">
          {requests.map(({ label, icon: Icon }, i) => {
            const selected = active === i;
            return (
              <button
                key={label}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={selected}
                aria-controls={`${id}-panel-${i}`}
                onClick={() => {
                  playSound("softTap", { volume: 0.5 });
                  setActive(i);
                }}
                className={cn(
                  "flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left motion-safe:transition-colors @[34rem]:flex-none",
                  selected ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium">{label}</span>
                  <span className="block truncate text-[11px] opacity-70">{labels[decisions[i].status]}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="min-w-0 p-4">
          <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
            <LockKeyhole className="size-3.5 shrink-0 text-primary" />
            <span>{current.scope}</span>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              role="tabpanel"
              id={`${id}-panel-${active}`}
              aria-labelledby={`${id}-tab-${active}`}
              initial={reduced ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -4 }}
              transition={reduced ? { duration: 0 } : { duration: 0.16 }}
            >
              <ActionApproval
                className="max-w-none rounded-none border-0 bg-transparent p-0 shadow-none dark:bg-transparent"
                lang={isZh ? "zh" : "en"}
                heading={current.title}
                description={current.detail}
                {...decisions[active]}
                onExpire={() => update(active, { status: "expired" })}
                onDecision={(action) =>
                  update(
                    active,
                    action === "retry"
                      ? { status: "pending", expiresAt: Date.now() + 30000 }
                      : { status: action === "approve" ? "approved" : "declined" },
                  )
                }
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
}
