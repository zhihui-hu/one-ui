"use client";

import { IceCreamCone } from "lucide-react";
import { Flowchart } from "@/components/ui/flowchart";
import type { Locale } from "@/lib/i18n/config";

export default function FlowchartDemo({ lang }: { lang: Locale }) {
  const zh = lang === "zh";
  const fields = [
    {
      id: "flavor",
      label: zh ? "口味" : "flavor",
      values: zh
        ? ["开心果", "香草", "黑巧克力", "草莓"]
        : ["Pistachio", "Vanilla", "Dark chocolate", "Strawberry"],
    },
    {
      id: "topping",
      label: zh ? "配料" : "topping",
      values: zh
        ? ["海盐焦糖黄油曲奇碎", "彩糖", "杏仁片", "巧克力酱"]
        : ["Salted caramel cookie crumble", "Sprinkles", "Almonds", "Fudge"],
    },
    {
      id: "size",
      label: zh ? "规格" : "size",
      values: zh ? ["单球", "双球", "三球"] : ["Single scoop", "Double scoop", "Triple scoop"],
    },
  ];

  return (
    <Flowchart
      key={lang}
      lang={lang}
      aria-label={zh ? "冰淇淋订单处理流程" : "Ice cream order workflow"}
      trigger={{
        title: zh ? "收到新订单" : "New order received",
        description: zh ? "顾客下单后自动触发" : "Runs when a customer places an order",
        source: zh ? "订单" : "order",
        icon: <IceCreamCone />,
      }}
      fields={fields}
      defaultValue={fields.slice(0, 2).map(({ id, values }) => ({
        field: id,
        value: values[0],
      }))}
    />
  );
}
