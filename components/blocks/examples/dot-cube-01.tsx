"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { DotField } from "@/components/ui/dot-field";
import { GlassTabs } from "@/components/ui/glass-tab-bar";

export default function DotCubeBlock({ isZh = false }: { isZh?: boolean }) {
  const [shape, setShape] = useState<"cube" | "sphere">("cube");

  return (
    <Card cornerRadius={28} className="mx-auto w-full max-w-[420px]" style={{ padding: "1.25rem", gap: "0" }}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
            {isZh ? "点阵光标涟漪" : "Dot matrix wake"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {isZh ? "划过点阵推动粒子形变" : "Move pointer across the 3D dot field"}
          </p>
        </div>

        <GlassTabs<"cube" | "sphere">
          size="sm"
          aria-label={isZh ? "点阵形状" : "Dot matrix shape"}
          value={shape}
          onValueChange={setShape}
          options={[
            { value: "cube", label: isZh ? "立方" : "Cube" },
            { value: "sphere", label: isZh ? "球体" : "Sphere" },
          ]}
        />
      </div>

      <DotField
        className="mt-2"
        role="img"
        shape={shape}
        aria-label={isZh ? "3D 点阵交互画布" : "Interactive 3D dot matrix"}
      />
    </Card>
  );
}
