"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Minus, Plus, ShieldCheck, Sparkles, Users, X } from "lucide-react";
import { AnimatedCounter } from "@/components/ui/animated-counter";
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
import { GlassSlider } from "@/components/ui/glass-slider";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type PlanId = "starter" | "pro" | "enterprise";

type PlanFeature = {
  text: string;
  tag?: string;
};

function PricingBlockContent({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("yearly");
  const [seats, setSeats] = React.useState(5);
  const [selectedPlan, setSelectedPlan] = React.useState<PlanId | null>(null);

  const billingOptions: GlassTabOption<"monthly" | "yearly">[] = [
    { value: "monthly", label: isZh ? "按月付费" : "Monthly" },
    { value: "yearly", label: isZh ? "按年付费 · 省 20%" : "Yearly · Save 20%" },
  ];

  const starterPerSeat = billing === "monthly" ? 19 : 15;
  const proPerSeat = billing === "monthly" ? 49 : 39;

  const plans: {
    id: PlanId;
    name: string;
    badge: string | null;
    description: string;
    unitPrice: number | null;
    totalPrice: number | null;
    features: PlanFeature[];
    highlighted: boolean;
    cta: string;
  }[] = [
    {
      id: "starter",
      name: isZh ? "入门版 Starter" : "Starter",
      badge: null,
      description: isZh
        ? "适合个人开发者与早期产品原型验证。"
        : "For solo builders and early product prototypes.",
      unitPrice: starterPerSeat,
      totalPrice: starterPerSeat * seats,
      features: isZh
        ? [
            { text: "最多 5 个活跃项目" },
            { text: "核心组件与公开代码块" },
            { text: "标准深色模式与响应式布局" },
            { text: "社区工单与文档支持" },
          ]
        : [
            { text: "Up to 5 active projects" },
            { text: "Core components & public blocks" },
            { text: "Dark mode & responsive tokens" },
            { text: "Community forum support" },
          ],
      highlighted: false,
      cta: isZh ? "选择 Starter" : "Choose Starter",
    },
    {
      id: "pro",
      name: isZh ? "专业版 Pro" : "Pro",
      badge: isZh ? "最受欢迎" : "Popular",
      description: isZh
        ? "适合高速迭代的产品团队与正式商业上线。"
        : "For shipping teams building production software.",
      unitPrice: proPerSeat,
      totalPrice: proPerSeat * seats,
      features: isZh
        ? [
            { text: "无限项目与自定义域名", tag: "Unlimited" },
            { text: "全部 71+ 交互代码块与私有源", tag: "New" },
            { text: "团队设计规范同步与版本回滚" },
            { text: "优先响应工单与 99.9% SLA" },
          ]
        : [
            { text: "Unlimited projects & domains", tag: "Unlimited" },
            { text: "All 71+ blocks & private registry", tag: "New" },
            { text: "Shared design tokens & rollbacks" },
            { text: "Priority support & 99.9% SLA" },
          ],
      highlighted: true,
      cta: isZh ? "升级至 Pro" : "Upgrade to Pro",
    },
    {
      id: "enterprise",
      name: isZh ? "企业版 Enterprise" : "Enterprise",
      badge: isZh ? "定制" : "Custom",
      description: isZh
        ? "适合多业务线组织，提供安全合规与专属交付。"
        : "For multi-team orgs needing SSO, audit logs, and SLAs.",
      unitPrice: null,
      totalPrice: null,
      features: isZh
        ? [
            { text: "SAML SSO 与 SCIM 成员自动同步", tag: "SSO" },
            { text: "专属私有仓库托管与离线包" },
            { text: "安全审计日志与合规报告", tag: "SOC2" },
            { text: "专属解决方案架构师支持", tag: "99.99%" },
          ]
        : [
            { text: "SAML SSO & SCIM provisioning", tag: "SSO" },
            { text: "Dedicated private registry mirror" },
            { text: "Audit logs & compliance exports", tag: "SOC2" },
            { text: "Dedicated architect & SLA", tag: "99.99%" },
          ],
      highlighted: false,
      cta: isZh ? "联系销售团队" : "Contact sales",
    },
  ];

  const activePlan = plans.find((plan) => plan.id === selectedPlan) ?? null;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex w-full max-w-4xl flex-col items-center justify-between gap-4 rounded-3xl border border-black/[0.07] bg-foreground/[0.025] p-4 dark:border-white/[0.09] dark:bg-white/[0.03] @md:flex-row">
        <GlassTabs
          aria-label={isZh ? "计费周期" : "Billing cycle"}
          options={billingOptions}
          value={billing}
          onValueChange={(next) => {
            playSound("softTap", { volume: 0.4 });
            setBilling(next);
          }}
          size="sm"
        />

        <div className="flex w-full flex-1 flex-col gap-1.5 @md:max-w-xs">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <Users aria-hidden className="size-3.5 text-muted-foreground" />
              {isZh ? "团队席位" : "Team seats"}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={isZh ? "减少一个席位" : "Remove one seat"}
                disabled={seats <= 1}
                onClick={() => {
                  playSound("softTap", { volume: 0.35 });
                  setSeats((prev) => Math.max(1, prev - 1));
                }}
                className="grid size-6 cursor-pointer place-items-center rounded-full border border-foreground/12 bg-background text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="size-3" />
              </button>
              <span className="min-w-14 text-center font-mono text-xs font-semibold tabular-nums">
                <AnimatedCounter value={seats} />{" "}
                <span className="font-sans font-normal text-muted-foreground">
                  {isZh ? "人" : seats === 1 ? "seat" : "seats"}
                </span>
              </span>
              <button
                type="button"
                aria-label={isZh ? "增加一个席位" : "Add one seat"}
                disabled={seats >= 25}
                onClick={() => {
                  playSound("softTap", { volume: 0.35 });
                  setSeats((prev) => Math.min(25, prev + 1));
                }}
                className="grid size-6 cursor-pointer place-items-center rounded-full border border-foreground/12 bg-background text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="size-3" />
              </button>
            </div>
          </div>
          <GlassSlider
            aria-label={isZh ? "团队席位数量" : "Number of team seats"}
            variant="thumbless"
            min={1}
            max={25}
            step={1}
            value={seats}
            onValueChange={setSeats}
            className="max-w-none"
          />
        </div>
      </div>

      <div className="grid w-full max-w-4xl grid-cols-1 gap-4 @2xl:grid-cols-3">
        {plans.map((plan) => {
          const isPicked = selectedPlan === plan.id;
          return (
            <Card
              key={plan.id}
              className={cn(
                "relative flex flex-col transition-shadow duration-200",
                plan.highlighted &&
                  "rounded-[26px] ring-2 ring-primary/80 ring-offset-2 ring-offset-background shadow-[0_14px_34px_-14px_color-mix(in_srgb,var(--primary)_32%,transparent)]",
              )}
            >
              {plan.highlighted && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"
                />
              )}

              <CardHeader>
                <CardTitle className="text-base">{plan.name}</CardTitle>
                {plan.badge && (
                  <CardAction>
                    <Badge variant={plan.highlighted ? "default" : "secondary"}>
                      {plan.highlighted && <Sparkles aria-hidden className="mr-1 size-3" />}
                      {plan.badge}
                    </Badge>
                  </CardAction>
                )}
                <CardDescription className="text-xs leading-relaxed">
                  {plan.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-5">
                <div className="space-y-1">
                  {plan.totalPrice !== null && plan.unitPrice !== null ? (
                    <>
                      <div className="flex items-baseline gap-1">
                        <span className="font-mono text-3xl font-bold tracking-tight">
                          <AnimatedCounter value={plan.totalPrice} prefix="$" />
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {isZh ? "/ 月" : "/ mo"}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground tabular-nums">
                        {isZh
                          ? `$${plan.unitPrice} / 席位 · 共 ${seats} 席位${billing === "yearly" ? " (按年计费)" : ""}`
                          : `$${plan.unitPrice}/seat for ${seats} ${seats === 1 ? "seat" : "seats"}${billing === "yearly" ? ", billed yearly" : ""}`}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="font-runde text-3xl font-bold tracking-tight">
                        {isZh ? "定制报价" : "Custom"}
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {isZh
                          ? "支持大团队阶梯折扣与年度合同"
                          : "Volume pricing & annual contracts"}
                      </p>
                    </>
                  )}
                </div>

                <ul className="flex flex-col gap-2.5 text-xs">
                  {plan.features.map((feature) => (
                    <li key={feature.text} className="flex items-start gap-2">
                      <span
                        className={cn(
                          "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full",
                          plan.highlighted
                            ? "bg-primary/15 text-primary"
                            : "bg-foreground/[0.07] text-foreground/75",
                        )}
                      >
                        <Check className="size-2.5" />
                      </span>
                      <span className="flex-1 leading-snug text-foreground/90">
                        {feature.text}
                      </span>
                      {feature.tag && (
                        <span className="shrink-0 rounded-full border border-foreground/10 bg-foreground/[0.04] px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
                          {feature.tag}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  type="button"
                  variant={
                    isPicked
                      ? "secondary"
                      : plan.highlighted
                        ? "default"
                        : "outline"
                  }
                  className="w-full rounded-full text-xs font-semibold"
                  onClick={() => {
                    playSound(plan.highlighted ? "success" : "pop", { volume: 0.45 });
                    setSelectedPlan(plan.id);
                  }}
                >
                  {isPicked ? (
                    <>
                      <Check className="size-3.5" />
                      {isZh ? "已选择此方案" : "Selected"}
                    </>
                  ) : (
                    plan.cta
                  )}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <AnimatePresence initial={false}>
        {activePlan && (
          <motion.div
            key={activePlan.id}
            role="status"
            initial={reduced ? false : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: 6, scale: 0.98 }}
            transition={reduced ? { duration: 0 } : { duration: 0.22 }}
            className="flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-primary/[0.06] px-4 py-3 text-xs"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <ShieldCheck className="size-3.5" />
              </span>
              <div>
                <p className="font-semibold text-foreground">
                  {isZh
                    ? `已选定 ${activePlan.name}`
                    : `${activePlan.name} plan ready`}
                </p>
                <p className="text-muted-foreground">
                  {activePlan.totalPrice !== null
                    ? isZh
                      ? `${seats} 个席位 · ${billing === "yearly" ? "年付" : "月付"} · 合计 $${activePlan.totalPrice}/月 (含 14 天免费试用)`
                      : `${seats} ${seats === 1 ? "seat" : "seats"} · ${billing} billing · $${activePlan.totalPrice}/mo with 14-day free trial`
                    : isZh
                      ? `已记录 ${seats}+ 席位的企业版咨询，客户经理将在 2 小时内联系你。`
                      : `Enterprise inquiry noted for ${seats}+ seats. Our team will respond within 2 hours.`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPlan(null)}
              aria-label={isZh ? "关闭提示" : "Dismiss"}
              className="grid size-7 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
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
