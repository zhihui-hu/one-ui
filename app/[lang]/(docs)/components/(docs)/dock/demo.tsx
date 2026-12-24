"use client";

import { useState } from "react";
import { Compass, Folder, Home, Mail, Music, Settings, Terminal } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Dock, DockItem, DockSeparator } from "@/components/ui/dock";

export default function Demo() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [active, setActive] = useState("home");

  const primary = [
    { id: "home", label: zh ? "首页" : "Home", icon: Home },
    { id: "compass", label: zh ? "探索" : "Explore", icon: Compass },
    { id: "mail", label: zh ? "邮件" : "Mail", icon: Mail, badge: 3 },
    { id: "music", label: zh ? "音乐" : "Music", icon: Music },
    { id: "terminal", label: zh ? "终端" : "Terminal", icon: Terminal },
  ];

  const secondary = [
    { id: "files", label: zh ? "文件" : "Files", icon: Folder },
    { id: "settings", label: zh ? "设置" : "Settings", icon: Settings },
  ];

  return (
    <div className="grid h-full place-items-center p-6">
      <div className="flex flex-col items-center gap-5 pt-10">
        <Dock aria-label={zh ? "应用停靠栏" : "Application dock"}>
          {primary.map(({ id, label, icon: Icon, badge }) => (
            <DockItem
              key={id}
              label={label}
              active={active === id}
              badge={badge}
              onClick={() => setActive(id)}
            >
              <Icon aria-hidden="true" />
            </DockItem>
          ))}
          <DockSeparator />
          {secondary.map(({ id, label, icon: Icon }) => (
            <DockItem
              key={id}
              label={label}
              active={active === id}
              onClick={() => setActive(id)}
            >
              <Icon aria-hidden="true" />
            </DockItem>
          ))}
        </Dock>
        <p className="text-xs text-muted-foreground">
          {zh ? "移动指针或使用 Tab 键体验弹簧放大效果" : "Hover across icons or tab through with the keyboard"}
        </p>
      </div>
    </div>
  );
}
