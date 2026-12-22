"use client";

import * as React from "react";
import { Check } from "lucide-react";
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
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { cn } from "@/lib/utils";

function PricingBlockContent({ isZh = false }: { isZh?: boolean }) {
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("yearly");
  const [selectedPlan, setSelectedPlan] = React.useState<"starter" | "pro" | null>(
    null,
  );

  const billingOptions: GlassTabOption<"monthly" | "yearly">[] = [
    { value: "monthly", label: isZh ? "按月付费" : "Monthly" },
    { value: "yearly", label: isZh ? "按年付费 · 省 20%" : "Yearly · Save 20%" },
  ];

  const plans = [
    {
      id: "starter" as const,
      name: "Starter",
      badge: null,
      description: isZh
        ? "适合个人项目与早期原型开发。"
        : "For personal projects and early prototypes.",
      price: billing === "monthly" ? 19 : 15,
      features: isZh
        ? ["最多 3 个项目", "基础组件与代码块", "社区技术支持"]
        : ["Up to 3 projects", "Core components & blocks", "Community support"],
      highlighted: false,
    },
    {
      id: "pro" as const,
      name: "Pro",
      badge: isZh ? "推荐" : "Popular",
      description: isZh
        ? "适合高速迭代的产品团队与正式上线。"
        : "For shipping teams building production apps.",
      price: billing === "monthly" ? 49 : 39,
      features: isZh
        ? ["无限项目与自定义域名", "完整组件库与私有代码块", "优先工单与 SLA 保障"]
        : [
            "Unlimited projects & domains",
            "Full registry & private blocks",
            "Priority support & SLA",
          ],
      highlighted: true,
    },
  ];

  return (
    <div className="flex flex-col items-center gap-6">
      <GlassTabs
        aria-label={isZh ? "计费周期" : "Billing cycle"}
        options={billingOptions}
        value={billing}
        onValueChange={setBilling}
        size="sm"
      />

      <div className="grid w-full max-w-3xl grid-cols-1 gap-4 @md:grid-cols-2">
        {plans.map((plan) => {
          const isPicked = selectedPlan === plan.id;
          return (
            <Card
              key={plan.id}
              className={cn(
                plan.highlighted &&
                  "ring-2 ring-primary/80 ring-offset-2 ring-offset-background rounded-[26px]",
              )}
            >
              <CardHeader>
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                {plan.badge && (
                  <CardAction>
                    <Badge>{plan.badge}</Badge>
                  </CardAction>
                )}
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-5">
                <div className="flex items-baseline gap-1">
                  <span className="font-mono text-3xl font-bold tracking-tight">
                    ${plan.price}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {isZh ? "/ 月" : "/ month"}
                  </span>
                </div>

                <ul className="flex flex-col gap-2.5 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
                        <Check className="size-3" />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  type="button"
                  variant={plan.highlighted ? "default" : "outline"}
                  className="w-full"
                  onClick={() => setSelectedPlan(plan.id)}
                >
                  {isPicked
                    ? isZh
                      ? "已选择此方案"
                      : "Plan selected"
                    : isZh
                      ? `选择 ${plan.name}`
                      : `Choose ${plan.name}`}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default function PricingBlock({ isZh = false }: { isZh?: boolean }) {
  return (
    <div className="@container w-full">
      <PricingBlockContent isZh={isZh} />
    </div>
  );
}
