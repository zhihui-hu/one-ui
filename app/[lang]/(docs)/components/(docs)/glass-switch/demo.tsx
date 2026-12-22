"use client";

import { useState } from "react";
import { GlassSwitch } from "@/components/ui/glass-switch";

export default function Demo() {
  const [enabled, setEnabled] = useState(true);
  const [tinted, setTinted] = useState(true);

  return (
    <div className="grid h-full place-items-center px-5">
      <div className="flex w-full max-w-sm flex-col items-center gap-7">
        <div className="flex flex-col items-center gap-3">
          <GlassSwitch
            checked={enabled}
            onCheckedChange={setEnabled}
            aria-label="Liquid glass toggle"
          />
          <p className="text-xs text-muted-foreground">
            {enabled ? "On" : "Off"} · Press, hold, or drag horizontally
          </p>
        </div>

        <div className="flex items-center gap-5">
          <GlassSwitch size="sm" defaultChecked aria-label="Small glass switch" />
          <GlassSwitch size="md" defaultChecked aria-label="Medium glass switch" />
          <GlassSwitch size="lg" defaultChecked aria-label="Large glass switch" />
        </div>

        <div className="flex items-center gap-3">
          <GlassSwitch
            checked={tinted}
            onCheckedChange={setTinted}
            onTintColor="#007AFF"
            aria-label="Custom blue tint glass switch"
          />
          <span className="text-xs text-muted-foreground">Custom tint</span>
        </div>
      </div>
    </div>
  );
}
