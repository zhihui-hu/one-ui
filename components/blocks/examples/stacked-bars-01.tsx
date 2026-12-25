"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Card } from "@/components/ui/card";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { StackedBarChart } from "@/components/ui/stacked-bar-chart";

type BarPoint = {
  period: { en: string; zh: string };
  direct: number;
  search: number;
  social: number;
  referral: number;
  bounced: number;
};

const WEEK_BARS: BarPoint[] = [
  { period: { en: "May 25 - May 31", zh: "5月25日 - 5月31日" }, direct: 2680, search: 2140, social: 1120, referral: 960, bounced: 92 },
  { period: { en: "Jun 1 - Jun 7", zh: "6月1日 - 6月7日" }, direct: 2180, search: 1890, social: 980, referral: 1140, bounced: 88 },
  { period: { en: "Jun 8 - Jun 14", zh: "6月8日 - 6月14日" }, direct: 2540, search: 2210, social: 1090, referral: 910, bounced: 74 },
  { period: { en: "Jun 15 - Jun 21", zh: "6月15日 - 6月21日" }, direct: 2290, search: 2050, social: 1180, referral: 1040, bounced: 96 },
  { period: { en: "Jun 22 - Jun 28", zh: "6月22日 - 6月28日" }, direct: 2810, search: 2340, social: 1210, referral: 1120, bounced: 78 },
  { period: { en: "Jun 29 - Jul 5", zh: "6月29日 - 7月5日" }, direct: 2450, search: 1960, social: 1050, referral: 890, bounced: 64 },
  { period: { en: "Jul 6 - Jul 12", zh: "7月6日 - 7月12日" }, direct: 2620, search: 2180, social: 1150, referral: 1080, bounced: 82 },
  { period: { en: "Jul 13 - Jul 19", zh: "7月13日 - 7月19日" }, direct: 2390, search: 2090, social: 1240, referral: 1010, bounced: 91 },
  { period: { en: "Jul 20 - Jul 26", zh: "7月20日 - 7月26日" }, direct: 2740, search: 2420, social: 1290, referral: 1190, bounced: 70 },
  { period: { en: "Jul 27 - Aug 2", zh: "7月27日 - 8月2日" }, direct: 2580, search: 2150, social: 1080, referral: 970, bounced: 85 },
  { period: { en: "Aug 3 - Aug 9", zh: "8月3日 - 8月9日" }, direct: 2910, search: 2490, social: 1320, referral: 1240, bounced: 79 },
  { period: { en: "Aug 10 - Aug 16", zh: "8月10日 - 8月16日" }, direct: 2660, search: 2230, social: 1160, referral: 1020, bounced: 94 },
  { period: { en: "Aug 17 - Aug 23", zh: "8月17日 - 8月23日" }, direct: 2410, search: 2010, social: 1040, referral: 930, bounced: 98 },
  { period: { en: "Aug 24 - Aug 30", zh: "8月24日 - 8月30日" }, direct: 2790, search: 2310, social: 1220, referral: 1150, bounced: 56 },
  { period: { en: "Aug 31 - Sep 6", zh: "8月31日 - 9月6日" }, direct: 2514, search: 2268, social: 1180, referral: 1226, bounced: 67 },
  { period: { en: "Sep 7 - Sep 13", zh: "9月7日 - 9月13日" }, direct: 3020, search: 2540, social: 1280, referral: 1310, bounced: 81 },
  { period: { en: "Sep 14 - Sep 20", zh: "9月14日 - 9月20日" }, direct: 2760, search: 2190, social: 1140, referral: 1090, bounced: 58 },
  { period: { en: "Sep 21 - Sep 27", zh: "9月21日 - 9月27日" }, direct: 2640, search: 2380, social: 1260, referral: 1290, bounced: 54 },
  { period: { en: "Sep 28 - Oct 4", zh: "9月28日 - 10月4日" }, direct: 2520, search: 2290, social: 1340, referral: 1210, bounced: 62 },
  { period: { en: "Oct 5 - Oct 11", zh: "10月5日 - 10月11日" }, direct: 2480, search: 2120, social: 1090, referral: 980, bounced: 90 },
];

