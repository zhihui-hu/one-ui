"use client";

import { useState } from "react";
import { ArrowRight, BadgeCheck, KeyRound, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";
import { playSound } from "@/lib/sounds";

export default function EmailSignIn({ isZh = false }: { isZh?: boolean }) {
  const [email, setEmail] = useState("alex@example.com");
  const [step, setStep] = useState<"email" | "verify" | "done">("email");
  const [expected, setExpected] = useState("4821");
  const [code, setCode] = useState("");
  const [invalid, setInvalid] = useState(false);
  const Icon = step === "email" ? Mail : step === "verify" ? KeyRound : BadgeCheck;
  const title = {
    email: isZh ? "邮箱免密登录" : "Sign in with email",
    verify: isZh ? "输入验证码" : "Enter your code",
    done: isZh ? "验证成功" : "Email verified",
  };
  const requestCode = () => {
    playSound("send", { volume: 0.65 });
    setExpected(String(1000 + ((Number(expected) + 137) % 9000)));
    setCode("");
    setInvalid(false);
    setStep("verify");
  };

  return (
    <div className="mx-auto max-w-sm rounded-3xl border border-black/[0.08] bg-white p-5 text-center text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-10px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:bg-[#161618] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_14px_34px_-10px_rgba(0,0,0,0.6)]">
      <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Icon aria-hidden className="size-6" />
      </div>
      <h3 className="mt-4 text-xl font-semibold" aria-live="polite">{title[step]}</h3>
      <p className="mt-1.5 text-sm wrap-anywhere text-muted-foreground">
        {step === "email" ? (isZh ? "本地演示，不会发送邮件。" : "Local demo. No email will be sent.") : email}
      </p>
      {step === "email" && (
        <form className="mt-6 grid gap-3" onSubmit={(e) => { e.preventDefault(); requestCode(); }}>
          <Input type="email" autoComplete="off" aria-label={isZh ? "邮箱" : "Email address"}
            value={email} placeholder="you@example.com" onChange={(e) => setEmail(e.target.value)} required />
          <Button type="submit" size="lg">
            {isZh ? "获取验证码" : "Get a code"}<ArrowRight aria-hidden />
          </Button>
        </form>
      )}
      {step === "verify" && (
        <form className="mt-5 flex flex-col items-center gap-4" onSubmit={(e) => {
          e.preventDefault();
          if (code === expected) {
            playSound("success", { volume: 0.75 });
            setStep("done");
          } else {
            playSound("error", { volume: 0.7 });
            setInvalid(true);
          }
        }}>
          <span role="status" className="rounded-full bg-muted px-3 py-1 text-xs">
            {isZh ? "演示验证码" : "Demo code"} <strong className="ml-1 font-mono tracking-widest">{expected}</strong>
          </span>
          <OtpInput key={expected} length={4} size="sm" status={invalid ? "error" : "idle"}
            onChange={(value) => { setCode(value); setInvalid(false); }}
            labels={isZh ? { digit: (position, length) => "第 " + position + " 位，共 " + length + " 位" } : undefined} />
          {invalid && (
            <p role="alert" className="text-sm text-destructive">
              {isZh ? "验证码有误，请使用最新的演示验证码。" : "Use the latest demo code."}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={code.length !== 4}>{isZh ? "验证并登录" : "Verify and sign in"}</Button>
          <div className="flex w-full flex-wrap justify-between gap-1">
            <Button type="button" variant="ghost" size="sm" onClick={() => setStep("email")}>{isZh ? "修改邮箱" : "Edit email"}</Button>
            <Button type="button" variant="link" size="sm" onClick={requestCode}>{isZh ? "重新获取" : "New code"}</Button>
          </div>
        </form>
      )}
      {step === "done" && (
        <Button type="button" variant="outline" className="mt-6 w-full" onClick={() => setStep("email")}>
          {isZh ? "退出登录" : "Sign out"}
        </Button>
      )}
    </div>
  );
}
