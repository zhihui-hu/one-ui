"use client";

import * as React from "react";
import { FolderOpenIcon, ShieldCheckIcon } from "lucide-react";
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
  CardMedia,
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
        <div className="grid w-full max-w-3xl grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          <Card className="w-full">
            <CardMedia className="h-44">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://picsum.photos/600/400?random=1"
                alt="Editorial card cover"
                className="size-full object-cover"
              />
              <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                <span className="rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                  Editorial Pick
                </span>
                <span className="rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                  4.9 ★
                </span>
              </div>
            </CardMedia>
            <CardHeader>
              <CardTitle className="text-base">Torres del Paine</CardTitle>
              <CardDescription>Patagonia, Chile · 4-day trek</CardDescription>
              <CardAction>
                <Badge variant="secondary">Featured</Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Granite towers, turquoise glacial lakes, and golden-hour ridges
                linked by well-marked alpine trails.
              </p>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary">Glaciers</Badge>
                <Badge variant="secondary">Golden Hour</Badge>
                <Badge variant="outline">18 km</Badge>
              </div>
            </CardContent>
            <CardFooter className="mt-auto justify-between gap-2 border-t border-border/60 pt-4">
              <Button variant="ghost" size="sm">
                Share
              </Button>
              <Button size="sm">Explore Route</Button>
            </CardFooter>
          </Card>

          <div className="relative flex min-h-[380px] items-end overflow-hidden rounded-[28px] p-4 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://picsum.photos/600/800?random=2"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 size-full scale-105 object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10"
            />
            <Card variant="glass" className="w-full">
              <CardHeader>
                <CardTitle className="text-base">Golden Hour Pass</CardTitle>
                <CardDescription className="text-foreground/75">
                  Mirador Base · 2,480 m elevation
                </CardDescription>
                <CardAction>
                  <Badge variant="secondary">Liquid Glass</Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <p className="text-sm leading-relaxed text-foreground/80">
                  Translucent squircle glass floats directly over photography
                  while keeping labels, tags, and actions crisp.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="secondary">Clear Sky</Badge>
                  <Badge variant="secondary">6°C</Badge>
                  <Badge variant="secondary">12 km/h</Badge>
                </div>
              </CardContent>
              <CardFooter className="justify-end gap-2">
                <Button variant="outline" size="sm">
                  Save
                </Button>
                <Button size="sm">View Guide</Button>
              </CardFooter>
            </Card>
          </div>
        </div>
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
