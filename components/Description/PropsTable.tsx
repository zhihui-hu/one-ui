"use client";

import { Fragment } from "react";
import type { ComponentProp } from "@/lib/components";
import { useI18n } from "@/components/i18n/I18nProvider";

type PropsTableProps = {
  props: ComponentProp[];
};

// "a" | "b" unions read better as one option per line,
// but leave object/generic types alone — their | isn't top-level
function typeLines(prop: ComponentProp) {
  if (prop.options) return prop.options;
  if (/[{<(]/.test(prop.type)) return [prop.type];
  return prop.type.split(/\s\|\s/);
}

export default function PropsTable({ props }: PropsTableProps) {
  const { m } = useI18n();
  return (
    <div className="grid min-w-0 grid-cols-1 [overflow-wrap:anywhere] md:grid-cols-[fit-content(12rem)_fit-content(10rem)_minmax(0,1fr)]">
      {[m.docs.props.prop, m.docs.props.type, m.docs.props.description].map(
        (label) => (
          <div
            key={label}
            className="hidden border-b border-border/50 px-1 pb-2.5 pr-4 text-[10px] font-medium uppercase tracking-wider text-foreground/45 md:block"
          >
            {label}
          </div>
        ),
      )}

      {props.map((prop) => (
        <Fragment key={prop.name}>
          <div className="min-w-0 pt-4 md:border-b md:border-border/40 md:py-4 md:pl-1 md:pr-4">
            <code className="inline-block max-w-full rounded-md bg-muted px-2 py-1 font-mono text-xs text-foreground/75">
              {prop.name}
              {prop.required && <span className="text-accent-foreground">*</span>}
            </code>
          </div>

          <div className="flex min-w-0 flex-col gap-1 pt-2 md:border-b md:border-border/40 md:pb-4 md:pt-5 md:pr-4">
            {typeLines(prop).map((value) => (
              <code
                key={value}
                className="font-mono text-xs leading-relaxed text-foreground/55"
              >
                {value}
              </code>
            ))}
          </div>

          <div className="min-w-0 border-b border-border/40 pb-4 pt-1 md:px-1 md:py-4">
            <p className="pt-0.5 text-sm leading-relaxed text-foreground/90">
              {prop.description}
            </p>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
