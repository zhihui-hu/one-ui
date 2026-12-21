"use client";

import * as React from "react";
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
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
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
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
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
    return (
      <Stage>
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
                <Button>Save changes</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Stage>
    );
  },

  "alert-dialog": function AlertDialogDemo() {
    return (
      <Stage>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline">Delete Workspace</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete workspace?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone and will remove all saved settings.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction>Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Stage>
    );
  },

  sheet: function SheetDemo() {
    return (
      <Stage>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline">Open Sheet</Button>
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
      </Stage>
    );
  },

  drawer: function DrawerDemo() {
    return (
      <Stage>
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
      </Stage>
    );
  },

  popover: function PopoverDemo() {
    return (
      <Stage>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Dimensions</Button>
          </PopoverTrigger>
          <PopoverContent className="w-64">
            <div className="grid gap-3">
              <div className="space-y-1">
                <h4 className="text-sm leading-none font-medium">Dimensions</h4>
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
      </Stage>
    );
  },

  tooltip: function TooltipDemo() {
    return (
      <Stage>
        <TooltipProvider delayDuration={100}>
          <div className="flex items-center gap-3">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline">Hover me</Button>
              </TooltipTrigger>
              <TooltipContent>Add to library</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="secondary">Bottom</Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Shortcut: ⌘K</TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      </Stage>
    );
  },

  "hover-card": function HoverCardDemo() {
    return (
      <Stage>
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

  "context-menu": function ContextMenuDemo() {
    const [pinned, setPinned] = React.useState(true);
    return (
      <Stage>
        <ContextMenu>
          <ContextMenuTrigger className="flex h-32 w-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground select-none">
            Right click here
          </ContextMenuTrigger>
          <ContextMenuContent className="w-48">
            <ContextMenuItem>
              Copy link
              <ContextMenuShortcut>⌘C</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuCheckboxItem
              checked={pinned}
              onCheckedChange={setPinned}
            >
              Pin item
            </ContextMenuCheckboxItem>
            <ContextMenuSeparator />
            <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </Stage>
    );
  },
};
