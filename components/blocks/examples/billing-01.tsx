"use client";

import * as React from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function BillingBlock({ isZh = false }: { isZh?: boolean }) {
  const [upgraded, setUpgraded] = React.useState(false);

  const meters = [
    {
      label: isZh ? "API 请求数" : "API Requests",
      used: "74,200",
      limit: "100,000",
      percent: 74,
    },
    {
      label: isZh ? "文件存储" : "Storage",
      used: "18.4 GB",
      limit: "25 GB",
      percent: 73,
    },
    {
      label: isZh ? "团队席位" : "Seats",
      used: "8",
      limit: "10",
      percent: 80,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {isZh ? "账单与用量" : "Billing & Usage"}
          </CardTitle>
          <CardAction>
            <Badge variant={upgraded ? "default" : "secondary"}>
              {upgraded ? "Enterprise" : "Pro Plan"}
            </Badge>
          </CardAction>
          <CardDescription>
            {isZh
              ? "当前计费周期将于 12 天后重置。"
              : "Current billing cycle resets in 12 days."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {meters.map((meter) => (
            <div key={meter.label} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{meter.label}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {meter.used} / {meter.limit}
                </span>
              </div>
              <Progress value={meter.percent} />
            </div>
          ))}
        </CardContent>

        <CardFooter className="justify-between gap-3">
          <div className="text-xs text-muted-foreground">
            {upgraded
              ? isZh
                ? "已切换至更高配额，即时生效。"
                : "Upgraded to expanded limits."
              : isZh
                ? "需要更高并发配额？"
                : "Need higher throughput limits?"}
          </div>
          <Button
            type="button"
            variant={upgraded ? "secondary" : "default"}
            onClick={() => setUpgraded((prev) => !prev)}
          >
            {upgraded ? (
              <>
                <Check className="size-4" />
                {isZh ? "已升级" : "Upgraded"}
              </>
            ) : (
              <>
                {isZh ? "升级方案" : "Upgrade"}
                <ArrowUpRight className="size-4" />
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
