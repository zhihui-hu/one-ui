"use client";

import * as React from "react";
import {
  AlertCircleIcon,
  BoldIcon,
  ChevronsUpDownIcon,
  InfoIcon,
  ItalicIcon,
  UnderlineIcon,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid h-full w-full place-items-center p-6">{children}</div>
  );
}

export const feedbackDemos: Record<string, React.ComponentType> = {
  alert: function AlertDemo() {
    return (
      <Stage>
        <div className="grid w-full max-w-md gap-3">
          <Alert>
            <InfoIcon />
            <AlertTitle>Heads up</AlertTitle>
            <AlertDescription>
              You can install any component directly through the registry.
            </AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertTitle>Connection lost</AlertTitle>
            <AlertDescription>
              Check your network and try again.
            </AlertDescription>
          </Alert>
        </div>
      </Stage>
    );
  },

  progress: function ProgressDemo() {
    const [value, setValue] = React.useState(64);
    return (
      <Stage>
        <div className="grid w-full max-w-xs gap-4">
          <Progress value={value} />
          <div className="flex justify-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setValue((v) => Math.max(0, v - 16))}
            >
              -16%
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setValue((v) => Math.min(100, v + 16))}
            >
              +16%
            </Button>
          </div>
        </div>
      </Stage>
    );
  },

  spinner: function SpinnerDemo() {
    return (
      <Stage>
        <div className="flex items-center gap-4">
          <Spinner className="size-4" />
          <Spinner className="size-6 text-primary" />
          <Button disabled variant="outline">
            <Spinner />
            Loading
          </Button>
        </div>
      </Stage>
    );
  },

  accordion: function AccordionDemo() {
    return (
      <Stage>
        <Accordion
          type="single"
          collapsible
          defaultValue="item-1"
          className="w-full max-w-md"
        >
          <AccordionItem value="item-1">
            <AccordionTrigger>Is it accessible?</AccordionTrigger>
            <AccordionContent>
              Yes. It uses native button triggers and region landmarks.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>Does it support dark mode?</AccordionTrigger>
            <AccordionContent>
              Yes. Every token follows the active light or dark theme variables.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Stage>
    );
  },

  collapsible: function CollapsibleDemo() {
    const [open, setOpen] = React.useState(false);
    return (
      <Stage>
        <Collapsible
          open={open}
          onOpenChange={setOpen}
          className="w-full max-w-xs space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">3 starred repositories</span>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Toggle list">
                <ChevronsUpDownIcon />
              </Button>
            </CollapsibleTrigger>
          </div>
          <div className="rounded-md border border-border px-3 py-2 font-mono text-xs">
            zhihui-hu/one-ui
          </div>
          <CollapsibleContent className="space-y-2">
            <div className="rounded-md border border-border px-3 py-2 font-mono text-xs">
              zhihui-hu/one-ip
            </div>
            <div className="rounded-md border border-border px-3 py-2 font-mono text-xs">
              zhihui-hu/one-file
            </div>
          </CollapsibleContent>
        </Collapsible>
      </Stage>
    );
  },

  tabs: function TabsDemo() {
    return (
      <Stage>
        <Tabs defaultValue="account" className="w-full max-w-sm">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>
          <TabsContent
            value="account"
            className="rounded-md border border-border p-4 text-sm text-muted-foreground"
          >
            Update your display name and email preferences.
          </TabsContent>
          <TabsContent
            value="security"
            className="rounded-md border border-border p-4 text-sm text-muted-foreground"
          >
            Rotate API tokens and manage active sessions.
          </TabsContent>
        </Tabs>
      </Stage>
    );
  },

  breadcrumb: function BreadcrumbDemo() {
    return (
      <Stage>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#home">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbEllipsis />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#components">Components</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Stage>
    );
  },

  pagination: function PaginationDemo() {
    const [page, setPage] = React.useState(2);
    return (
      <Stage>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#prev"
                onClick={(e) => {
                  e.preventDefault();
                  setPage((p) => Math.max(1, p - 1));
                }}
              />
            </PaginationItem>
            {[1, 2, 3].map((n) => (
              <PaginationItem key={n}>
                <PaginationLink
                  href={`#page-${n}`}
                  isActive={page === n}
                  onClick={(e) => {
                    e.preventDefault();
                    setPage(n);
                  }}
                >
                  {n}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#next"
                onClick={(e) => {
                  e.preventDefault();
                  setPage((p) => Math.min(3, p + 1));
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </Stage>
    );
  },

  toggle: function ToggleDemo() {
    return (
      <Stage>
        <div className="flex items-center gap-3">
          <Toggle aria-label="Toggle bold">
            <BoldIcon />
          </Toggle>
          <Toggle variant="outline" defaultPressed aria-label="Toggle italic">
            <ItalicIcon />
            Italic
          </Toggle>
        </div>
      </Stage>
    );
  },

  "toggle-group": function ToggleGroupDemo() {
    return (
      <Stage>
        <ToggleGroup
          type="multiple"
          defaultValue={["bold"]}
          variant="outline"
        >
          <ToggleGroupItem value="bold" aria-label="Bold">
            <BoldIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic">
            <ItalicIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline">
            <UnderlineIcon />
          </ToggleGroupItem>
        </ToggleGroup>
      </Stage>
    );
  },
};
