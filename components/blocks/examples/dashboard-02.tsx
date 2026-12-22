"use client";

import { useId, useState } from "react";
import { ChartNoAxesCombined, Search } from "lucide-react";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { Input } from "@/components/ui/input";
import { playSound } from "@/lib/sounds";
import { useChartCursor } from "@/lib/use-chart-cursor";
import { cn } from "@/lib/utils";

const periods = {
  week: { sales: [1210, 2120, 1840, 2490, 2160, 3240, 3010], orders: 132, days: 1 },
  month: { sales: [8210, 10150, 12300, 9400, 10280, 12740], orders: 574, days: 5 },
  quarter: { sales: [26400, 28950, 25600, 31200, 33800, 32420], orders: 1720, days: 15 },
};

const payments = [
  { id: "8204", name: "June Park", amount: 128, paid: true },
  { id: "8203", name: "Eli Ford", amount: 89, paid: false },
  { id: "8202", name: "Lena Wu", amount: 240, paid: true },
  { id: "8201", name: "Leo Meyer", amount: 96, paid: true },
  { id: "8200", name: "Aya Chen", amount: 54, paid: false },
];

const usd = (value: number) => "$" + value.toLocaleString("en-US", { maximumFractionDigits: 0 });

export default function CommerceDashboard({ isZh = false }: { isZh?: boolean }) {
  const [period, setPeriod] = useState<keyof typeof periods>("week");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const gradient = useId();
  const { sales, orders, days } = periods[period];
  const total = sales.reduce((sum, sale) => sum + sale, 0);
  const metrics = [
    { name: isZh ? "销售额" : "Sales", value: total, prefix: "$" },
    { name: isZh ? "订单量" : "Orders", value: orders },
    { name: isZh ? "客单价" : "Avg. order", value: Math.round(total / orders), prefix: "$" },
  ];
  const peak = Math.max(...sales);
  const points = sales.map((value, i) => {
    const x = ((i + 0.5) / sales.length) * 100;
    const y = 94 - (value / peak) * 82;
    const date = new Date(Date.UTC(2026, 8, 30 - (sales.length - 1 - i) * days));
    return { x, y, value, date: (date.getUTCMonth() + 1) + "/" + date.getUTCDate() };
  });
  const line = points.map(({ x, y }) => x + "," + y).join(" ");
  const { cursor, index: active, reset } = useChartCursor(
    points.map(({ date, value }) => date + " · " + usd(value)), isZh ? "销售额趋势" : "Sales trend",
  );
  const selected = points[active];
  const visible = payments.filter((payment) =>
    (filter === "all" || payment.paid === (filter === "paid")) &&
    (payment.name + " #" + payment.id).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const paid = isZh ? "已支付" : "Paid";
  const pending = isZh ? "待支付" : "Pending";

  return (
    <div className="@container overflow-hidden rounded-3xl border border-black/[0.08] bg-white text-sm text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-10px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:bg-[#161618] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_14px_34px_-10px_rgba(0,0,0,0.6)]">
      <header className="flex flex-wrap items-center justify-between gap-2.5 border-b border-black/[0.06] bg-neutral-50/75 px-4 py-3 dark:border-white/[0.08] dark:bg-white/[0.025] @lg:px-5">
        <h3 className="flex items-center gap-2 text-[14px] font-semibold tracking-tight">
          <ChartNoAxesCombined className="size-4 text-primary" aria-hidden />
          {isZh ? "商店概览" : "Store overview"}
        </h3>
        <GlassTabs<keyof typeof periods>
          size="sm"
          aria-label={isZh ? "统计周期" : "Date range"}
          options={[
            { value: "week", label: isZh ? "7 天" : "7D" },
            { value: "month", label: isZh ? "30 天" : "30D" },
            { value: "quarter", label: isZh ? "90 天" : "90D" },
          ]}
          value={period}
          onValueChange={(next) => { reset(); setPeriod(next); }}
        />
      </header>
      <div className="p-4 @lg:p-5">
        <dl className="grid grid-cols-3 gap-2 tabular-nums">
          {metrics.map(({ name, value, prefix }) => (
            <div key={name} className="rounded-2xl border border-black/[0.05] bg-neutral-50/80 px-3 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.03]">
              <dt className="text-[11px] font-medium text-muted-foreground">{name}</dt>
              <dd className="mt-0.5 font-semibold tracking-tight @sm:text-lg @xl:text-xl"><AnimatedCounter value={value} prefix={prefix} duration={0.35} /></dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground">
          <span>{isZh ? "销售额 · 每 " + days + " 天" : "Sales per " + days + (days === 1 ? " day" : " days")}</span>
          <output className="tabular-nums">{selected.date} · <b className="text-primary">{usd(selected.value)}</b></output>
        </div>
        <div className="relative mt-2 h-32">
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full text-primary">
            <defs>
              <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".24" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[10, 40, 70, 100].map((y) => (
              <path key={y} d={"M0 " + y + "H100"} className="stroke-border" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
            ))}
            <polygon fill={"url(#" + gradient + ")"} points={points[0].x + ",100 " + line + " " + points[points.length - 1].x + ",100"} />
            <polyline fill="none" points={line} stroke="currentColor" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <div {...cursor} className="absolute inset-x-0 top-0 -bottom-6 flex cursor-crosshair touch-pan-y rounded-lg outline-none select-none focus-visible:ring-2 focus-visible:ring-ring">
            {points.map(({ date, y }, index) => (
              <span key={date} aria-hidden className={cn("pointer-events-none relative flex-1 text-center text-[11px] tabular-nums text-muted-foreground", index === active && "text-primary")}>
                {index === active && (
                  <span className="absolute inset-x-0 top-0 bottom-6">
                    <span className="absolute inset-y-0 left-1/2 border-l border-dashed border-primary/40" />
                    <span style={{ top: y + "%" }} className="absolute left-1/2 size-2.5 -translate-1/2 rounded-full border-2 border-background bg-primary shadow-sm" />
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0">{date}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <section className="mt-4 border-t border-black/[0.06] p-4 dark:border-white/[0.08] @lg:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="mr-auto text-[13px] font-semibold">{isZh ? "最近订单" : "Recent orders"}</h4>
          <label className="relative min-w-28 flex-1 @lg:max-w-44">
            <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" aria-hidden />
            <Input type="search" aria-label={isZh ? "搜索订单" : "Search orders"} className="h-8 pl-8"
              placeholder={isZh ? "客户或编号" : "Customer or ID"} value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <select aria-label={isZh ? "付款状态" : "Payment status"} value={filter} onChange={(e) => { playSound("softTap", { volume: 0.5 }); setFilter(e.target.value); }}
            className="h-8 cursor-pointer rounded-lg border border-black/[0.08] bg-neutral-50/90 px-2 text-xs focus-visible:outline-ring dark:border-white/[0.1] dark:bg-white/[0.04]">
            <option value="all">{isZh ? "全部状态" : "Any status"}</option>
            <option value="paid">{paid}</option>
            <option value="pending">{pending}</option>
          </select>
        </div>
        <table className="mt-3 w-full text-left text-xs">
          <thead className="text-muted-foreground">
            <tr>
              {(isZh ? ["客户", "状态", "金额"] : ["Customer", "Status", "Amount"]).map((label) =>
                <th key={label} scope="col" className="pb-2 font-normal last:text-right">{label}</th>,
              )}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {visible.map((row) => (
              <tr key={row.id} className="border-t border-black/[0.06] dark:border-white/[0.06]">
                <td className="py-2 font-medium">{row.name} <span className="block text-[11px] font-normal text-muted-foreground @sm:ml-2 @sm:inline">#{row.id}</span></td>
                <td>
                  <span className={cn("inline-flex items-center gap-1.5", row.paid ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400")}>
                    <span className="size-1.5 rounded-full bg-current" />{row.paid ? paid : pending}
                  </span>
                </td>
                <td className="text-right font-medium">{usd(row.amount)}</td>
              </tr>
            ))}
            {!visible.length && (
              <tr><td colSpan={3} className="py-6 text-center text-muted-foreground">{isZh ? "没有符合条件的订单" : "No matching orders"}</td></tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
