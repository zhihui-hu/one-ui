"use client";

import * as React from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Code2,
  Eye,
  Mail,
  Monitor,
  RotateCcw,
  Send,
  Smartphone,
  Sparkles,
  UserPlus,
} from "lucide-react";
import CopyButton from "@/components/CopyButton";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { CodeBlock } from "@/components/ui/code-block";
import { GlassSlider } from "@/components/ui/glass-slider";
import { GlassSwitch } from "@/components/ui/glass-switch";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";
import { Progress } from "@/components/ui/progress";
import { Spinner, SweepShineText } from "@/components/ui/spinner";
import { Stepper } from "@/components/ui/stepper";
import { BLOCK_CATEGORIES } from "@/lib/catalog-modules";
import { cn } from "@/lib/utils";

type BlockCategory = "all" | "auth" | "dashboard" | "pricing" | "settings" | "ai";
type ViewMode = "preview" | "code";
type ViewportMode = "desktop" | "mobile";

type BlockDefinition = {
  id: string;
  category: Exclude<BlockCategory, "all">;
  title: { en: string; zh: string };
  description: { en: string; zh: string };
  filename: string;
  code: string;
  render: (isZh: boolean) => React.ReactNode;
};

/* ----------------------------- block 1: login ------------------------------ */

function LoginBlock({ isZh }: { isZh: boolean }) {
  const [email, setEmail] = React.useState("alex@oneui.dev");
  const [password, setPassword] = React.useState("••••••••••••");
  const [remember, setRemember] = React.useState(true);
  const [status, setStatus] = React.useState<"idle" | "signed-in" | "oauth">("idle");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setStatus("signed-in");
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {isZh ? "登录工作区" : "Sign in to your account"}
          </CardTitle>
          <CardDescription>
            {isZh
              ? "输入邮箱和密码继续使用 One UI。"
              : "Enter your email and password to continue."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="block-login-email"
                className="text-xs font-medium text-muted-foreground"
              >
                {isZh ? "邮箱" : "Email"}
              </label>
              <Input
                id="block-login-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setStatus("idle");
                }}
                placeholder="name@example.com"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="block-login-password"
                  className="text-xs font-medium text-muted-foreground"
                >
                  {isZh ? "密码" : "Password"}
                </label>
                <span className="text-xs text-muted-foreground">
                  {isZh ? "忘记密码？" : "Forgot password?"}
                </span>
              </div>
              <Input
                id="block-login-password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setStatus("idle");
                }}
                required
              />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-muted/60 px-3 py-2.5">
              <div className="flex flex-col">
                <span className="text-sm font-medium">
                  {isZh ? "保持登录状态" : "Remember me"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {isZh ? "30 天内免重复验证" : "Stay signed in for 30 days"}
                </span>
              </div>
              <GlassSwitch
                size="sm"
                checked={remember}
                onCheckedChange={setRemember}
                aria-label={isZh ? "保持登录状态" : "Remember me"}
              />
            </div>

            <Button type="submit" className="w-full">
              {status === "signed-in" ? (
                <>
                  <Check className="size-4" />
                  {isZh ? "已登录" : "Signed in"}
                </>
              ) : isZh ? (
                "登录"
              ) : (
                "Sign in"
              )}
            </Button>

            {status !== "idle" && (
              <p className="text-center text-xs text-muted-foreground">
                {status === "signed-in"
                  ? isZh
                    ? `欢迎回来，${email || "用户"}。`
                    : `Welcome back, ${email || "member"}.`
                  : isZh
                    ? "已通过 GitHub OAuth 连接演示账号。"
                    : "Connected demo session via GitHub OAuth."}
              </p>
            )}

            <div className="relative flex items-center py-1">
              <div className="h-px flex-1 bg-foreground/10" />
              <span className="px-3 text-xs text-muted-foreground">
                {isZh ? "或使用第三方登录" : "Or continue with"}
              </span>
              <div className="h-px flex-1 bg-foreground/10" />
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setStatus("oauth")}
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="size-4"
              >
                <path d="M12 2C6.48 2 2 6.58 2 12.24c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.56 2.35 1.11 2.92.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.25 10.25 0 0 0 22 12.24C22 6.58 17.52 2 12 2Z" />
              </svg>
              {isZh ? "使用 GitHub 登录" : "Continue with GitHub"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

/* --------------------------- block 2: dashboard ---------------------------- */

const REVENUE_SERIES = [
  { monthEn: "Jan", monthZh: "1月", value: 32400, height: 48 },
  { monthEn: "Feb", monthZh: "2月", value: 38900, height: 59 },
  { monthEn: "Mar", monthZh: "3月", value: 44100, height: 68 },
  { monthEn: "Apr", monthZh: "4月", value: 41600, height: 63 },
  { monthEn: "May", monthZh: "5月", value: 52800, height: 84 },
  { monthEn: "Jun", monthZh: "6月", value: 61200, height: 100 },
] as const;

function DashboardBlock({ isZh }: { isZh: boolean }) {
  const [activeIndex, setActiveIndex] = React.useState(5);
  const selected = REVENUE_SERIES[activeIndex];

  const metrics = [
    {
      label: isZh ? "总收入" : "Total Revenue",
      value: "$61,200",
      delta: "+18.4%",
    },
    {
      label: isZh ? "活跃用户" : "Active Users",
      value: "14,820",
      delta: "+9.2%",
    },
    {
      label: isZh ? "转化率" : "Conversion Rate",
      value: "4.68%",
      delta: "+1.1%",
    },
  ];

  const activity = [
    {
      name: "Maya Lin",
      action: isZh ? "升级至 Pro 年付方案" : "Upgraded to Pro annual",
      amount: "+$290",
      time: isZh ? "4 分钟前" : "4m ago",
    },
    {
      name: "Noah Brooks",
      action: isZh ? "新增 5 个团队席位" : "Added 5 team seats",
      amount: "+$95",
      time: isZh ? "22 分钟前" : "22m ago",
    },
    {
      name: "Sora Tanaka",
      action: isZh ? "续订 Starter 方案" : "Renewed Starter plan",
      amount: "+$19",
      time: isZh ? "1 小时前" : "1h ago",
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 @md:grid-cols-3">
        {metrics.map((metric) => (
          <Card key={metric.label} cornerRadius={20}>
            <CardHeader className="gap-1.5">
              <CardDescription>{metric.label}</CardDescription>
              <CardAction>
                <Badge variant="secondary" className="font-mono text-[11px]">
                  {metric.delta}
                </Badge>
              </CardAction>
              <CardTitle className="font-mono text-2xl tracking-tight">
                {metric.value}
              </CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 @lg:grid-cols-[1.25fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {isZh ? "月度收入趋势" : "Monthly Revenue"}
            </CardTitle>
            <CardDescription>
              {isZh
                ? "点击或悬停柱条查看单月明细。"
                : "Hover or click a bar to inspect monthly revenue."}
            </CardDescription>
            <CardAction>
              <div className="text-right">
                <div className="font-mono text-sm font-semibold">
                  ${selected.value.toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">
                  {isZh ? selected.monthZh : selected.monthEn}
                </div>
              </div>
            </CardAction>
          </CardHeader>

          <CardContent>
            <div className="flex h-40 items-end gap-2.5 pt-4">
              {REVENUE_SERIES.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={item.monthEn}
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => setActiveIndex(index)}
                    aria-pressed={isActive}
                    className="group flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-2 outline-none"
                  >
                    <div className="flex h-full w-full items-end">
                      <span
                        style={{ height: `${item.height}%` }}
                        className={cn(
                          "w-full rounded-xl motion-safe:transition-all motion-safe:duration-200",
                          isActive
                            ? "bg-primary shadow-[0_6px_16px_rgba(0,0,0,0.12)]"
                            : "bg-foreground/10 group-hover:bg-foreground/20",
                        )}
                      />
                    </div>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        isActive ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {isZh ? item.monthZh : item.monthEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {isZh ? "近期动态" : "Recent Activity"}
            </CardTitle>
            <CardDescription>
              {isZh ? "最新的订阅与席位变更。" : "Latest subscription and seat updates."}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            {activity.map((row) => (
              <div
                key={row.name}
                className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{row.name}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {row.action}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-mono text-xs font-semibold">
                    {row.amount}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {row.time}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------- block 3: pricing ----------------------------- */

function PricingBlock({ isZh }: { isZh: boolean }) {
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

/* --------------------------- block 4: settings ----------------------------- */

function SettingsBlock({ isZh }: { isZh: boolean }) {
  const [pushAlerts, setPushAlerts] = React.useState(true);
  const [weeklyDigest, setWeeklyDigest] = React.useState(true);
  const [securityEmails, setSecurityEmails] = React.useState(true);
  const [seats, setSeats] = React.useState(6);
  const [saved, setSaved] = React.useState(false);

  const markDirty = () => setSaved(false);

  const rows = [
    {
      id: "push",
      title: isZh ? "推送通知" : "Push alerts",
      desc: isZh
        ? "部署完成或评论提及时立即提醒。"
        : "Instant alerts for deploys and mentions.",
      checked: pushAlerts,
      onChange: (next: boolean) => {
        setPushAlerts(next);
        markDirty();
      },
    },
    {
      id: "digest",
      title: isZh ? "每周摘要" : "Weekly digest",
      desc: isZh
        ? "每周一发送工作区活跃度汇总。"
        : "Summary of workspace activity every Monday.",
      checked: weeklyDigest,
      onChange: (next: boolean) => {
        setWeeklyDigest(next);
        markDirty();
      },
    },
    {
      id: "security",
      title: isZh ? "安全邮件" : "Security emails",
      desc: isZh
        ? "新设备登录与密钥变更时发送通知。"
        : "Notify on new sign-ins and token updates.",
      checked: securityEmails,
      onChange: (next: boolean) => {
        setSecurityEmails(next);
        markDirty();
      },
    },
  ];

  return (
    <div className="mx-auto w-full max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {isZh ? "账号与通知" : "Account & Notifications"}
          </CardTitle>
          <CardDescription>
            {isZh
              ? "配置通知偏好与团队席位上限。"
              : "Manage notification preferences and team seat capacity."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-3">
          {rows.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-4 rounded-xl bg-muted/50 px-3.5 py-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium">{row.title}</div>
                <div className="text-xs text-muted-foreground">{row.desc}</div>
              </div>
              <GlassSwitch
                size="sm"
                checked={row.checked}
                onCheckedChange={row.onChange}
                aria-label={row.title}
              />
            </div>
          ))}

          <div className="flex items-center justify-between gap-4 rounded-xl border border-foreground/8 px-3.5 py-3">
            <div>
              <div className="text-sm font-medium">
                {isZh ? "团队席位" : "Team seats"}
              </div>
              <div className="text-xs text-muted-foreground">
                {isZh
                  ? `当前配额：${seats} 个成员席位`
                  : `Current allocation: ${seats} member seats`}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-6 text-right font-mono text-sm font-semibold">
                {seats}
              </span>
              <Stepper
                size="sm"
                value={seats}
                min={1}
                max={25}
                onValueChange={(next) => {
                  setSeats(next);
                  markDirty();
                }}
                aria-label={isZh ? "团队席位" : "Team seats"}
              />
            </div>
          </div>
        </CardContent>

        <CardFooter className="justify-between gap-3">
          <span className="text-xs text-muted-foreground">
            {saved
              ? isZh
                ? "设置已保存。"
                : "Changes saved."
              : isZh
                ? "修改将应用于当前工作区。"
                : "Applies to the active workspace."}
          </span>
          <Button type="button" onClick={() => setSaved(true)}>
            {saved ? (
              <>
                <Check className="size-4" />
                {isZh ? "已保存" : "Saved"}
              </>
            ) : isZh ? (
              "保存更改"
            ) : (
              "Save changes"
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

/* ---------------------------- block 5: billing ----------------------------- */

function BillingBlock({ isZh }: { isZh: boolean }) {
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

/* ---------------------------- block 6: ai chat ----------------------------- */

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

function AiChatBlock({ isZh }: { isZh: boolean }) {
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMessage[]>(() => [
    {
      id: 1,
      role: "assistant",
      content: isZh
        ? "你好！我可以帮你生成 One UI 组件组合、配色建议或页面结构。"
        : "Hi! Ask me to draft a One UI layout, component pairing, or copy.",
    },
  ]);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextIdRef = React.useRef(2);

  React.useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const starters = isZh
    ? ["设计一个登录卡片", "对比 GlassSwitch 和 Stepper", "生成计费页结构"]
    : ["Draft a login card", "Pair GlassSwitch & Stepper", "Outline a billing view"];

  const sendPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userId = nextIdRef.current++;
    const userMsg: ChatMessage = {
      id: userId,
      role: "user",
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    timerRef.current = setTimeout(() => {
      const replyId = nextIdRef.current++;
      const reply = isZh
        ? `已针对「${trimmed}」生成建议：使用 Card 搭配 GlassTabs 与 GlassSwitch，保持圆角与层级一致。`
        : `Here is a draft for "${trimmed}": combine Card with GlassTabs and GlassSwitch to keep squircle hierarchy consistent.`;
      setMessages((prev) => [
        ...prev,
        { id: replyId, role: "assistant", content: reply },
      ]);
      setLoading(false);
    }, 900);
  };

  return (
    <div className="mx-auto w-full max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4 text-primary" />
            {isZh ? "One UI 助手" : "One UI Assistant"}
          </CardTitle>
          <CardAction>
            <Badge variant="secondary" className="font-mono text-[11px]">
              v1.4
            </Badge>
          </CardAction>
          <CardDescription>
            {isZh
              ? "点击预设提示词或输入问题体验流式响应。"
              : "Click a starter chip or send a prompt to preview the response state."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-1.5">
            {starters.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loading}
                onClick={() => sendPrompt(chip)}
                className="cursor-pointer rounded-full border border-foreground/10 bg-muted/50 px-3 py-1 text-xs font-medium text-foreground/80 motion-safe:transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="flex max-h-56 flex-col gap-2.5 overflow-y-auto rounded-2xl bg-muted/40 p-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed",
                  message.role === "user"
                    ? "self-end bg-primary text-primary-foreground"
                    : "self-start bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)]",
                )}
              >
                {message.content}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 self-start rounded-2xl bg-background px-3.5 py-2 text-sm text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                <Spinner className="size-3.5" />
                <SweepShineText>
                  {isZh ? "正在生成回复..." : "Thinking through layout..."}
                </SweepShineText>
              </div>
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendPrompt(input);
            }}
            className="flex items-center gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isZh ? "输入你的界面需求..." : "Ask for a UI block..."}
              disabled={loading}
            />
            <Button
              type="submit"
              size="icon"
              disabled={loading || !input.trim()}
              aria-label={isZh ? "发送" : "Send prompt"}
            >
              <Send className="size-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

/* ---------------------------- block 7: signup ------------------------------ */

function SignupBlock({ isZh }: { isZh: boolean }) {
  const [step, setStep] = React.useState<"details" | "verify">("details");
  const [name, setName] = React.useState("Maya Lin");
  const [email, setEmail] = React.useState("maya@oneui.dev");
  const [password, setPassword] = React.useState("••••••••••••");
  const [code, setCode] = React.useState("");
  const [verified, setVerified] = React.useState(false);

  const handleCreateAccount = (event: React.FormEvent) => {
    event.preventDefault();
    setVerified(false);
    setCode("");
    setStep("verify");
  };

  const handleVerify = (nextCode: string) => {
    if (nextCode.length === 6) {
      setVerified(true);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <Card>
        <CardHeader>
          <CardAction>
            <Badge variant="secondary" className="font-mono text-[11px]">
              {step === "details" ? "1 / 2" : "2 / 2"}
            </Badge>
          </CardAction>
          <CardTitle className="text-lg">
            {step === "details"
              ? isZh
                ? "创建账号"
                : "Create your account"
              : isZh
                ? "输入 6 位验证码"
                : "Verify your email"}
          </CardTitle>
          <CardDescription>
            {step === "details"
              ? isZh
                ? "填写基本信息以开始使用 One UI。"
                : "Enter your details to get started with One UI."
              : isZh
                ? `验证码已发送至 ${email || "your@email.com"}。`
                : `We sent a 6-digit code to ${email || "your@email.com"}.`}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {step === "details" ? (
            <form onSubmit={handleCreateAccount} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="block-signup-name"
                  className="text-xs font-medium text-muted-foreground"
                >
                  {isZh ? "姓名" : "Full name"}
                </label>
                <Input
                  id="block-signup-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Maya Lin"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="block-signup-email"
                  className="text-xs font-medium text-muted-foreground"
                >
                  {isZh ? "工作邮箱" : "Work email"}
                </label>
                <Input
                  id="block-signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="block-signup-password"
                  className="text-xs font-medium text-muted-foreground"
                >
                  {isZh ? "设置密码" : "Password"}
                </label>
                <Input
                  id="block-signup-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full">
                {isZh ? "继续验证邮箱" : "Continue to verification"}
              </Button>
            </form>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <OtpInput
                length={6}
                size="sm"
                value={code}
                status={verified ? "success" : "idle"}
                onChange={(next) => {
                  setCode(next);
                  if (next.length < 6) setVerified(false);
                }}
                onComplete={handleVerify}
              />

              {verified ? (
                <p className="text-center text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {isZh
                    ? `验证成功，欢迎加入 ${name || "新成员"}。`
                    : `Verified! Welcome aboard, ${name || "member"}.`}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setCode("482910");
                    setVerified(true);
                  }}
                  className="cursor-pointer text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  {isZh ? "填入演示验证码 482910" : "Fill demo code 482910"}
                </button>
              )}

              <div className="flex w-full items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setStep("details");
                    setVerified(false);
                  }}
                >
                  <ArrowLeft className="size-4" />
                  {isZh ? "返回" : "Back"}
                </Button>
                <Button
                  type="button"
                  className="flex-1"
                  disabled={code.length < 6}
                  onClick={() => handleVerify(code)}
                >
                  {verified ? (
                    <>
                      <Check className="size-4" />
                      {isZh ? "已验证" : "Verified"}
                    </>
                  ) : isZh ? (
                    "确认验证"
                  ) : (
                    "Verify email"
                  )}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ----------------------------- block 8: team ------------------------------- */

type TeamRole = "owner" | "admin" | "member";

type TeamMember = {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: TeamRole;
};

const INITIAL_TEAM: TeamMember[] = [
  {
    id: "m1",
    name: "Maya Lin",
    email: "maya@oneui.dev",
    initials: "ML",
    role: "owner",
  },
  {
    id: "m2",
    name: "Noah Brooks",
    email: "noah@oneui.dev",
    initials: "NB",
    role: "admin",
  },
  {
    id: "m3",
    name: "Sora Tanaka",
    email: "sora@oneui.dev",
    initials: "ST",
    role: "member",
  },
  {
    id: "m4",
    name: "Liam Chen",
    email: "liam@oneui.dev",
    initials: "LC",
    role: "member",
  },
];

function TeamBlock({ isZh }: { isZh: boolean }) {
  const [members, setMembers] = React.useState<TeamMember[]>(INITIAL_TEAM);
  const [inviteEmail, setInviteEmail] = React.useState("");

  const handleInvite = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = inviteEmail.trim();
    if (!trimmed) return;
    const localPart = trimmed.split("@")[0] || "member";
    const displayName = localPart
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(" ");
    const initials = displayName
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    setMembers((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        name: displayName || "New Member",
        email: trimmed,
        initials: initials || "NM",
        role: "member",
      },
    ]);
    setInviteEmail("");
  };

  const toggleRole = (id: string) => {
    setMembers((prev) =>
      prev.map((member) => {
        if (member.id !== id || member.role === "owner") return member;
        return {
          ...member,
          role: member.role === "admin" ? "member" : "admin",
        };
      }),
    );
  };

  const roleLabel = (role: TeamRole) => {
    if (role === "owner") return isZh ? "所有者" : "Owner";
    if (role === "admin") return isZh ? "管理员" : "Admin";
    return isZh ? "成员" : "Member";
  };

  return (
    <div className="mx-auto w-full max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {isZh ? "团队成员与角色" : "Team Members"}
          </CardTitle>
          <CardAction>
            <Badge variant="secondary" className="font-mono text-[11px]">
              {members.length} {isZh ? "位成员" : "members"}
            </Badge>
          </CardAction>
          <CardDescription>
            {isZh
              ? "邀请新成员加入，点击角色标签可切换管理员与普通成员。"
              : "Invite teammates by email or click a role badge to toggle Admin and Member."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <form onSubmit={handleInvite} className="flex items-center gap-2">
            <Input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder={isZh ? "输入邮箱邀请成员..." : "colleague@company.com"}
              required
            />
            <Button type="submit" className="shrink-0">
              <UserPlus className="size-4" />
              {isZh ? "邀请" : "Invite"}
            </Button>
          </form>

          <div className="flex flex-col gap-2">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="text-xs font-semibold">
                      {member.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">
                      {member.name}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {member.email}
                    </div>
                  </div>
                </div>

                {member.role === "owner" ? (
                  <Badge>{roleLabel(member.role)}</Badge>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleRole(member.id)}
                    title={isZh ? "点击切换角色" : "Click to toggle role"}
                    className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Badge
                      variant={member.role === "admin" ? "secondary" : "outline"}
                    >
                      {roleLabel(member.role)}
                    </Badge>
                  </button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ----------------------------- block 9: hero ------------------------------- */

function HeroBlock({ isZh }: { isZh: boolean }) {
  const [actionNote, setActionNote] = React.useState<"idle" | "started" | "docs">(
    "idle",
  );

  const stats = [
    { value: "50+", label: isZh ? "精选组件" : "Components" },
    { value: "12", label: isZh ? "界面代码块" : "UI Blocks" },
    { value: "100%", label: isZh ? "源码可控" : "Copy & Own" },
  ];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-foreground/8 bg-gradient-to-br from-sky-500/15 via-background to-indigo-500/15 p-5 sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-6 size-56 rounded-full bg-primary/15 blur-3xl"
      />

      <Card variant="glass" className="mx-auto max-w-2xl">
        <CardHeader className="items-center text-center">
          <Badge variant="secondary" className="mb-1">
            {isZh ? "One UI v2.0 正式发布" : "Introducing One UI v2.0"}
          </Badge>
          <CardTitle className="font-runde text-2xl font-bold tracking-tight sm:text-3xl">
            {isZh
              ? "为现代产品打造的超椭圆组件体系"
              : "Tactile squircle interfaces, built to ship."}
          </CardTitle>
          <CardDescription className="max-w-lg text-sm">
            {isZh
              ? "融合液态玻璃质感、平滑圆角与无障碍交互，直接复制到你的 React 项目中。"
              : "Liquid glass controls, continuous corners, and accessible blocks ready to drop into your React app."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-6">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button type="button" onClick={() => setActionNote("started")}>
              {isZh ? "立即开始" : "Get started"}
              <ArrowUpRight className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setActionNote("docs")}
            >
              {isZh ? "浏览组件文档" : "Browse components"}
            </Button>
          </div>

          {actionNote !== "idle" && (
            <p className="text-xs text-muted-foreground">
              {actionNote === "started"
                ? isZh
                  ? "已准备好安装命令：npx shadcn add one-ui"
                  : "Ready to install with: npx shadcn add one-ui"
                : isZh
                  ? "可在左侧导航切换查看全部组件与代码块。"
                  : "Use the left sidebar to explore all components and blocks."}
            </p>
          )}

          <div className="grid w-full grid-cols-3 gap-3 border-t border-foreground/10 pt-5 text-center">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-0.5">
                <span className="font-mono text-xl font-bold tracking-tight sm:text-2xl">
                  {stat.value}
                </span>
                <span className="text-xs text-muted-foreground">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ----------------------------- block 10: faq ------------------------------- */

function FaqBlock({ isZh }: { isZh: boolean }) {
  const [contacted, setContacted] = React.useState(false);

  const items = [
    {
      id: "faq-1",
      q: isZh
        ? "One UI 的代码块可以用于商业项目吗？"
        : "Can I use One UI blocks in commercial projects?",
      a: isZh
        ? "可以。所有组件与代码块均采用宽松开源许可，支持个人与商业产品自由定制和发布。"
        : "Yes. Every component and block is open source and safe to customize for personal or commercial products.",
    },
    {
      id: "faq-2",
      q: isZh
        ? "支持随时升级套餐或增加团队席位吗？"
        : "Can I upgrade my plan or add seats anytime?",
      a: isZh
        ? "可以。升级与席位调整会按剩余周期自动折算，新配额即时生效。"
        : "Yes. Plan changes and extra seats prorate automatically for the remainder of your billing cycle.",
    },
    {
      id: "faq-3",
      q: isZh
        ? "是否内置深色模式与减少动态效果支持？"
        : "Do the components support dark mode and reduced motion?",
      a: isZh
        ? "全部组件均适配 Tailwind 深色变量，并在动画中遵循系统的 prefers-reduced-motion 偏好。"
        : "All components adapt to dark mode tokens and respect the system prefers-reduced-motion preference.",
    },
    {
      id: "faq-4",
      q: isZh
        ? "需要安装额外的运行时主题框架吗？"
        : "Do I need a runtime theme provider to use these blocks?",
      a: isZh
        ? "不需要。你只需复制代码并使用标准的 Tailwind CSS 变量即可直接运行。"
        : "No. Copy the source files directly into your project and style them with standard Tailwind CSS tokens.",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {isZh ? "常见问题" : "Frequently Asked Questions"}
          </CardTitle>
          <CardDescription>
            {isZh
              ? "关于授权、计费与组件集成的常见说明。"
              : "Quick answers about licensing, billing, and integration."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Accordion type="single" collapsible defaultValue="faq-1">
            {items.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger>{item.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>

        <CardFooter className="justify-between gap-3 border-t border-foreground/8 pt-4">
          <div className="text-xs text-muted-foreground">
            {contacted
              ? isZh
                ? "已收到你的咨询，我们将在 24 小时内回复。"
                : "Support request noted. We will reply within 24 hours."
              : isZh
                ? "没有找到想要的答案？"
                : "Still have questions about enterprise plans?"}
          </div>
          <Button
            type="button"
            variant={contacted ? "secondary" : "outline"}
            size="sm"
            onClick={() => setContacted((prev) => !prev)}
          >
            {contacted ? (
              <>
                <Check className="size-3.5" />
                {isZh ? "已联系" : "Sent"}
              </>
            ) : (
              <>
                <Mail className="size-3.5" />
                {isZh ? "联系支持" : "Contact support"}
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

/* ------------------------- block 11: appearance ---------------------------- */

type DensityMode = "compact" | "default" | "comfortable";

function AppearanceBlock({ isZh }: { isZh: boolean }) {
  const [fontScale, setFontScale] = React.useState(100);
  const [radius, setRadius] = React.useState(24);
  const [density, setDensity] = React.useState<DensityMode>("default");
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const densityOptions: GlassTabOption<DensityMode>[] = [
    { value: "compact", label: isZh ? "紧凑" : "Compact" },
    { value: "default", label: isZh ? "标准" : "Default" },
    { value: "comfortable", label: isZh ? "宽松" : "Comfortable" },
  ];

  const paddingClass =
    density === "compact"
      ? "p-2.5"
      : density === "comfortable"
        ? "p-5"
        : "p-3.5";

  return (
    <div className="mx-auto w-full max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {isZh ? "外观与显示" : "Appearance & Display"}
          </CardTitle>
          <CardDescription>
            {isZh
              ? "实时调节字号缩放、圆角弧度、布局密度与动效开关。"
              : "Tune font scale, corner radius, density, and motion preferences."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {isZh ? "界面密度" : "Layout density"}
            </span>
            <GlassTabs
              aria-label={isZh ? "界面密度" : "Layout density"}
              options={densityOptions}
              value={density}
              onValueChange={setDensity}
              size="sm"
            />
          </div>

          <GlassSlider
            label={isZh ? "字体缩放 (%)" : "Font scale (%)"}
            value={fontScale}
            min={90}
            max={115}
            step={1}
            onValueChange={setFontScale}
            className="max-w-none"
          />

          <GlassSlider
            label={isZh ? "卡片圆角 (px)" : "Corner radius (px)"}
            value={radius}
            min={12}
            max={32}
            step={2}
            onValueChange={setRadius}
            className="max-w-none"
          />

          <div className="flex items-center justify-between gap-4 rounded-xl bg-muted/50 px-3.5 py-3">
            <div className="min-w-0">
              <div className="text-sm font-medium">
                {isZh ? "减弱动态效果" : "Reduce motion"}
              </div>
              <div className="text-xs text-muted-foreground">
                {isZh
                  ? "关闭弹簧过渡，改用更轻量的状态切换。"
                  : "Minimize spring transitions across interactive controls."}
              </div>
            </div>
            <GlassSwitch
              size="sm"
              checked={reducedMotion}
              onCheckedChange={setReducedMotion}
              aria-label={isZh ? "减弱动态效果" : "Reduce motion"}
            />
          </div>

          <div
            style={{
              borderRadius: `${radius}px`,
              fontSize: `${fontScale}%`,
            }}
            className={cn(
              "border border-foreground/10 bg-muted/40",
              !reducedMotion && "motion-safe:transition-all motion-safe:duration-200",
              paddingClass,
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">
                {isZh ? "实时预览卡片" : "Live preview surface"}
              </span>
              <Badge variant="secondary" className="font-mono text-[11px]">
                {radius}px · {fontScale}%
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {reducedMotion
                ? isZh
                  ? "已开启减弱动态效果。"
                  : "Reduced motion is active."
                : isZh
                  ? "拖动滑块或切换密度即可查看布局变化。"
                  : "Adjust sliders or density tabs to preview changes live."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ------------------------- block 12: ai workflow --------------------------- */

function AiWorkflowBlock({ isZh }: { isZh: boolean }) {
  const steps = isZh
    ? [
        { id: "s1", label: "解析仓库目录与设计变量", meta: "0.4s" },
        { id: "s2", label: "生成超椭圆卡片与交互状态", meta: "0.8s" },
        { id: "s3", label: "校验深色对比度与无障碍属性", meta: "0.6s" },
        { id: "s4", label: "打包并输出可复制代码块", meta: "0.3s" },
      ]
    : [
        { id: "s1", label: "Parse repository context and tokens", meta: "0.4s" },
        { id: "s2", label: "Draft squircle layout and states", meta: "0.8s" },
        { id: "s3", label: "Verify contrast and accessibility", meta: "0.6s" },
        { id: "s4", label: "Package interactive preview build", meta: "0.3s" },
      ];

  const [completedCount, setCompletedCount] = React.useState(2);
  const [running, setRunning] = React.useState(false);
  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current = [];
  };

  React.useEffect(() => clearTimers, []);

  const runPipeline = () => {
    clearTimers();
    setRunning(true);
    setCompletedCount(0);

    steps.forEach((_, index) => {
      const timer = setTimeout(() => {
        setCompletedCount(index + 1);
        if (index === steps.length - 1) {
          setRunning(false);
        }
      }, (index + 1) * 650);
      timersRef.current.push(timer);
    });
  };

  const progress = Math.round((completedCount / steps.length) * 100);
  const allDone = completedCount >= steps.length;

  return (
    <div className="mx-auto w-full max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4 text-primary" />
            {isZh ? "AI 任务流水线" : "AI Agent Task Pipeline"}
          </CardTitle>
          <CardAction>
            <Badge
              variant={allDone ? "default" : "secondary"}
              className="font-mono text-[11px]"
            >
              {progress}%
            </Badge>
          </CardAction>
          <CardDescription>
            {allDone
              ? isZh
                ? "全部 4 个阶段已完成，点击下方按钮可重新运行。"
                : "All 4 pipeline stages finished. Run again to replay."
              : isZh
                ? "多阶段任务执行进度与实时状态反馈。"
                : "Multi-stage agent progress with live step status."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <Progress value={progress} />

          <div className="flex flex-col gap-2">
            {steps.map((step, index) => {
              const isDone = index < completedCount;
              const isActive = index === completedCount && !allDone;
              return (
                <div
                  key={step.id}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm",
                    isActive ? "bg-muted/80" : "bg-muted/40",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {isDone ? (
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-2.5" />
                      </span>
                    ) : isActive ? (
                      <Spinner className="size-4 shrink-0 text-primary" />
                    ) : (
                      <span className="size-2 shrink-0 rounded-full bg-foreground/20 mx-1" />
                    )}

                    {isActive ? (
                      <SweepShineText className="truncate font-medium">
                        {step.label}
                      </SweepShineText>
                    ) : (
                      <span
                        className={cn(
                          "truncate",
                          isDone
                            ? "font-medium text-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {step.label}
                      </span>
                    )}
                  </div>

                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {isDone
                      ? step.meta
                      : isActive
                        ? isZh
                          ? "运行中"
                          : "Running"
                        : isZh
                          ? "等待中"
                          : "Queued"}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>

        <CardFooter className="justify-between gap-3">
          <span className="text-xs text-muted-foreground">
            {running
              ? isZh
                ? `正在执行第 ${Math.min(completedCount + 1, steps.length)} 步...`
                : `Running stage ${Math.min(completedCount + 1, steps.length)} of ${steps.length}...`
              : allDone
                ? isZh
                  ? "总耗时 2.1s"
                  : "Completed in 2.1s"
                : isZh
                  ? "已暂停在阶段 3，点击重新运行完整流程。"
                  : "Paused at stage 3. Click Run again to replay all stages."}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={running}
            onClick={runPipeline}
          >
            <RotateCcw className="size-3.5" />
            {isZh ? "重新运行" : "Run again"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

/* ----------------------------- code snippets ------------------------------- */

const LOGIN_CODE = `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassSwitch } from "@/components/ui/glass-switch";
import { Input } from "@/components/ui/input";

export function LoginBlock() {
  const [remember, setRemember] = useState(true);

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>Sign in to your account</CardTitle>
        <CardDescription>Enter your email and password to continue.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Input type="email" placeholder="name@example.com" />
        <Input type="password" placeholder="Password" />
        <div className="flex items-center justify-between rounded-xl bg-muted/60 px-3 py-2.5">
          <span className="text-sm font-medium">Remember me</span>
          <GlassSwitch size="sm" checked={remember} onCheckedChange={setRemember} />
        </div>
        <Button className="w-full">Sign in</Button>
        <Button variant="outline" className="w-full">Continue with GitHub</Button>
      </CardContent>
    </Card>
  );
}`;

const DASHBOARD_CODE = `import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const SERIES = [
  { month: "Jan", value: 32400, height: 48 },
  { month: "Feb", value: 38900, height: 59 },
  { month: "Mar", value: 44100, height: 68 },
  { month: "Apr", value: 41600, height: 63 },
  { month: "May", value: 52800, height: 84 },
  { month: "Jun", value: 61200, height: 100 },
];

export function DashboardBlock() {
  const [active, setActive] = useState(5);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-3">
        <Card cornerRadius={20}>
          <CardHeader>
            <CardDescription>Total Revenue</CardDescription>
            <CardAction><Badge variant="secondary">+18.4%</Badge></CardAction>
            <CardTitle className="font-mono text-2xl">$61,200</CardTitle>
          </CardHeader>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Monthly Revenue</CardTitle>
          <CardAction className="font-mono text-sm font-semibold">
            \${SERIES[active].value.toLocaleString()}
          </CardAction>
        </CardHeader>
        <CardContent className="flex h-40 items-end gap-2.5">
          {SERIES.map((item, i) => (
            <button key={item.month} type="button" onClick={() => setActive(i)} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span style={{ height: \`\${item.height}%\` }} className="w-full rounded-xl bg-primary" />
              <span className="text-xs text-muted-foreground">{item.month}</span>
            </button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}`;

const PRICING_CODE = `import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassTabs } from "@/components/ui/glass-tab-bar";

export function PricingBlock() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");

  return (
    <div className="flex flex-col items-center gap-6">
      <GlassTabs
        aria-label="Billing cycle"
        size="sm"
        value={billing}
        onValueChange={setBilling}
        options={[
          { value: "monthly", label: "Monthly" },
          { value: "yearly", label: "Yearly · Save 20%" },
        ]}
      />
      <div className="grid w-full max-w-3xl gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Starter</CardTitle>
            <CardDescription>For personal projects and prototypes.</CardDescription>
          </CardHeader>
          <CardContent className="font-mono text-3xl font-bold">
            \${billing === "monthly" ? 19 : 15}
          </CardContent>
          <CardFooter><Button variant="outline" className="w-full">Choose Starter</Button></CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pro</CardTitle>
            <CardAction><Badge>Popular</Badge></CardAction>
            <CardDescription>For shipping teams building production apps.</CardDescription>
          </CardHeader>
          <CardContent className="font-mono text-3xl font-bold">
            \${billing === "monthly" ? 49 : 39}
          </CardContent>
          <CardFooter><Button className="w-full">Choose Pro</Button></CardFooter>
        </Card>
      </div>
    </div>
  );
}`;

const SETTINGS_CODE = `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassSwitch } from "@/components/ui/glass-switch";
import { Stepper } from "@/components/ui/stepper";

export function SettingsBlock() {
  const [pushAlerts, setPushAlerts] = useState(true);
  const [seats, setSeats] = useState(6);

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Account & Notifications</CardTitle>
        <CardDescription>Manage notification preferences and team seats.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3.5 py-3">
          <span className="text-sm font-medium">Push alerts</span>
          <GlassSwitch size="sm" checked={pushAlerts} onCheckedChange={setPushAlerts} />
        </div>
        <div className="flex items-center justify-between rounded-xl border px-3.5 py-3">
          <span className="text-sm font-medium">Team seats ({seats})</span>
          <Stepper size="sm" value={seats} min={1} max={25} onValueChange={setSeats} />
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>Save changes</Button>
      </CardFooter>
    </Card>
  );
}`;

const BILLING_CODE = `import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function BillingBlock() {
  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Billing & Usage</CardTitle>
        <CardAction><Badge variant="secondary">Pro Plan</Badge></CardAction>
        <CardDescription>Current billing cycle resets in 12 days.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-sm"><span>API Requests</span><span>74,200 / 100,000</span></div>
          <Progress value={74} />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-sm"><span>Storage</span><span>18.4 GB / 25 GB</span></div>
          <Progress value={73} />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-sm"><span>Seats</span><span>8 / 10</span></div>
          <Progress value={80} />
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>Upgrade</Button>
      </CardFooter>
    </Card>
  );
}`;

const AI_CHAT_CODE = `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner, SweepShineText } from "@/components/ui/spinner";

export function AiChatBlock() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>One UI Assistant</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {loading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner className="size-3.5" />
            <SweepShineText>Thinking through layout...</SweepShineText>
          </div>
        )}
        <div className="flex gap-2">
          <Input value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Ask for a UI block..." />
          <Button onClick={() => setLoading((v) => !v)}>Send</Button>
        </div>
      </CardContent>
    </Card>
  );
}`;

const SIGNUP_CODE = `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";

export function SignupBlock() {
  const [step, setStep] = useState<"details" | "verify">("details");
  const [code, setCode] = useState("");

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>{step === "details" ? "Create your account" : "Verify your email"}</CardTitle>
        <CardDescription>
          {step === "details" ? "Enter your details to get started." : "Enter the 6-digit code sent to your inbox."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {step === "details" ? (
          <>
            <Input placeholder="Full name" />
            <Input type="email" placeholder="name@company.com" />
            <Input type="password" placeholder="Password" />
            <Button onClick={() => setStep("verify")}>Continue</Button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <OtpInput length={6} size="sm" value={code} onChange={setCode} />
            <Button className="w-full" disabled={code.length < 6}>Verify email</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}`;

const TEAM_CODE = `import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function TeamBlock() {
  const [email, setEmail] = useState("");
  const [members, setMembers] = useState([
    { name: "Maya Lin", email: "maya@oneui.dev", initials: "ML", role: "Owner" },
    { name: "Noah Brooks", email: "noah@oneui.dev", initials: "NB", role: "Admin" },
  ]);

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader><CardTitle>Team Members</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex gap-2">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="colleague@company.com" />
          <Button onClick={() => { if (!email) return; setMembers([...members, { name: email, email, initials: "NM", role: "Member" }]); setEmail(""); }}>Invite</Button>
        </div>
        {members.map((m) => (
          <div key={m.email} className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2.5">
            <div className="flex items-center gap-3">
              <Avatar><AvatarFallback>{m.initials}</AvatarFallback></Avatar>
              <div className="text-sm font-medium">{m.name}</div>
            </div>
            <Badge variant="secondary">{m.role}</Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}`;

const HERO_CODE = `import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function HeroBlock() {
  return (
    <div className="rounded-3xl bg-gradient-to-br from-sky-500/15 via-background to-indigo-500/15 p-8">
      <Card variant="glass" className="mx-auto max-w-2xl">
        <CardHeader className="items-center text-center">
          <Badge variant="secondary">Introducing One UI v2.0</Badge>
          <CardTitle className="text-3xl font-bold">Tactile squircle interfaces, built to ship.</CardTitle>
          <CardDescription>Liquid glass controls and accessible blocks for React.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <div className="flex gap-2.5">
            <Button>Get started</Button>
            <Button variant="outline">Browse components</Button>
          </div>
          <div className="grid w-full grid-cols-3 gap-3 border-t pt-5 text-center">
            <div><div className="font-mono text-2xl font-bold">50+</div><div className="text-xs text-muted-foreground">Components</div></div>
            <div><div className="font-mono text-2xl font-bold">12</div><div className="text-xs text-muted-foreground">UI Blocks</div></div>
            <div><div className="font-mono text-2xl font-bold">100%</div><div className="text-xs text-muted-foreground">Copy & Own</div></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}`;

const FAQ_CODE = `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function FaqBlock() {
  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader><CardTitle>Frequently Asked Questions</CardTitle></CardHeader>
      <CardContent>
        <Accordion type="single" collapsible defaultValue="faq-1">
          <AccordionItem value="faq-1">
            <AccordionTrigger>Can I use One UI blocks in commercial projects?</AccordionTrigger>
            <AccordionContent>Yes. Every component and block is open source and ready to customize.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-2">
            <AccordionTrigger>Can I upgrade my plan or add seats anytime?</AccordionTrigger>
            <AccordionContent>Yes. Plan changes prorate automatically for your active billing cycle.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
      <CardFooter className="justify-between border-t pt-4">
        <span className="text-xs text-muted-foreground">Still have questions?</span>
        <Button variant="outline" size="sm">Contact support</Button>
      </CardFooter>
    </Card>
  );
}`;

const APPEARANCE_CODE = `import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassSlider } from "@/components/ui/glass-slider";
import { GlassSwitch } from "@/components/ui/glass-switch";
import { GlassTabs } from "@/components/ui/glass-tab-bar";

export function AppearanceBlock() {
  const [fontScale, setFontScale] = useState(100);
  const [radius, setRadius] = useState(24);
  const [density, setDensity] = useState<"compact" | "default" | "comfortable">("default");
  const [reducedMotion, setReducedMotion] = useState(false);

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader><CardTitle>Appearance & Display</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-5">
        <GlassTabs
          size="sm"
          value={density}
          onValueChange={setDensity}
          options={[
            { value: "compact", label: "Compact" },
            { value: "default", label: "Default" },
            { value: "comfortable", label: "Comfortable" },
          ]}
        />
        <GlassSlider label="Font scale (%)" value={fontScale} min={90} max={115} onValueChange={setFontScale} />
        <GlassSlider label="Corner radius (px)" value={radius} min={12} max={32} onValueChange={setRadius} />
        <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3.5 py-3">
          <span className="text-sm font-medium">Reduce motion</span>
          <GlassSwitch size="sm" checked={reducedMotion} onCheckedChange={setReducedMotion} />
        </div>
      </CardContent>
    </Card>
  );
}`;

const AI_WORKFLOW_CODE = `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Spinner, SweepShineText } from "@/components/ui/spinner";

export function AiWorkflowBlock() {
  const [completed, setCompleted] = useState(2);
  const steps = ["Parse repository context", "Draft squircle tokens", "Verify accessibility", "Package preview"];

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader><CardTitle>AI Agent Task Pipeline</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Progress value={(completed / steps.length) * 100} />
        {steps.map((step, i) => (
          <div key={step} className="flex items-center gap-2.5 rounded-xl bg-muted/40 px-3.5 py-2.5 text-sm">
            {i === completed && <Spinner className="size-4" />}
            {i === completed ? <SweepShineText>{step}</SweepShineText> : <span>{step}</span>}
          </div>
        ))}
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant="outline" size="sm" onClick={() => setCompleted((c) => (c >= steps.length ? 0 : c + 1))}>
          Run again
        </Button>
      </CardFooter>
    </Card>
  );
}`;

const BLOCKS: readonly BlockDefinition[] = [
  {
    id: "login-01",
    category: "auth",
    title: { en: "Login", zh: "登录卡片" },
    description: {
      en: "Email sign-in form with a GlassSwitch remember toggle and OAuth option.",
      zh: "包含邮箱密码表单、GlassSwitch 记住登录开关与第三方登录入口。",
    },
    filename: "login-01.tsx",
    code: LOGIN_CODE,
    render: (isZh) => <LoginBlock isZh={isZh} />,
  },
  {
    id: "signup-01",
    category: "auth",
    title: { en: "Sign Up & Verification", zh: "注册与验证码校验" },
    description: {
      en: "Two-step account creation card with an interactive 6-digit OtpInput verification step.",
      zh: "两步式注册卡片，包含基本信息填写与 6 位 OtpInput 邮箱验证码校验。",
    },
    filename: "signup-01.tsx",
    code: SIGNUP_CODE,
    render: (isZh) => <SignupBlock isZh={isZh} />,
  },
  {
    id: "dashboard-01",
    category: "dashboard",
    title: { en: "Dashboard KPI & Activity", zh: "仪表盘指标与动态" },
    description: {
      en: "Metric cards, an interactive 6-month revenue chart, and recent activity rows.",
      zh: "三栏核心指标卡片、可交互的六个月收入柱状图与近期动态列表。",
    },
    filename: "dashboard-01.tsx",
    code: DASHBOARD_CODE,
    render: (isZh) => <DashboardBlock isZh={isZh} />,
  },
  {
    id: "billing-01",
    category: "dashboard",
    title: { en: "Billing & Usage", zh: "账单与用量" },
    description: {
      en: "Quota progress meters for API requests, storage, and seats with an upgrade action.",
      zh: "展示 API 请求、存储与席位使用进度的用量卡片与升级操作。",
    },
    filename: "billing-01.tsx",
    code: BILLING_CODE,
    render: (isZh) => <BillingBlock isZh={isZh} />,
  },
  {
    id: "team-01",
    category: "dashboard",
    title: { en: "Team Members & Roles", zh: "团队成员与角色" },
    description: {
      en: "Member list with Avatar badges, click-to-toggle roles, and an inline email invite bar.",
      zh: "包含 Avatar 头像、可点击切换的角色标签与邮箱邀请表单。",
    },
    filename: "team-01.tsx",
    code: TEAM_CODE,
    render: (isZh) => <TeamBlock isZh={isZh} />,
  },
  {
    id: "hero-01",
    category: "pricing",
    title: { en: "Product Hero Banner", zh: "产品主视觉横幅" },
    description: {
      en: "Glass Card feature highlight over a subtle gradient with CTA buttons and quick stats.",
      zh: "渐变背景上的液态玻璃卡片，包含徽章、行动按钮与核心数据展示。",
    },
    filename: "hero-01.tsx",
    code: HERO_CODE,
    render: (isZh) => <HeroBlock isZh={isZh} />,
  },
  {
    id: "pricing-01",
    category: "pricing",
    title: { en: "Pricing Plans", zh: "定价方案" },
    description: {
      en: "Monthly and yearly billing switch paired with two squircle plan cards.",
      zh: "支持月付/年付切换的双栏超椭圆方案卡片与特性清单。",
    },
    filename: "pricing-01.tsx",
    code: PRICING_CODE,
    render: (isZh) => <PricingBlock isZh={isZh} />,
  },
  {
    id: "faq-01",
    category: "pricing",
    title: { en: "Interactive FAQ", zh: "常见问题解答" },
    description: {
      en: "Collapsible Accordion with four common product questions and a support footer.",
      zh: "基于 Accordion 的可折叠问答列表，附带底部支持联系入口。",
    },
    filename: "faq-01.tsx",
    code: FAQ_CODE,
    render: (isZh) => <FaqBlock isZh={isZh} />,
  },
  {
    id: "settings-01",
    category: "settings",
    title: { en: "Account & Notifications", zh: "账号与通知设置" },
    description: {
      en: "Workspace switches, a team seat Stepper, and a save confirmation footer.",
      zh: "工作区开关偏好、团队席位步进器与保存反馈状态。",
    },
    filename: "settings-01.tsx",
    code: SETTINGS_CODE,
    render: (isZh) => <SettingsBlock isZh={isZh} />,
  },
  {
    id: "appearance-01",
    category: "settings",
    title: { en: "Appearance & Display", zh: "外观与显示控制" },
    description: {
      en: "GlassSlider scale and radius controls, density GlassTabs, reduced motion switch, and live preview.",
      zh: "包含 GlassSlider 字号与圆角调节、密度切换、减弱动态开关与实时预览。",
    },
    filename: "appearance-01.tsx",
    code: APPEARANCE_CODE,
    render: (isZh) => <AppearanceBlock isZh={isZh} />,
  },
  {
    id: "ai-chat-01",
    category: "ai",
    title: { en: "AI Prompt & Response", zh: "AI 对话与响应" },
    description: {
      en: "Starter prompt chips, message list, and a Spinner with SweepShineText loading state.",
      zh: "包含快捷提示词、消息列表与 Spinner + SweepShineText 加载反馈。",
    },
    filename: "ai-chat-01.tsx",
    code: AI_CHAT_CODE,
    render: (isZh) => <AiChatBlock isZh={isZh} />,
  },
  {
    id: "ai-workflow-01",
    category: "ai",
    title: { en: "AI Agent Task Pipeline", zh: "AI 任务执行流水线" },
    description: {
      en: "Multi-step Progress card with Spinner, SweepShineText active stage, and replay trigger.",
      zh: "多阶段 Progress 进度条、Spinner 与 SweepShineText 状态及一键重新运行。",
    },
    filename: "ai-workflow-01.tsx",
    code: AI_WORKFLOW_CODE,
    render: (isZh) => <AiWorkflowBlock isZh={isZh} />,
  },
];

/* ------------------------------ block frame -------------------------------- */

function BlockShowcaseItem({
  block,
  isZh,
}: {
  block: BlockDefinition;
  isZh: boolean;
}) {
  const [mode, setMode] = React.useState<ViewMode>("preview");
  const [viewport, setViewport] = React.useState<ViewportMode>("desktop");

  const modeOptions: GlassTabOption<ViewMode>[] = [
    {
      value: "preview",
      label: isZh ? "预览" : "Preview",
      icon: <Eye className="size-3.5" />,
    },
    {
      value: "code",
      label: isZh ? "代码" : "Code",
      icon: <Code2 className="size-3.5" />,
    },
  ];

  return (
    <section
      id={block.id}
      className="flex flex-col gap-3 scroll-mt-10"
      aria-labelledby={`${block.id}-title`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <h2
              id={`${block.id}-title`}
              className="font-runde text-lg font-bold tracking-tight"
            >
              {isZh ? block.title.zh : block.title.en}
            </h2>
            <Badge variant="secondary" className="font-mono text-[11px]">
              {block.id}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {isZh ? block.description.zh : block.description.en}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GlassTabs
            aria-label={isZh ? "视图切换" : "View mode"}
            options={modeOptions}
            value={mode}
            onValueChange={setMode}
            size="sm"
          />

          {mode === "preview" && (
            <div
              role="group"
              aria-label={isZh ? "预览宽度" : "Preview viewport"}
              className="inline-flex items-center gap-0.5 rounded-full bg-black/5 p-1 dark:bg-white/8"
            >
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                aria-pressed={viewport === "desktop"}
                aria-label={isZh ? "桌面端视图" : "Desktop view"}
                title={isZh ? "桌面端" : "Desktop"}
                className={cn(
                  "flex size-7 cursor-pointer items-center justify-center rounded-full motion-safe:transition-colors",
                  viewport === "desktop"
                    ? "bg-white text-foreground shadow-xs dark:bg-neutral-700 dark:text-white"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Monitor className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                aria-pressed={viewport === "mobile"}
                aria-label={isZh ? "移动端视图" : "Mobile view"}
                title={isZh ? "移动端" : "Mobile"}
                className={cn(
                  "flex size-7 cursor-pointer items-center justify-center rounded-full motion-safe:transition-colors",
                  viewport === "mobile"
                    ? "bg-white text-foreground shadow-xs dark:bg-neutral-700 dark:text-white"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Smartphone className="size-3.5" />
              </button>
            </div>
          )}

          <CopyButton
            value={block.code}
            label={isZh ? "复制代码" : "Copy snippet"}
            className="size-8 rounded-full border border-black/[0.08] bg-white text-muted-foreground hover:bg-muted hover:text-foreground dark:border-white/[0.1] dark:bg-[#1C1C1E] dark:hover:bg-[#262628] dark:hover:text-foreground"
          />
        </div>
      </div>

      {mode === "preview" ? (
        <div className="rounded-3xl border border-foreground/8 bg-muted/45 p-4 sm:p-8 dark:bg-white/[0.03]">
          <div
            className={cn(
              "@container mx-auto w-full motion-safe:transition-[max-width] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
              viewport === "mobile" ? "max-w-[390px]" : "max-w-full",
            )}
          >
            {block.render(isZh)}
          </div>
        </div>
      ) : (
        <CodeBlock
          code={block.code}
          language="tsx"
          filename={block.filename}
          className="max-h-[460px]"
        />
      )}
    </section>
  );
}

/* ----------------------------- gallery root -------------------------------- */

export default function BlocksGallery({
  initialCategory = "all",
}: {
  initialCategory?: BlockCategory;
}) {
  const { lang } = useI18n();
  const isZh = lang === "zh";
  const category = initialCategory;

  const activeCategoryMeta =
    category === "all"
      ? null
      : BLOCK_CATEGORIES.find((item) => item.slug === category) ?? null;

  const heading = activeCategoryMeta
    ? isZh
      ? activeCategoryMeta.label.zh
      : activeCategoryMeta.label.en
    : isZh
      ? "代码块"
      : "Blocks";

  const visibleBlocks =
    category === "all"
      ? BLOCKS
      : BLOCKS.filter((block) => block.category === category);

  return (
    <main className="mx-auto w-full max-w-5xl px-2 py-12 sm:px-6">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-runde text-3xl font-bold tracking-tight sm:text-4xl">
            {heading}
          </h1>
          <Badge variant="secondary" className="font-mono text-xs">
            {isZh
              ? `${visibleBlocks.length} 个代码块`
              : `${visibleBlocks.length} ${visibleBlocks.length === 1 ? "block" : "blocks"}`}
          </Badge>
        </div>
        <p className="max-w-2xl font-medium text-muted-foreground">
          {isZh
            ? "使用 One UI 超椭圆卡片与交互组件组合而成的完整界面代码块，可直接预览并复制代码。"
            : "Ready-to-copy UI blocks built with One UI squircle cards and interactive components."}
        </p>
      </header>

      <div className="mt-10 flex flex-col gap-12">
        {visibleBlocks.map((block) => (
          <BlockShowcaseItem key={block.id} block={block} isZh={isZh} />
        ))}
      </div>
    </main>
  );
}
