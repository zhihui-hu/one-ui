"use client";

import { ArrowUpRight } from "lucide-react";
import {
  type ComponentItem,
  CONTACT_EMAIL,
  REGISTRY_HOMEPAGE,
} from "@/lib/components";
import { format } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import CopyButton from "../CopyButton";
import Tooltip from "../Tooltip";
import PanelCode from "./PanelCode";
import InstallCommand from "./InstallCommand";
import DependencyPill from "./DependencyPill";
import PropsTable from "./PropsTable";
import { MailIcon } from "./icons";
import { useI18n } from "@/components/i18n/I18nProvider";

type DescriptionContentProps = {
  item?: ComponentItem;
  showSourceHint?: boolean;
  className?: string;
};

function SectionLabel({
  as: Tag = "p",
  children,
}: {
  as?: "p" | "h1" | "h2";
  children: React.ReactNode;
}) {
  return (
    <Tag className="text-xs font-medium uppercase tracking-normal text-foreground/40">
      {children}
    </Tag>
  );
}

export default function DescriptionContent({
  item,
  showSourceHint = true,
  className,
}: DescriptionContentProps) {
  const { m } = useI18n();
  return (
    <div className={cn("flex flex-col gap-12 text-left", className)}>
      <div className="flex flex-col gap-4">
        <SectionLabel as="h1">{item?.name ?? m.docs.component}</SectionLabel>
        <p className="text-2xl font-semibold leading-relaxed font-sans text-foreground/90">
          {item?.description ?? m.docs.unavailable}
        </p>
      </div>

      {item?.dependencies && item.dependencies.length > 0 && (
        <div className="flex flex-col gap-3">
          <SectionLabel as="h2">{m.docs.sections.dependencies}</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {item.dependencies.map((dep) => (
              <DependencyPill key={dep.name} name={dep.name} icon={dep.icon} />
            ))}
          </div>
        </div>
      )}

      {item?.interaction && (
        <div className="flex flex-col gap-3">
          <SectionLabel as="h2">{m.docs.sections.interaction}</SectionLabel>
          <p className="text-sm leading-relaxed text-foreground/70">
            {item.interaction}
          </p>
        </div>
      )}

      {item?.props && item.props.length > 0 && (
        <div className="flex flex-col gap-3">
          <SectionLabel as="h2">{m.docs.sections.props}</SectionLabel>
          <p className="-mt-1 text-sm leading-relaxed text-foreground/70">
            {m.docs.propsHint}
          </p>
          <PropsTable props={item.props} />
        </div>
      )}

      {item?.registry && (
        <div className="flex flex-col gap-3">
          <SectionLabel as="h2">{m.docs.sections.installation}</SectionLabel>
          <InstallCommand item={item} />
        </div>
      )}

      {item?.usage && (
        <div className="flex flex-col gap-3">
          <SectionLabel as="h2">{m.docs.sections.usage}</SectionLabel>
          <PanelCode code={item.usage} className="rounded-lg p-4" />
        </div>
      )}

      {item?.registry && showSourceHint && (
        <div className="flex flex-col gap-3">
          <SectionLabel as="h2">{m.docs.sections.source}</SectionLabel>
          <p className="text-sm leading-relaxed text-foreground/70">
            {m.docs.panel.sourceHint}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <SectionLabel as="h2">{m.docs.sections.keepInMind}</SectionLabel>
        <p className="text-sm leading-relaxed text-foreground/70">
          {m.docs.panel.keepInMind}
        </p>
      </div>

      {item?.credits && item.credits.length > 0 && (
        <div className="flex flex-col gap-3">
          <SectionLabel as="h2">{m.docs.sections.credits}</SectionLabel>

          <ul className="flex flex-col gap-2 text-sm leading-relaxed text-foreground/70">
            {item.credits.map((credit) => (
              <li key={credit} className="flex gap-2">
                <span className="text-foreground/40">•</span>
                <span>{credit}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <SectionLabel as="h2">{m.docs.sections.contact}</SectionLabel>
        <p className="text-sm leading-relaxed text-foreground/70">
          {m.docs.panel.contactNote}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`${REGISTRY_HOMEPAGE}/issues`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="size-3.5 shrink-0"
            >
              <path d="M12 1.5A10.5 10.5 0 0 0 8.68 21.96c.52.1.72-.22.72-.5v-1.92c-2.94.64-3.56-1.25-3.56-1.25-.48-1.22-1.17-1.54-1.17-1.54-.96-.66.07-.65.07-.65 1.06.07 1.62 1.09 1.62 1.09.94 1.61 2.47 1.15 3.07.88.1-.68.37-1.15.67-1.41-2.35-.27-4.82-1.18-4.82-5.23 0-1.15.41-2.1 1.09-2.84-.11-.27-.47-1.35.1-2.81 0 0 .89-.28 2.9 1.08a10.1 10.1 0 0 1 5.28 0c2.01-1.36 2.9-1.08 2.9-1.08.58 1.46.21 2.54.1 2.81.68.74 1.09 1.69 1.09 2.84 0 4.06-2.48 4.96-4.84 5.22.38.33.72.97.72 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 12 1.5Z" />
            </svg>
            <span>GitHub Issues</span>
            <ArrowUpRight aria-hidden className="size-3.5 opacity-60" />
          </a>

          <Tooltip label={format(m.docs.copyEmail, { email: CONTACT_EMAIL })} align="start">
            <CopyButton
              value={CONTACT_EMAIL}
              label={format(m.docs.copyEmail, { email: CONTACT_EMAIL })}
              title=""
              idleIcon={<MailIcon />}
              iconClassName="size-3.5"
              className="h-8 gap-1.5 rounded-full border border-border bg-muted/60 px-3 text-xs font-medium text-foreground/80 hover:bg-muted hover:text-foreground"
            >
              <span>{CONTACT_EMAIL}</span>
            </CopyButton>
          </Tooltip>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <SectionLabel as="h2">{m.docs.sections.license}</SectionLabel>
        <ul className="flex flex-col gap-2 text-sm leading-relaxed text-foreground/70">
          {m.docs.panel.license.map((line) => (
            <li key={line} className="flex gap-2">
              <span className="text-foreground/40">•</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
