"use client";

import { useId, useRef, useState } from "react";
import { Bell, ChevronRight, LockKeyhole, Settings2, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const initial = {
  name: "Alex Chen",
  email: "alex@example.com",
  mentions: true,
  reports: false,
  visible: true,
  activity: false,
};

export default function WorkspacePreferences({ isZh = false }: { isZh?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const titleId = useId();
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [page, setPage] = useState("profile");
  const [updated, setUpdated] = useState(false);
  const heading = isZh ? "工作区设置" : "Workspace settings";
  const sections = [
    { id: "profile", icon: UserRound, name: isZh ? "个人资料" : "Profile", detail: saved.email },
    {
      id: "alerts", icon: Bell, name: isZh ? "通知" : "Alerts",
      detail: isZh ? "提及和周报" : "Mentions and weekly reports",
    },
    {
      id: "privacy", icon: LockKeyhole, name: isZh ? "隐私" : "Privacy",
      detail: saved.visible ? (isZh ? "团队成员可见" : "Visible to the team") : (isZh ? "仅自己可见" : "Only you"),
    },
  ];
  const options = [
    { page: "alerts", key: "mentions", label: isZh ? "有人提及我" : "When someone mentions me", hint: isZh ? "收到评论提醒" : "Notify me about comments." },
    { page: "alerts", key: "reports", label: isZh ? "每周简报" : "Weekly digest", hint: isZh ? "每周一汇总项目进展" : "Review progress on Mondays." },
    { page: "privacy", key: "visible", label: isZh ? "团队通讯录" : "Team directory", hint: isZh ? "向同事展示我的资料" : "Let teammates find my profile." },
    { page: "privacy", key: "activity", label: isZh ? "显示在线状态" : "Online status", hint: isZh ? "让同事知道我是否在线" : "Show when I am available." },
  ] as const;
  const open = (id: string) => {
    setPage(id);
    setDraft(saved);
    setUpdated(false);
    dialog.current?.showModal();
  };

  return (
    <div className="@container">
      <div className="mx-auto max-w-md rounded-3xl border border-black/[0.08] bg-white p-4 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-10px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:bg-[#161618] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_14px_34px_-10px_rgba(0,0,0,0.6)]">
        <div className="flex items-center gap-3 p-2">
          <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-linear-to-br from-teal-500 to-blue-600 text-lg font-semibold text-white">
            {saved.name[0].toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold">{saved.name}</h3>
            <p role="status" className={cn("text-xs", updated ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground")}>
              {updated ? (isZh ? "已在预览中保存" : "Saved in this preview") : heading}
            </p>
          </div>
          <Button type="button" size="icon" variant="outline" aria-label={heading} aria-haspopup="dialog" onClick={() => open("profile")}>
            <Settings2 aria-hidden />
          </Button>
        </div>
        <div className="mt-3 divide-y divide-black/[0.06] rounded-2xl border border-black/[0.05] bg-neutral-50/90 px-3 dark:divide-white/[0.07] dark:border-white/[0.07] dark:bg-white/[0.03]">
          {sections.map(({ id, icon: Icon, name, detail }) => (
            <button key={id} type="button" onClick={() => open(id)} aria-haspopup="dialog"
              className="flex w-full cursor-pointer items-center gap-3 py-3 text-left focus-visible:outline-ring">
              <Icon aria-hidden className="size-4 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{name}</span>
                <span className="block truncate text-xs text-muted-foreground">{detail}</span>
              </span>
              <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            </button>
          ))}
        </div>
      </div>
      <dialog ref={dialog} aria-labelledby={titleId}
        className="@container fixed inset-0 m-auto max-h-[85dvh] w-[min(38rem,100cqi,calc(100vw-2rem))] overflow-auto rounded-3xl border border-black/[0.08] bg-white text-foreground shadow-xl backdrop:bg-black/35 backdrop:backdrop-blur-xs dark:border-white/[0.1] dark:bg-[#161618]">
        <form ref={form} onSubmit={(e) => {
          e.preventDefault();
          if (!draft.name.trim()) return;
          setSaved({ ...draft, name: draft.name.trim() });
          setUpdated(true);
          dialog.current?.close();
        }}>
          <header className="flex items-center justify-between border-b border-border p-3 pl-5">
            <h3 id={titleId} className="font-semibold">{heading}</h3>
            <Button variant="ghost" size="icon-sm" type="button" aria-label={isZh ? "关闭" : "Close"} onClick={() => dialog.current?.close()}>
              <X aria-hidden />
            </Button>
          </header>
          <div className="flex flex-col @lg:flex-row">
            <div className="p-2 @lg:w-40 @lg:shrink-0">
              <GlassTabs
                role="tablist"
                aria-label={heading}
                value={page}
                onValueChange={(next) => {
                  if (page === "profile" && !form.current?.reportValidity()) return;
                  setPage(next);
                }}
                options={sections.map(({ id, icon: Icon, name }) => ({
                  id: `${titleId}-${id}`,
                  "aria-controls": `${titleId}-panel`,
                  value: id,
                  label: name,
                  icon: <Icon />,
                }))}
                className="grid w-full grid-cols-3 rounded-2xl @lg:grid-cols-1 [&>button]:h-13 [&>button]:flex-col [&>button]:rounded-xl [&>button]:px-1 [&>button]:text-xs @lg:[&>button]:h-10 @lg:[&>button]:flex-row @lg:[&>button]:justify-start @lg:[&>button]:px-3 @lg:[&>button]:text-sm [&_[data-glass-highlight]]:rounded-xl"
              />
            </div>
            <section
              role="tabpanel"
              id={`${titleId}-panel`}
              aria-labelledby={`${titleId}-${page}`}
              className="flex min-h-52 min-w-0 flex-1 flex-col gap-5 p-5 text-sm"
            >
              {page === "profile" && (
                <>
                  <label className="grid gap-2">
                    {isZh ? "显示名称" : "Display name"}
                    <Input required pattern=".*\S.*" maxLength={48} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                  </label>
                  <label className="grid gap-2">
                    {isZh ? "联系邮箱" : "Contact email"}
                    <Input type="email" required value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
                  </label>
                </>
              )}
              {options.filter((item) => item.page === page).map(({ key, label, hint }) => (
                <div key={key} className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{label}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
                  </div>
                  <Switch size="sm" aria-label={label} checked={draft[key]}
                    onCheckedChange={(checked) => setDraft({ ...draft, [key]: checked })} />
                </div>
              ))}
            </section>
          </div>
          <footer className="flex justify-end gap-2 border-t border-border p-3">
            <Button variant="ghost" type="button" onClick={() => dialog.current?.close()}>{isZh ? "取消" : "Cancel"}</Button>
            <Button type="submit" disabled={!draft.name.trim()}>{isZh ? "保存更改" : "Save changes"}</Button>
          </footer>
        </form>
      </dialog>
    </div>
  );
}
