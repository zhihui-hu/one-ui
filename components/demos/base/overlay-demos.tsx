"use client";

import * as React from "react";
import { AlignCenter, AlignLeft, AlignRight, AlignJustify } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid h-full w-full place-items-center p-6">{children}</div>
  );
}

export const overlayDemos: Record<string, React.ComponentType> = {
  dialog: function DialogDemo() {
    const [lastAction, setLastAction] = React.useState<string | null>(null);

    return (
      <Stage>
        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Edit Profile</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit profile</DialogTitle>
                  <DialogDescription>
                    Make changes to your profile here. Click save when done.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-3 py-2">
                  <div className="grid gap-1.5">
                    <Label htmlFor="dialog-name">Name</Label>
                    <Input id="dialog-name" defaultValue="Zhihui Hu" />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button onClick={() => setLastAction("Save changes")}>
                      Save changes
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="secondary">Glass Alert</Button>
              </AlertDialogTrigger>
              <AlertDialogContent variant="glass">
                <AlertDialogHeader>
                  <AlertDialogTitle>Save Changes?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Your edits will sync across all connected devices.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setLastAction("Cancel")}>
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    preferred
                    onClick={() => setLastAction("Save")}
                  >
                    Save
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">Delete</Button>
              </AlertDialogTrigger>
              <AlertDialogContent variant="glass">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Workspace?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This removes all saved components and settings from this
                    device.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter layout="stacked">
                  <AlertDialogAction
                    intent="destructive"
                    onClick={() => setLastAction("Delete")}
                  >
                    Delete
                  </AlertDialogAction>
                  <AlertDialogAction
                    preferred
                    onClick={() => setLastAction("Archive Instead")}
                  >
                    Archive Instead
                  </AlertDialogAction>
                  <AlertDialogCancel onClick={() => setLastAction("Cancel")}>
                    Cancel
                  </AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          {lastAction ? (
            <p className="text-xs text-muted-foreground">
              Last action: <span className="font-medium text-foreground">{lastAction}</span>
            </p>
          ) : null}
        </div>
      </Stage>
    );
  },

  drawer: function DrawerDemo() {
    return (
      <Stage>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Drawer>
            <DrawerTrigger asChild>
              <Button variant="outline">Open Drawer</Button>
            </DrawerTrigger>
            <DrawerContent>
              <div className="mx-auto w-full max-w-sm">
                <DrawerHeader>
                  <DrawerTitle>Daily Target</DrawerTitle>
                  <DrawerDescription>
                    Drag the handle down or tap close to dismiss.
                  </DrawerDescription>
                </DrawerHeader>
                <DrawerFooter>
                  <DrawerClose asChild>
                    <Button>Done</Button>
                  </DrawerClose>
                  <DrawerClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DrawerClose>
                </DrawerFooter>
              </div>
            </DrawerContent>
          </Drawer>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="secondary">Open Sheet</Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Quick Settings</SheetTitle>
                <SheetDescription>
                  Adjust workspace preferences from the side panel.
                </SheetDescription>
              </SheetHeader>
              <div className="grid gap-3 px-4">
                <Label htmlFor="sheet-name">Workspace</Label>
                <Input id="sheet-name" defaultValue="One UI" />
              </div>
              <SheetFooter>
                <SheetClose asChild>
                  <Button>Save</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </Stage>
    );
  },

  popover: function PopoverDemo() {
    return (
      <Stage>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">Dimensions</Button>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="grid gap-3">
                <div className="space-y-1">
                  <h4 className="text-sm leading-none font-medium">
                    Dimensions
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Set the width and height of the layer.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input defaultValue="320px" aria-label="Width" />
                  <Input defaultValue="180px" aria-label="Height" />
                </div>
              </div>
            </PopoverContent>
          </Popover>
          <HoverCard openDelay={120}>
            <HoverCardTrigger
              href="#one-ui"
              onClick={(e) => e.preventDefault()}
              className="text-sm font-medium underline underline-offset-4"
            >
              @one-ui
            </HoverCardTrigger>
            <HoverCardContent>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold">One UI</h4>
                <p className="text-xs text-muted-foreground">
                  Base primitives and motion components built with Tailwind CSS.
                </p>
              </div>
            </HoverCardContent>
          </HoverCard>
        </div>
      </Stage>
    );
  },

  tooltip: function TooltipDemo() {
    const { lang } = useI18n();
    const zh = lang === "zh";
    const [selected, setSelected] = React.useState(0);
    const tools = [
      { icon: AlignLeft, label: zh ? "左对齐" : "Align left" },
      { icon: AlignCenter, label: zh ? "居中" : "Center" },
      { icon: AlignRight, label: zh ? "右对齐" : "Align right" },
      { icon: AlignJustify, label: zh ? "两端对齐" : "Justify" },
    ];
    return (
      <Stage>
        <div className="flex flex-col items-center gap-6 py-8">
          <TooltipProvider delayDuration={100}>
            <div role="group" aria-label={zh ? "文本对齐" : "Text alignment"} className="flex gap-1 rounded-2xl border border-border bg-card p-1 shadow-sm">
              {tools.map(({ icon: Icon, label }, index) => (
                <Tooltip key={label}>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="icon"
                      variant={selected === index ? "secondary" : "ghost"}
                      aria-label={label}
                      aria-pressed={selected === index}
                      onClick={() => setSelected(index)}
                    >
                      <Icon />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{label}</TooltipContent>
                </Tooltip>
              ))}
            </div>
          </TooltipProvider>
          <div aria-hidden className="flex w-40 flex-col gap-1.5">
            {[88, 74, 96, 61].map((length, index) => {
              const width = selected === 3 && index !== 3 ? 100 : length;
              return (
                <span
                  key={length}
                  className="h-1 rounded-full bg-foreground/20 motion-safe:transition-[margin,width] motion-safe:duration-200"
                  style={{
                    width: width + "%",
                    marginLeft: (100 - width) * (selected === 1 ? 0.5 : selected === 2 ? 1 : 0) + "%",
                  }}
                />
              );
            })}
          </div>
        </div>
      </Stage>
    );
  },

  "dropdown-menu": function DropdownMenuDemo() {
    const [showGrid, setShowGrid] = React.useState(true);
    return (
      <Stage>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-48">
            <DropdownMenuLabel>Workspace</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              Profile
              <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuCheckboxItem
              checked={showGrid}
              onCheckedChange={setShowGrid}
            >
              Show grid
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Stage>
    );
  },
};
