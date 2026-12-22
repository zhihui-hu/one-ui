"use client";

import { useId, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Eye, EyeOff, Search, UserRoundPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel, FormField } from "@/components/ui/field";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input";

function signupSchema(zh: boolean) {
  return z.object({
    email: z.string().trim()
      .min(1, zh ? "请输入邮箱地址。" : "Enter your email address.")
      .pipe(z.email(zh ? "请输入有效的邮箱地址。" : "Enter a valid email address.")),
    password: z.string().min(8, zh ? "密码至少需要 8 个字符。" : "Use at least 8 characters."),
    confirm: z.string().min(1, zh ? "请再次输入密码。" : "Confirm your password."),
    terms: z.boolean().refine((accepted) => accepted, {
      message: zh ? "请先同意服务条款。" : "Accept the terms to continue.",
    }),
  }).refine((data) => !data.confirm || data.password === data.confirm, {
    path: ["confirm"],
    message: zh ? "两次输入的密码不一致。" : "Passwords do not match.",
  });
}

const schemas = { en: signupSchema(false), zh: signupSchema(true) };
type SignupValues = z.infer<typeof schemas.en>;

function BasicInputs({ zh }: { zh: boolean }) {
  const id = useId();
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  return (
    <FieldGroup className="gap-4">
      <Field className="gap-2">
        <FieldLabel htmlFor={id}>{zh ? "邮箱地址" : "Email address"}</FieldLabel>
        <Input id={id} type="email" placeholder="name@example.com" />
      </Field>
      <Field className="gap-2">
        <FieldLabel htmlFor={id + "-search"}>{zh ? "搜索" : "Search"}</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            ref={search}
            id={id + "-search"}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={zh ? "搜索组件…" : "Search components…"}
          />
          {query && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton onClick={() => {
                setQuery("");
                search.current?.focus();
              }}>
                {zh ? "清空" : "Clear"}
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      </Field>
    </FieldGroup>
  );
}

export default function FieldDemo() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const id = useId();
  const [mode, setMode] = useState("form");
  const [visible, setVisible] = useState(false);
  const [submitted, setSubmitted] = useState("");
  const { control, handleSubmit, reset, formState } = useForm<SignupValues>({
    resolver: zodResolver(schemas[lang]),
    defaultValues: { email: "", password: "", confirm: "", terms: false },
    mode: "onTouched",
    reValidateMode: "onChange",
  });
  const { touchedFields, isSubmitted, isSubmitting } = formState;
  const checkConfirmation = touchedFields.confirm || isSubmitted;
  const toggleLabel = visible
    ? zh ? "隐藏密码" : "Hide passwords"
    : zh ? "显示密码" : "Show passwords";

  function clear() {
    reset();
    setVisible(false);
    setSubmitted("");
  }

  return (
    <div className="flex size-full min-h-0 flex-col overflow-y-auto overscroll-contain px-1 py-4 sm:px-4">
      <div className="my-auto flex w-full max-w-sm shrink-0 flex-col gap-5 self-center rounded-3xl border border-foreground/10 bg-background p-5 shadow-sm sm:p-6">
        <GlassTabs
          role="tablist"
          aria-label={zh ? "字段示例" : "Field examples"}
          value={mode}
          onValueChange={(next) => {
            setVisible(false);
            setMode(next);
          }}
          options={[
            { value: "form", label: zh ? "表单校验" : "Validation", id: id + "-form", "aria-controls": id + "-validated" },
            { value: "input", label: zh ? "基础输入" : "Inputs", id: id + "-input", "aria-controls": id + "-basic" },
          ]}
          className="grid w-full grid-cols-2"
        />
        <div role="tabpanel" id={id + "-basic"} aria-labelledby={id + "-input"} hidden={mode !== "input"}>
          <BasicInputs zh={zh} />
        </div>
        <div role="tabpanel" id={id + "-validated"} aria-labelledby={id + "-form"} hidden={mode !== "form"}>
          {submitted ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <span className="grid size-10 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Check aria-hidden className="size-5" />
              </span>
              <div role="status" className="max-w-full">
                <p className="text-base font-semibold">{zh ? "校验通过" : "Validation passed"}</p>
                <p className="mt-1 break-all text-sm text-muted-foreground">{submitted}</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={clear}>
                {zh ? "重新填写" : "Start over"}
              </Button>
            </div>
          ) : (
            <form
              noValidate
              aria-label={zh ? "创建账号" : "Create account"}
              onSubmit={handleSubmit(({ email }) => {
                reset();
                setVisible(false);
                setSubmitted(email);
              })}
            >
              <div className="mb-5 flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <UserRoundPlus aria-hidden className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-semibold">{zh ? "创建账号" : "Create account"}</h2>
                  <p className="text-xs leading-5 text-muted-foreground">
                    {zh ? "仅在本地演示，请使用测试密码。" : "Local demo. Use a sample password."}
                  </p>
                </div>
              </div>
              <FieldGroup className="gap-4">
                <FormField
                  control={control}
                  name="email"
                  label={zh ? "邮箱地址" : "Email address"}
                  render={({ field }) => (
                    <Input {...field} type="email" autoComplete="off" placeholder="name@example.com" required />
                  )}
                />
                <FormField
                  control={control}
                  name="password"
                  rules={{ deps: checkConfirmation ? "confirm" : [] }}
                  label={zh ? "密码" : "Password"}
                  description={zh ? "至少 8 个字符。" : "Use at least 8 characters."}
                  render={({ field }) => (
                    <div className="relative">
                      <Input
                        {...field}
                        type={visible ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder={zh ? "输入测试密码" : "Enter a sample password"}
                        className="pr-10"
                        required
                      />
                      <button
                        type="button"
                        aria-label={toggleLabel}
                        title={toggleLabel}
                        onClick={() => setVisible((value) => !value)}
                        className="absolute inset-y-0 right-0 grid w-10 cursor-pointer place-items-center rounded-xl text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  )}
                />
                <FormField
                  control={control}
                  name="confirm"
                  label={zh ? "确认密码" : "Confirm password"}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type={visible ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder={zh ? "再次输入密码" : "Repeat your password"}
                      required
                    />
                  )}
                />
                <FormField
                  control={control}
                  name="terms"
                  orientation="horizontal"
                  label={zh ? "我已阅读并同意服务条款" : "I agree to the terms of service"}
                  render={({ field: { value, onChange, ...field } }) => (
                    <Checkbox
                      {...field}
                      aria-required
                      checked={value}
                      onCheckedChange={(state) => onChange(state === true)}
                    />
                  )}
                />
              </FieldGroup>
              <div className="mt-5 flex gap-2">
                <Button type="button" variant="outline" onClick={clear}>
                  {zh ? "重置" : "Reset"}
                </Button>
                <Button className="flex-1" type="submit" disabled={isSubmitting}>
                  {zh ? "创建账号" : "Create account"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