const DAY_BARS: BarPoint[] = [
  { period: { en: "Oct 1", zh: "10月1日" }, direct: 520, search: 340, social: 190, referral: 140, bounced: 28 },
  { period: { en: "Oct 2", zh: "10月2日" }, direct: 610, search: 410, social: 260, referral: 185, bounced: 22 },
  { period: { en: "Oct 3", zh: "10月3日" }, direct: 580, search: 455, social: 220, referral: 165, bounced: 31 },
  { period: { en: "Oct 4", zh: "10月4日" }, direct: 310, search: 245, social: 150, referral: 95, bounced: 42 },
  { period: { en: "Oct 5", zh: "10月5日" }, direct: 285, search: 210, social: 175, referral: 110, bounced: 38 },
  { period: { en: "Oct 6", zh: "10月6日" }, direct: 640, search: 490, social: 310, referral: 210, bounced: 24 },
  { period: { en: "Oct 7", zh: "10月7日" }, direct: 790, search: 560, social: 420, referral: 295, bounced: 19 },
  { period: { en: "Oct 8", zh: "10月8日" }, direct: 860, search: 620, social: 540, referral: 360, bounced: 16 },
  { period: { en: "Oct 9", zh: "10月9日" }, direct: 710, search: 515, social: 380, referral: 245, bounced: 25 },
  { period: { en: "Oct 10", zh: "10月10日" }, direct: 595, search: 440, social: 265, referral: 190, bounced: 29 },
  { period: { en: "Oct 11", zh: "10月11日" }, direct: 340, search: 260, social: 195, referral: 120, bounced: 45 },
  { period: { en: "Oct 12", zh: "10月12日" }, direct: 295, search: 230, social: 160, referral: 105, bounced: 41 },
  { period: { en: "Oct 13", zh: "10月13日" }, direct: 560, search: 430, social: 240, referral: 175, bounced: 27 },
  { period: { en: "Oct 14", zh: "10月14日" }, direct: 635, search: 475, social: 295, referral: 215, bounced: 21 },
  { period: { en: "Oct 15", zh: "10月15日" }, direct: 690, search: 525, social: 340, referral: 260, bounced: 18 },
  { period: { en: "Oct 16", zh: "10月16日" }, direct: 615, search: 485, social: 280, referral: 205, bounced: 26 },
  { period: { en: "Oct 17", zh: "10月17日" }, direct: 540, search: 395, social: 235, referral: 160, bounced: 33 },
  { period: { en: "Oct 18", zh: "10月18日" }, direct: 325, search: 240, social: 180, referral: 115, bounced: 39 },
  { period: { en: "Oct 19", zh: "10月19日" }, direct: 365, search: 275, social: 210, referral: 130, bounced: 34 },
  { period: { en: "Oct 20", zh: "10月20日" }, direct: 675, search: 510, social: 325, referral: 240, bounced: 20 },
];

const RANGE_META = {
  week: {
    bars: WEEK_BARS,
    start: { en: "May 25", zh: "5月25日" },
    end: { en: "Oct 11", zh: "10月11日" },
  },
  day: {
    bars: DAY_BARS,
    start: { en: "Oct 1", zh: "10月1日" },
    end: { en: "Oct 20", zh: "10月20日" },
  },
} as const;

export default function StackedBarsBlock({ isZh = false }: { isZh?: boolean }) {
  const [range, setRange] = React.useState<"day" | "week">("week");
  const current = RANGE_META[range];
  const data = current.bars.map((bar) => ({
    label: isZh ? bar.period.zh : bar.period.en,
    values: [bar.direct, bar.search, bar.social, bar.referral],
    comparison: bar.bounced,
  }));
  const total = data.reduce((sum, bar) => bar.values.reduce((n, value) => n + value, sum), 0);

  return (
    <Card cornerRadius={28} className="mx-auto w-full max-w-[440px]" style={{ padding: "1.5rem", gap: 0 }}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[17px] font-semibold tracking-tight text-foreground">{isZh ? "访问流量" : "Traffic"}</h3>
        <GlassTabs<"day" | "week">
          size="sm"
          aria-label={isZh ? "统计周期" : "Time range"}
          value={range}
          onValueChange={setRange}
          options={[
            { value: "day", label: isZh ? "日" : "Day" },
            { value: "week", label: isZh ? "周" : "Week" },
          ]}
        />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <AnimatedCounter className="text-[34px] font-semibold tracking-tight" value={total} />
        <span className="text-[15px] text-muted-foreground">{isZh ? "次访问" : "visits"}</span>
      </div>
      <StackedBarChart
        aria-label={isZh ? "各渠道访问量" : "Visits by source"}
        className="mt-5"
        data={data}
        series={[
          { label: isZh ? "直接访问" : "Direct", color: "#3B7BFF" },
          { label: isZh ? "搜索流量" : "Search", color: "#C86BFA" },
          { label: isZh ? "社媒引流" : "Social", color: "#FF7A1A" },
          { label: isZh ? "外链引流" : "Referral", color: "#F5B70A" },
        ]}
        comparison={{ label: isZh ? "跳出" : "Bounced", color: "#E5484D" }}
      />
      <div className="mt-3 flex justify-between text-xs text-muted-foreground">
        <span>{isZh ? current.start.zh : current.start.en}</span>
        <span>{isZh ? current.end.zh : current.end.en}</span>
      </div>
    </Card>
  );
}
