"use client";

import { useId, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Compass, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { playSound } from "@/lib/sounds";

export default function StudioSignIn({ isZh = false }: { isZh?: boolean }) {
  const passwordId = useId();
  const [email, setEmail] = useState("june@example.com");
  const [stage, setStage] = useState<"login" | "recover" | "sent" | "signed">("login");
  const login = stage === "login";
  const signed = stage === "signed";
  const title = {
    login: isZh ? "欢迎回来" : "Welcome back",
    recover: isZh ? "找回密码" : "Reset password",
    sent: isZh ? "重置邮件预览" : "Reset email preview",
    signed: isZh ? "已进入工作区" : "Workspace unlocked",
  };

  return (
    <div className="@container mx-auto max-w-4xl overflow-hidden rounded-3xl border border-black/[0.08] bg-white text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-10px_rgba(0,0,0,0.09)] dark:border-white/[0.1] dark:bg-[#161618] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_16px_38px_-10px_rgba(0,0,0,0.65)]">
      <div className="grid @2xl:grid-cols-[0.9fr_1.1fr]">
        <div className="relative isolate flex flex-col justify-between overflow-hidden bg-linear-to-br from-sky-600 via-blue-700 to-indigo-950 p-5 text-white @2xl:min-h-96 @2xl:p-8">
          <svg aria-hidden className="absolute -inset-1/4 -z-10 size-[150%] text-white/20" viewBox="0 0 400 400" fill="none" stroke="currentColor">
            {Array.from({ length: 21 }, (_, i) => (
              <ellipse key={i} cx="246" cy="205" rx="180" ry={44 + i * 4} transform={"rotate(" + (i * 4 - 76) + " 246 205)"} />
            ))}
            <circle cx="274" cy="132" r="6" fill="white" />
            <circle cx="274" cy="132" r="13" />
          </svg>
          <div className="flex items-center gap-2 font-semibold"><Compass aria-hidden className="size-6" />Meridian</div>
          <div className="mt-5 hidden @2xl:block">
            <p className="text-balance text-2xl leading-snug font-medium">
              {isZh ? "将灵感、草稿与发布计划放在一起。" : "One home for ideas, drafts and launch plans."}
            </p>
            <p className="mt-3 text-sm text-white/80">{isZh ? "创意团队工作区" : "A workspace for creative teams"}</p>
          </div>
        </div>
        <div className="flex min-w-0 flex-col justify-center p-5 @sm:p-8">
          <h3 aria-live="polite" className="text-xl font-semibold">{title[stage]}</h3>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {isZh ? "本地演示，请勿输入真实密码。" : "Local demo. Use a sample password only."}
          </p>
          {login || stage === "recover" ? (
            <form className="mt-4 grid gap-3.5 text-sm" onSubmit={(e) => {
              e.preventDefault();
              playSound("success", { volume: 0.7 });
              setStage(login ? "signed" : "sent");
            }}>
              <label className="grid gap-2">
                {isZh ? "工作邮箱" : "Work email"}
                <Input type="email" autoComplete="off" className="h-11" value={email}
                  onChange={(e) => setEmail(e.target.value)} required />
              </label>
              {login && (
                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-1">
                    <label htmlFor={passwordId}>{isZh ? "密码" : "Password"}</label>
                    <button type="button" className="cursor-pointer text-xs text-primary hover:underline focus-visible:outline-ring"
                      onClick={() => setStage("recover")}>
                      {isZh ? "忘记密码？" : "Forgot password?"}
                    </button>
                  </div>
                  <PasswordInput id={passwordId} strength={false} autoComplete="off" required minLength={8}
                    placeholder={isZh ? "至少 8 个字符" : "At least 8 characters"}
                    labels={{ toggle: isZh ? "显示密码" : "Show password" }} />
                </div>
              )}
              <Button type="submit" size="lg" className="mt-1">
                {login ? (isZh ? "登录" : "Sign in") : (isZh ? "预览重置邮件" : "Preview reset email")}<ArrowRight aria-hidden />
              </Button>
              {!login && (
                <Button type="button" variant="ghost" onClick={() => setStage("login")}>
                  <ArrowLeft aria-hidden />{isZh ? "返回登录" : "Back to sign in"}
                </Button>
              )}
            </form>
          ) : (
            <div className="mt-5 grid gap-4">
              <div className="flex items-center gap-3 rounded-xl bg-muted p-3 text-sm">
                {signed ? <Check aria-hidden className="size-5 shrink-0 text-emerald-600" /> : <MailCheck aria-hidden className="size-5 shrink-0 text-primary" />}
                <p className="min-w-0 wrap-anywhere">{email}
                  {!signed && (
                    <span className="mt-1 block text-xs text-muted-foreground">{isZh ? "恢复链接 15 分钟内有效。演示不会发送邮件。" : "Recovery link valid for 15 minutes. No email was sent."}</span>
                  )}
                </p>
              </div>
              <Button type="button" variant="outline" onClick={() => setStage("login")}>
                {signed ? (isZh ? "退出登录" : "Sign out") : (isZh ? "返回登录" : "Back to sign in")}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
