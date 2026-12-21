"use client";

import * as React from "react";
import { FolderOpenIcon, ShieldCheckIcon } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid h-full w-full place-items-center p-6">{children}</div>
  );
}

const TAGS = Array.from({ length: 18 }, (_, i) => `v1.${i}.0`);

export const layoutDemos: Record<string, React.ComponentType> = {
  card: function CardDemo() {
    return (
      <Stage>
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Workspace Plan</CardTitle>
            <CardDescription>
              Manage billing and seat allocation.
            </CardDescription>
            <CardAction>
              <Badge variant="secondary">Pro</Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Includes unlimited registries, custom themes, and priority builds.
          </CardContent>
          <CardFooter className="justify-end gap-2">
            <Button variant="outline" size="sm">
              Cancel
            </Button>
            <Button size="sm">Upgrade</Button>
          </CardFooter>
        </Card>
      </Stage>
    );
  },

  badge: function BadgeDemo() {
    return (
      <Stage>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="ghost">Ghost</Badge>
        </div>
      </Stage>
    );
  },

  avatar: function AvatarDemo() {
    return (
      <Stage>
        <div className="flex items-center gap-6">
          <Avatar size="lg">
            <AvatarFallback>ZH</AvatarFallback>
            <AvatarBadge />
          </Avatar>
          <AvatarGroup>
            <Avatar>
              <AvatarFallback>AL</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>MK</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>SY</AvatarFallback>
            </Avatar>
            <AvatarGroupCount>+4</AvatarGroupCount>
          </AvatarGroup>
        </div>
      </Stage>
    );
  },

  separator: function SeparatorDemo() {
    return (
      <Stage>
        <div className="w-full max-w-xs">
          <div className="space-y-1">
            <h4 className="text-sm leading-none font-medium">One UI</h4>
            <p className="text-sm text-muted-foreground">
              Composable base and motion components.
            </p>
          </div>
          <Separator className="my-4" />
          <div className="flex h-5 items-center gap-4 text-sm">
            <span>Docs</span>
            <Separator orientation="vertical" />
            <span>Components</span>
            <Separator orientation="vertical" />
            <span>Registry</span>
          </div>
        </div>
      </Stage>
    );
  },

  "aspect-ratio": function AspectRatioDemo() {
    return (
      <Stage>
        <div className="w-full max-w-sm">
          <AspectRatio
            ratio={16 / 9}
            className="rounded-xl border border-border bg-gradient-to-br from-primary/15 via-accent to-muted"
          >
            <div className="grid size-full place-items-center text-sm font-medium text-foreground">
              16 : 9
            </div>
          </AspectRatio>
        </div>
      </Stage>
    );
  },

  "scroll-area": function ScrollAreaDemo() {
    return (
      <Stage>
        <ScrollArea className="h-56 w-52 rounded-md border border-border">
          <div className="p-4">
            <h4 className="mb-3 text-sm leading-none font-medium">Releases</h4>
            {TAGS.map((tag) => (
              <React.Fragment key={tag}>
                <div className="text-sm">{tag}</div>
                <Separator className="my-2" />
              </React.Fragment>
            ))}
          </div>
        </ScrollArea>
      </Stage>
    );
  },

  table: function TableDemo() {
    const rows = [
      { id: "INV-001", status: "Paid", amount: "$250.00" },
      { id: "INV-002", status: "Pending", amount: "$150.00" },
      { id: "INV-003", status: "Paid", amount: "$350.00" },
    ];
    return (
      <Stage>
        <div className="w-full max-w-md">
          <Table>
            <TableCaption>Recent invoices</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.id}</TableCell>
                  <TableCell>{row.status}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.amount}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Stage>
    );
  },

  kbd: function KbdDemo() {
    return (
      <Stage>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
          <KbdGroup>
            <Kbd>Shift</Kbd>
            <Kbd>⌥</Kbd>
            <Kbd>F</Kbd>
          </KbdGroup>
          <Kbd>Esc</Kbd>
        </div>
      </Stage>
    );
  },

  empty: function EmptyDemo() {
    return (
      <Stage>
        <Empty className="max-w-sm border border-border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderOpenIcon />
            </EmptyMedia>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>
              Start a new project to organize components and previews.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm">Create Project</Button>
          </EmptyContent>
        </Empty>
      </Stage>
    );
  },

  item: function ItemDemo() {
    return (
      <Stage>
        <ItemGroup className="w-full max-w-md rounded-lg border border-border">
          <Item>
            <ItemMedia variant="icon">
              <ShieldCheckIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Two-factor authentication</ItemTitle>
              <ItemDescription>
                Add an extra verification step on sign-in.
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button variant="outline" size="sm">
                Enable
              </Button>
            </ItemActions>
          </Item>
          <ItemSeparator />
          <Item>
            <ItemContent>
              <ItemTitle>Recovery codes</ItemTitle>
              <ItemDescription>
                Store backup codes in a safe place.
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button variant="ghost" size="sm">
                View
              </Button>
            </ItemActions>
          </Item>
        </ItemGroup>
      </Stage>
    );
  },

  skeleton: function SkeletonDemo() {
    return (
      <Stage>
        <div className="flex items-center gap-4">
          <Skeleton className="size-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
      </Stage>
    );
  },
};
