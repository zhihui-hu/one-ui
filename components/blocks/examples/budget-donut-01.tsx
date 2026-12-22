"use client";

import * as React from "react";
import { DonutChart } from "@/components/ui/donut-chart";
import { Card } from "@/components/ui/card";
import { GlassTabs } from "@/components/ui/glass-tab-bar";

const CATEGORIES = [
  {
    id: "housing",
    label: { en: "Housing", zh: "住房" },
    amount: 144,
    color: "#3374FF",
    sideColor: "#2455C8",
  },
  {
    id: "food",
    label: { en: "Food", zh: "餐饮" },
    amount: 61,
    color: "#C463F2",
    sideColor: "#9841C2",
  },
  {
    id: "transport",
    label: { en: "Transport", zh: "出行" },
    amount: 29,
    color: "#F9A81E",
    sideColor: "#C97D0C",
  },
  {
    id: "fun",
    label: { en: "Fun", zh: "娱乐" },
    amount: 32,
    color: "#29C759",
    sideColor: "#1D9943",
  },
  {
    id: "savings",
    label: { en: "Savings", zh: "储蓄" },
    amount: 93,
    color: "#2CB8F5",
    sideColor: "#1D89BA",
  },
];

export default function BudgetDonutBlock({ isZh = false }: { isZh?: boolean }) {
  const [mode, setMode] = React.useState<"3d" | "flat">("3d");

  return (
    <Card cornerRadius={28} className="mx-auto w-full max-w-[420px]" style={{ padding: "1.5rem" }}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[17px] font-semibold tracking-tight">{isZh ? "预算" : "Budget"}</h3>
        <GlassTabs<"3d" | "flat">
          size="sm"
          aria-label={isZh ? "视图模式" : "Chart style"}
          value={mode}
          onValueChange={setMode}
          options={[
            { value: "3d", label: "3D" },
            { value: "flat", label: isZh ? "平面" : "Flat" },
          ]}
        />
      </div>
      <DonutChart
        mode={mode}
        aria-label={isZh ? "预算环形图" : "Budget breakdown"}
        resetLabel={isZh ? "显示全部预算" : "Show total budget"}
        valuePrefix="$"
        data={CATEGORIES.map(({ label, amount, ...item }) => ({
          ...item, label: isZh ? label.zh : label.en, value: amount,
        }))}
      />
    </Card>
  );
}
