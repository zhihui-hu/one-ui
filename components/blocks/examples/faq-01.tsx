"use client";

import * as React from "react";
import { Check, Mail } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function FaqBlock({ isZh = false }: { isZh?: boolean }) {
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
