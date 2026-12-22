"use client";

import { useId, useMemo, useState } from "react";
import CodeBlock from "@/components/ui/code-block";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { LOGOS } from "@/components/logos";
import McpCode from "@/components/mcp/McpCode";
import McpText from "@/components/mcp/McpText";
import { MCP_CLIENTS, type McpClient } from "@/lib/mcp";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function McpClients() {
  const { m } = useI18n();
  const id = useId();
  const [active, setActive] = useState<McpClient["id"]>(MCP_CLIENTS[0].id);
  const current =
    MCP_CLIENTS.find((client) => client.id === active) ?? MCP_CLIENTS[0];

  const options = useMemo<readonly GlassTabOption<McpClient["id"]>[]>(
    () =>
      MCP_CLIENTS.map((client) => {
        const Logo = LOGOS[client.logo];
        return {
          id: `${id}-${client.id}`,
          "aria-controls": id,
          value: client.id,
          label: client.label,
          icon: <Logo className="size-3.5" />,
        };
      }),
    [id],
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="no-scrollbar max-w-full overflow-x-auto py-1">
        <GlassTabs
          role="tablist"
          aria-label={m.mcp.steps.connect.heading}
          size="sm"
          options={options}
          value={active}
          onValueChange={setActive}
          className="w-fit max-w-none"
        />
      </div>

      <div id={id} role="tabpanel" aria-labelledby={`${id}-${active}`} tabIndex={0} className="flex flex-col gap-3">
        <McpText>{m.mcp.clients[current.id]}</McpText>
        {current.command ? <McpCode value={current.command} /> : null}
        {current.config ? (
          <CodeBlock
            code={current.config}
            language="toml"
            showFrame={false}
            showLineNumbers={false}
            className="rounded-lg bg-muted p-3"
          />
        ) : null}
      </div>
    </div>
  );
}
