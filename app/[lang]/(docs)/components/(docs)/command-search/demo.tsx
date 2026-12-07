"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/i18n/I18nProvider";
import { CommandSearch, type CommandSearchItem } from "@/components/ui/command-search";
import { rankCommandMatches } from "@/lib/command-search";
import { localizeComponent, registryComponent } from "@/lib/components";
import { registryItemUrl } from "@/lib/site";

export default function Demo() {
  const { m, href } = useI18n();
  const router = useRouter();
  const t = m.demos.interactionkit.command;
  const [status, setStatus] = useState("");
  const pages = [
    { id: "home", label: m.common.nav.home, href: "/" },
    { id: "components", label: m.common.nav.components, href: "/components" },
    { id: "mcp", label: "MCP", href: "/mcp" },
  ];

  async function search(query: string, signal: AbortSignal) {
    const response = await fetch("/r/registry.json", { signal });
    if (!response.ok) throw new Error("Registry request failed");
    const registry = (await response.json()) as { items: { name: string }[] };
    const items = registry.items.flatMap(({ name }) => {
      const entry = registryComponent(name);
      if (!entry) return [];
      const localized = localizeComponent(entry, m.components);
      return [{
        id: `component:${name}`,
        label: localized.name,
        description: localized.description,
        keywords: [name, entry.name],
      }];
    });

    return [{
      id: "registry",
      label: t.components,
      items: rankCommandMatches(
        items,
        query,
        (item) => item.label,
        (item) => [item.label, item.description, ...item.keywords].join(" "),
      ).slice(0, 8),
    }];
  }

  async function select(item: CommandSearchItem) {
    if (item.id === "copy") {
      try {
        await navigator.clipboard.writeText(`npx shadcn@latest add ${registryItemUrl("command-search")}`);
        setStatus(t.copied);
      } catch {
        setStatus(t.copyFailed);
      }
      return;
    }

    const path = item.id.startsWith("component:")
      ? registryComponent(item.id.slice("component:".length))?.href
      : pages.find((page) => page.id === item.id)?.href;
    if (path) router.push(href(path));
  }

  return (
    <div className="flex h-full justify-center px-4 pt-[clamp(3rem,18vh,9rem)] sm:px-6">
      <div className="w-full max-w-md">
        <CommandSearch
          label={t.label}
          placeholder={t.placeholder}
          groups={[
            { id: "pages", label: t.pages, items: pages },
            { id: "actions", label: t.actions, items: [{ id: "copy", label: t.copy }] },
          ]}
          labels={t.labels}
          search={search}
          onSelect={select}
        />
        <p role="status" className="mt-3 text-center text-sm text-muted-foreground">
          {status}
        </p>
      </div>
    </div>
  );
}
