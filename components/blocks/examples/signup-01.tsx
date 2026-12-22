"use client";

import * as React from "react";
import { ArrowLeft, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";

export default function SignupBlock({ isZh = false }: { isZh?: boolean }) {
  const formId = React.useId();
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
                  htmlFor={formId + "-name"}
                  className="text-xs font-medium text-muted-foreground"
                >
                  {isZh ? "姓名" : "Full name"}
                </label>
                <Input
                  id={formId + "-name"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Maya Lin"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={formId + "-email"}
                  className="text-xs font-medium text-muted-foreground"
                >
                  {isZh ? "工作邮箱" : "Work email"}
                </label>
                <Input
                  id={formId + "-email"}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={formId + "-password"}
                  className="text-xs font-medium text-muted-foreground"
                >
                  {isZh ? "设置密码" : "Password"}
                </label>
                <Input
                  id={formId + "-password"}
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
