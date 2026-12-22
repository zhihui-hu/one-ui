"use client";

import { useState } from "react";
import { Mic, Send } from "lucide-react";
import { AiStatus } from "@/components/ui/ai-status";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { TickSlider } from "@/components/ui/tick-slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import type { SoundName } from "@/lib/sounds";
import { library } from "./catalog";

export default function SoundExample({ name, label, zh, play }: {
  name: SoundName; label: string; zh: boolean; play: () => void;
}) {
  const [active, setActive] = useState(false);
  const [tab, setTab] = useState("one");
  const group = library[name][0];
  const trigger = () => { setActive((value) => !value); play(); };
  if (group === "ai") {
    return (
      <div className="flex items-center justify-between gap-2">
        <AiStatus state={active ? name === "agentWaiting" ? "waiting" : "done" : "thinking"}
          label={active ? label : zh ? "思考中" : "Thinking"} timer={false} />
        <Button type="button" variant="secondary" size="sm" onClick={trigger}>{zh ? "切换" : "Change"}</Button>
      </div>
    );
  }
  if (group === "motion" || name === "notch" || name === "tick") {
    return <div className="flex items-center gap-4">
      <span className="shrink-0 text-xs font-medium">{zh ? "松开试听" : "Release to play"}</span>
      <TickSlider ticks={24} defaultValue={44} sound={false} aria-label={label}
        onPointerUp={play} onKeyUp={(e) => { if (e.key.startsWith("Arrow")) play(); }} />
    </div>;
  }
  if (group === "navigation") {
    return <GlassTabs aria-label={label} value={tab} sound={false}
      className="grid w-full grid-cols-2" onValueChange={(value) => { setTab(value); play(); }}
      options={[{ value: "one", label: zh ? "概览" : "Overview" }, { value: "two", label: zh ? "活动" : "Activity" }]} />;
  }
  if (group === "feedback" || group === "communication") {
    const Icon = name === "voiceJoin" || name === "voiceLeave" ? Mic : Send;
    return <div className="flex items-center justify-between gap-2">
      <span role="status" className="text-xs font-medium">{active ? label : zh ? "等待操作" : "Ready"}</span>
      <Button type="button" variant="secondary" size="sm" onClick={trigger}>
        {group === "communication" && <Icon className="size-3.5" />}{zh ? "模拟操作" : "Try action"}
      </Button>
    </div>;
  }
  return <div className="flex items-center justify-between gap-2">
    <h2 className="text-sm font-medium">{zh ? "在开关上试听" : "Try on a switch"}</h2>
    <Switch aria-label={label} sound={false} onCheckedChange={play} />
  </div>;
}
