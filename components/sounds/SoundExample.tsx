"use client";

import { useState } from "react";
import { Mic, Send } from "lucide-react";
import { AiStatus } from "@/components/ui/ai-status";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { TickSlider } from "@/components/ui/tick-slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SoundName } from "@/lib/sounds";
import { library } from "./catalog";
import { getOrbGradient } from "./sound-visuals";

// hexagonal offsets for the 7-option magnetic selector preview
const HEX_OFFSETS = [
  { x: 0, y: 0 },
  { x: 0, y: -56 },
  { x: 49, y: -28 },
  { x: 49, y: 28 },
  { x: 0, y: 56 },
  { x: -49, y: 28 },
  { x: -49, y: -28 },
] as const;

export default function SoundExample({
  name,
  label,
  zh,
  play,
}: {
  name: SoundName;
  label: string;
  zh: boolean;
  play: () => void;
}) {
  const [active, setActive] = useState(false);
  const [tab, setTab] = useState("one");
  const [selectedHex, setSelectedHex] = useState(0);
  const group = library[name][0];
  const trigger = () => {
    setActive((value) => !value);
    play();
  };

  if (group === "glass") {
    const gradient = getOrbGradient(name);
    return (
      <div
        role="radiogroup"
        aria-label={label}
        className="relative grid size-44 place-items-center"
      >
        {HEX_OFFSETS.map((pos, idx) => {
          const isSelected = selectedHex === idx;
          const sel = HEX_OFFSETS[selectedHex];
          const dx = pos.x - sel.x;
          const dy = pos.y - sel.y;
          const dist = Math.hypot(dx, dy) || 1;
          const repel = isSelected ? 0 : 6;
          const tx = pos.x + (dx / dist) * repel;
          const ty = pos.y + (dy / dist) * repel;

          return (
            <button
              key={idx}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${zh ? "选项" : "Option"} ${idx + 1}`}
              onClick={() => {
                setSelectedHex(idx);
                play();
              }}
              style={{
                transform: `translate3d(${tx}px, ${ty}px, 0) scale(${isSelected ? 1.24 : 0.92})`,
                background: isSelected ? gradient : undefined,
              }}
              className={cn(
                "absolute grid size-11 cursor-pointer place-items-center rounded-full border border-foreground/10 bg-background/90 text-xs font-medium shadow-xs transition-all duration-300 ease-[cubic-bezier(0.22,1.16,0.36,1)] active:scale-95",
                isSelected && "border-transparent text-white shadow-md",
              )}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    );
  }

  if (group === "ai") {
    return (
      <div className="flex w-full max-w-xs items-center justify-between gap-3 rounded-2xl border border-foreground/8 bg-background/95 p-4 shadow-sm">
        <AiStatus
          state={active ? (name === "agentWaiting" ? "waiting" : "done") : "thinking"}
          label={active ? label : zh ? "思考中" : "Thinking"}
          timer={false}
        />
        <Button type="button" variant="secondary" size="sm" onClick={trigger}>
          {zh ? "切换" : "Change"}
        </Button>
      </div>
    );
  }

  if (group === "motion" || name === "notch" || name === "tick") {
    return (
      <div className="flex w-full max-w-xs flex-col gap-3 rounded-2xl border border-foreground/8 bg-background/95 p-5 shadow-sm">
        <span className="text-xs font-medium text-muted-foreground">
          {zh ? "拖动或松开试听" : "Drag or release to play"}
        </span>
        <TickSlider
          ticks={24}
          defaultValue={44}
          sound={false}
          aria-label={label}
          onPointerUp={play}
          onKeyUp={(e) => {
            if (e.key.startsWith("Arrow")) play();
          }}
        />
      </div>
    );
  }

  if (group === "navigation") {
    return (
      <div className="w-full max-w-xs rounded-2xl border border-foreground/8 bg-background/95 p-4 shadow-sm">
        <GlassTabs
          aria-label={label}
          value={tab}
          sound={false}
          className="grid w-full grid-cols-2"
          onValueChange={(value) => {
            setTab(value);
            play();
          }}
          options={[
            { value: "one", label: zh ? "概览" : "Overview" },
            { value: "two", label: zh ? "活动" : "Activity" },
          ]}
        />
      </div>
    );
  }

  if (group === "feedback" || group === "communication") {
    const Icon = name === "voiceJoin" || name === "voiceLeave" ? Mic : Send;
    return (
      <div className="flex w-full max-w-xs items-center justify-between gap-3 rounded-2xl border border-foreground/8 bg-background/95 p-4 shadow-sm">
        <span role="status" className="text-xs font-medium">
          {active ? label : zh ? "等待操作" : "Ready"}
        </span>
        <Button type="button" variant="secondary" size="sm" onClick={trigger}>
          {group === "communication" && <Icon className="size-3.5" />}
          {zh ? "模拟操作" : "Try action"}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-xs items-center justify-between gap-4 rounded-2xl border border-foreground/8 bg-background/95 px-5 py-4 shadow-sm">
      <span className="text-sm font-medium">{zh ? "在开关上试听" : "Try on a switch"}</span>
      <Switch aria-label={label} sound={false} onCheckedChange={play} />
    </div>
  );
}
