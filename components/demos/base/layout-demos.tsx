"use client";

import * as React from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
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
    <div className="grid size-full grid-cols-1 place-items-center p-3 md:p-6">{children}</div>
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
        <div className="@container w-full max-w-xs">
          <div className="space-y-1">
            <h4 className="font-runde text-base font-semibold">One UI</h4>
            <p className="text-sm text-muted-foreground">
              Composable base and motion components.
            </p>
          </div>
          <Separator className="my-4 bg-foreground/20" />
          <div className="flex h-5 items-center gap-2 text-xs @[16rem]:gap-4 @[16rem]:text-sm">
            <span>Docs</span>
            <Separator orientation="vertical" className="bg-foreground/20" />
            <span>Components</span>
            <Separator orientation="vertical" className="bg-foreground/20" />
            <span>Registry</span>
          </div>
        </div>
      </Stage>
    );
  },

  "scroll-area": function ScrollAreaDemo() {
    return (
      <Stage>
        <ScrollArea className="h-56 w-full max-w-52">
          <div className="p-1">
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
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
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
        <Empty className="w-full max-w-sm gap-4 p-0 md:p-0">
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
        <ItemGroup className="w-full max-w-md">
          <Item className="px-0 pt-0">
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
          <Item className="px-0 pb-0">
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
    const { lang } = useI18n();
    const zh = lang === "zh";
    const [loading, setLoading] = React.useState(true);
    return (
      <Stage>
        <div className="flex w-full max-w-64 flex-col gap-5">
          <Skeleton
            loading={loading}
            fallback={
              <div className="flex items-center gap-3">
                <Skeleton className="size-12 shrink-0 rounded-full bg-foreground/15" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-4/5 bg-foreground/15" />
                  <Skeleton className="h-3 w-3/5 bg-foreground/15" />
                </div>
              </div>
            }
          >
            <div className="flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-300">
                <FolderOpenIcon aria-hidden className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{zh ? "设计资源" : "Design assets"}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {zh ? "18 个文件 · 刚刚更新" : "18 files · Updated just now"}
                </p>
              </div>
            </div>
          </Skeleton>
          <Button type="button" size="sm" variant="outline" onClick={() => setLoading(!loading)}>
            {loading ? (zh ? "显示内容" : "Reveal content") : (zh ? "显示骨架屏" : "Show skeleton")}
          </Button>
        </div>
      </Stage>
    );
  },
};
