"use client";

import { useState } from "react";
import { Archive, ArchiveRestore, ArrowLeft, Inbox, Mail, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResizablePanels } from "@/components/ui/resizable-panels";
import { cn } from "@/lib/utils";

const letters = [
  {
    id: 1, from: "Nora Lee", time: "10:42", starred: true, archived: false,
    subject: ["Opening night", "开幕之夜"],
    body: [
      "The new prints arrive on Friday. Can we move the installation to the morning? That leaves time for a lighting check before the gallery opens at six.",
      "新一批印刷作品周五送到。我们可以把布展调整到上午吗？这样还能在傍晚六点开馆前检查灯光。",
    ],
  },
  {
    id: 2, from: "Leo Zhang", time: "09:16", starred: false, archived: false,
    subject: ["Gallery map", "展厅导览图"],
    body: [
      "The map is ready for review. The north entrance will be closed on Saturday, so we added a second route through the courtyard.",
      "导览图已经可以审阅了。由于周六北门关闭，我们新增了一条穿过庭院的参观路线。",
    ],
  },
  {
    id: 3, from: "Aria Cole", time: "08:57", starred: false, archived: false,
    subject: ["Press preview", "媒体预览"],
    body: [
      "Six editors confirmed the preview. I reserved the reading room for interviews from two until four.",
      "六位编辑已确认参加预览。我预订了下午两点到四点的阅览室，方便大家进行采访。",
    ],
  },
  {
    id: 4, from: "Ari Kim", time: "08:43", starred: false, archived: true,
    subject: ["Courier receipt", "运输回执"],
    body: [
      "All three crates arrived at the west entrance. The signed receipt is in the exhibition folder.",
      "三只木箱已全部送到西门。签收回执已放入展览资料夹。",
    ],
  },
];

export default function InboxWorkspace({ isZh = false }: { isZh?: boolean }) {
  const [messages, setMessages] = useState(letters);
  const [folder, setFolder] = useState("inbox");
  const [selected, setSelected] = useState<number | null>(null);
  const [detail, setDetail] = useState(false);
  const lang = isZh ? 1 : 0;
  const folders = [
    { id: "inbox", name: isZh ? "收件箱" : "Inbox", icon: Inbox },
    { id: "stars", name: isZh ? "星标" : "Starred", icon: Star },
    { id: "archive", name: isZh ? "归档" : "Archive", icon: Archive },
  ];
  const visible = messages.filter((m) => folder === "stars" ? m.starred : folder === "archive" ? m.archived : !m.archived);
  const active = visible.find((m) => m.id === selected) ?? visible[0];
  const archiveLabel = active?.archived ? (isZh ? "移回收件箱" : "Move to inbox") : (isZh ? "归档" : "Archive");
  const toggle = (key: "starred" | "archived") => {
    setMessages(messages.map((m) => m.id === active.id ? { ...m, [key]: !m[key] } : m));
    if (key === "archived" || folder === "stars") {
      setSelected(null);
      setDetail(false);
    }
  };

  return (
    <div className="@container overflow-hidden rounded-3xl border border-black/[0.08] bg-white text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-10px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:bg-[#161618] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_14px_34px_-10px_rgba(0,0,0,0.6)]">
      <div className="flex min-h-80 flex-col @2xl:flex-row">
        <nav aria-label={isZh ? "邮箱文件夹" : "Mailbox folders"}
          className="flex gap-1 border-b border-border p-2 @2xl:flex-col @2xl:border-r @2xl:border-b-0">
          {folders.map(({ id, name, icon: Icon }) => (
            <button key={id} type="button" aria-label={name} title={name} aria-pressed={folder === id}
              onClick={() => { setFolder(id); setSelected(null); setDetail(false); }}
              className="flex min-h-9 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl text-xs text-muted-foreground motion-safe:transition-colors hover:bg-muted focus-visible:outline-ring aria-pressed:bg-primary/10 aria-pressed:text-primary @2xl:size-10 @2xl:flex-none">
              <Icon aria-hidden className="size-4" />
              <span className="truncate @2xl:hidden">{name}</span>
            </button>
          ))}
        </nav>
        <ResizablePanels className="flex-1" defaultSize={38} minSize={29} maxSize={60}
          collapsible={false} lang={isZh ? "zh" : "en"}>
          <section className={cn(
            "bg-neutral-50/90 p-2 dark:bg-white/[0.025] @[38rem]/panes:block",
            detail && active && "hidden",
          )}>
            <h3 className="flex h-10 items-center justify-between px-2 text-sm font-semibold">
              {folders.find((item) => item.id === folder)?.name}
              <span className="text-xs font-normal text-muted-foreground">{visible.length}</span>
            </h3>
            <ul className="space-y-1">
              {visible.map((message) => (
                <li key={message.id}>
                  <button type="button" aria-pressed={message.id === active.id}
                    onClick={() => { setSelected(message.id); setDetail(true); }}
                    className="grid w-full cursor-pointer grid-cols-1 gap-1 rounded-xl p-3 text-left text-xs hover:bg-background/60 focus-visible:outline-ring @[38rem]/panes:aria-pressed:bg-background @[38rem]/panes:aria-pressed:shadow-sm">
                    <span className="flex items-center gap-1.5">
                      <span className="font-semibold">{message.from}</span>
                      {message.starred && <Star aria-label={isZh ? "已加星标" : "Starred"} className="size-3 fill-amber-400 text-amber-500" />}
                      <span className="ml-auto text-[11px] tabular-nums text-muted-foreground">{message.time}</span>
                    </span>
                    <span className="text-sm">{message.subject[lang]}</span>
                    <span className="truncate text-muted-foreground">{message.body[lang]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
          {!active ? (
            <div role="status" className="grid flex-1 place-content-center justify-items-center gap-2 py-12 text-sm text-muted-foreground">
              <Mail className="size-6" aria-hidden />{isZh ? "此文件夹暂无邮件" : "This folder is empty"}
            </div>
          ) : (
            <article className={cn("min-w-0 flex-1 p-4 @[38rem]/panes:block @[38rem]/panes:p-6", !detail && "hidden")}>
              <div className="flex items-center gap-1">
                <Button type="button" size="sm" variant="ghost" className="@[38rem]/panes:hidden" onClick={() => setDetail(false)}>
                  <ArrowLeft aria-hidden />{isZh ? "邮件" : "Messages"}
                </Button>
                <Button type="button" className="ml-auto" size="icon-sm" variant="ghost" aria-pressed={active.starred}
                  aria-label={isZh ? "星标邮件" : "Star message"} onClick={() => toggle("starred")}>
                  <Star aria-hidden className={cn(active.starred && "fill-amber-400 text-amber-500")} />
                </Button>
                <Button type="button" size="icon-sm" variant="ghost" title={archiveLabel} aria-label={archiveLabel} onClick={() => toggle("archived")}>
                  {active.archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
                </Button>
              </div>
              <h4 className="mt-4 text-xl font-semibold">{active.subject[lang]}</h4>
              <div className="my-5 flex items-center gap-2 text-xs">
                <span aria-hidden className="grid size-8 place-items-center rounded-full bg-indigo-500/15 font-medium text-indigo-700 dark:text-indigo-300">{active.from[0]}</span>
                <span className="font-medium">{active.from}</span>
                <span className="ml-auto text-muted-foreground">{active.time}</span>
              </div>
              <p className="text-sm leading-7 text-foreground/80">{active.body[lang]}</p>
            </article>
          )}
        </ResizablePanels>
      </div>
    </div>
  );
}
