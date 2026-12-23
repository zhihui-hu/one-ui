"use client";

import { useState } from "react";
import type { ComponentProp } from "@/lib/components";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type PropsTableProps = {
  props: ComponentProp[];
};

function formatType(prop: ComponentProp) {
  if (prop.options?.length) return prop.options.join(" | ");
  return prop.type;
}

function TruncatedCell({
  text,
  mono = false,
  className,
}: {
  text: string;
  mono?: boolean;
  className?: string;
}) {
  const [truncated, setTruncated] = useState(false);

  const checkOverflow = (event: React.MouseEvent<HTMLElement>) => {
    const el = event.currentTarget;
    setTruncated(el.scrollWidth > el.clientWidth + 1);
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          onMouseEnter={checkOverflow}
          className={cn(
            "block truncate",
            mono && "font-mono text-[11px]",
            truncated && "cursor-help",
            className,
          )}
        >
          {text}
        </span>
      </TooltipTrigger>
      {truncated && (
        <TooltipContent
          side="top"
          className={cn(
            "max-w-sm whitespace-normal break-words leading-relaxed",
            mono && "font-mono text-[11px]",
          )}
        >
          {text}
        </TooltipContent>
      )}
    </Tooltip>
  );
}

export default function PropsTable({ props }: PropsTableProps) {
  const { m } = useI18n();

  return (
    <TooltipProvider delayDuration={120}>
      <div className="relative w-full">
        <table
          data-slot="table"
          className="w-full table-fixed caption-bottom text-xs [&_[data-slot=tooltip]]:flex [&_[data-slot=tooltip]]:w-full [&_[data-slot=tooltip]]:min-w-0 [&_[data-slot=tooltip]]:max-w-full"
        >
          <TableHeader>
          <TableRow className="border-border/60 hover:bg-transparent">
            <TableHead className="h-8 w-[140px] px-2 text-[11px] font-medium uppercase text-muted-foreground sm:w-[170px]">
              {m.docs.props.prop}
            </TableHead>
            <TableHead className="h-8 w-[150px] px-2 text-[11px] font-medium uppercase text-muted-foreground sm:w-[200px]">
              {m.docs.props.type}
            </TableHead>
            <TableHead className="h-8 px-2 text-[11px] font-medium uppercase text-muted-foreground">
              {m.docs.props.description}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {props.map((prop) => {
            const typeText = formatType(prop);
            return (
              <TableRow
                key={prop.name}
                className="border-border/40 hover:bg-foreground/[0.025]"
              >
                <TableCell className="py-2 px-2">
                  <code className="inline-block max-w-full truncate rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground/85">
                    {prop.name}
                    {prop.required && (
                      <span className="text-accent-foreground">*</span>
                    )}
                  </code>
                </TableCell>
                <TableCell className="py-2 px-2">
                  <TruncatedCell
                    text={typeText}
                    mono
                    className="text-muted-foreground"
                  />
                </TableCell>
                <TableCell className="py-2 px-2">
                  <TruncatedCell
                    text={prop.description}
                    className="text-foreground/85"
                  />
                </TableCell>
              </TableRow>
            );
          })}
          </TableBody>
        </table>
      </div>
    </TooltipProvider>
  );
}
