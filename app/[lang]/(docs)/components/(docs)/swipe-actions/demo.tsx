"use client";

import { useState } from "react";
import { Archive, Mail, MailOpen, Pin, RotateCcw, Trash2 } from "lucide-react";
import { SwipeActions } from "@/components/ui/swipe-actions";
import { cn } from "@/lib/utils";

type MessageItem = {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  time: string;
  unread: boolean;
  pinned: boolean;
};

const INITIAL_MESSAGES: MessageItem[] = [
  {
    id: "1",
    sender: "Maya Lin",
    subject: "Design review notes",
    preview: "Shared the updated spring curves and mobile spacing specs.",
    time: "9:41 AM",
    unread: true,
    pinned: false,
  },
  {
    id: "2",
    sender: "Airlines",
    subject: "Boarding pass ready",
    preview: "Check-in is open for flight NH 802. Seat 14A confirmed.",
    time: "8:15 AM",
    unread: true,
    pinned: true,
  },
  {
    id: "3",
    sender: "Alex Rivera",
    subject: "Weekend hike plan",
    preview: "Trailhead parking fills up early, meeting at 7:30 by the gate.",
    time: "Yesterday",
    unread: false,
    pinned: false,
  },
  {
    id: "4",
    sender: "Billing",
    subject: "April statement available",
    preview: "Your monthly cloud invoice is ready to view in the portal.",
    time: "Mon",
    unread: false,
    pinned: false,
  },
];

export default function Demo() {
  const [messages, setMessages] = useState<MessageItem[]>(INITIAL_MESSAGES);
  const [lastAction, setLastAction] = useState<string>(
    "Swipe a row left or right, or drag past halfway for a full-swipe action.",
  );

  const togglePin = (id: string) => {
    setMessages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        setLastAction(`${target.pinned ? "Unpinned" : "Pinned"}: ${target.subject}`);
      }
      return prev
        .map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item))
        .sort((a, b) => Number(b.pinned) - Number(a.pinned));
    });
  };

  const toggleRead = (id: string) => {
    setMessages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        setLastAction(
          `${target.unread ? "Marked read" : "Marked unread"}: ${target.subject}`,
        );
      }
      return prev.map((item) =>
        item.id === id ? { ...item, unread: !item.unread } : item,
      );
    });
  };

  const removeItem = (id: string, verb: "Archived" | "Deleted") => {
    setMessages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        setLastAction(`${verb}: ${target.subject}`);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleReset = () => {
    setMessages(INITIAL_MESSAGES);
    setLastAction("List reset.");
  };

  return (
    <div className="grid h-full place-items-center px-4 py-6">
      <div className="flex w-full max-w-md flex-col gap-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <p className="truncate text-xs text-muted-foreground" role="status">
            {lastAction}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3" />
            Reset list
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <p className="text-sm font-medium text-foreground">Inbox is clear</p>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-primary hover:underline"
              >
                Restore sample messages
              </button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {messages.map((item) => (
                <SwipeActions
                  key={item.id}
                  leadingActions={[
                    {
                      id: "pin",
                      label: item.pinned ? "Unpin" : "Pin",
                      icon: <Pin className="size-4" />,
                      tone: "warning",
                      onAction: () => togglePin(item.id),
                    },
                    {
                      id: "read",
                      label: item.unread ? "Read" : "Unread",
                      icon: item.unread ? (
                        <MailOpen className="size-4" />
                      ) : (
                        <Mail className="size-4" />
                      ),
                      tone: "primary",
                      onAction: () => toggleRead(item.id),
                    },
                  ]}
                  trailingActions={[
                    {
                      id: "delete",
                      label: "Delete",
                      icon: <Trash2 className="size-4" />,
                      tone: "destructive",
                      onAction: () => removeItem(item.id, "Deleted"),
                    },
                    {
                      id: "archive",
                      label: "Archive",
                      icon: <Archive className="size-4" />,
                      tone: "default",
                      onAction: () => removeItem(item.id, "Archived"),
                    },
                  ]}
                >
                  <div className="flex items-start gap-3 px-4 py-3.5">
                    <div className="mt-1.5 flex w-2.5 shrink-0 justify-center">
                      {item.unread && (
                        <span
                          aria-label="Unread"
                          className="size-2 rounded-full bg-[#007aff] dark:bg-[#0a84ff]"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={cn(
                            "truncate text-sm text-foreground",
                            item.unread ? "font-semibold" : "font-medium",
                          )}
                        >
                          {item.sender}
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                          {item.pinned && (
                            <Pin className="size-3 text-[#ff9500] dark:text-[#ff9f0a]" />
                          )}
                          {item.time}
                        </span>
                      </div>
                      <p className="truncate text-[13px] font-medium text-foreground/90">
                        {item.subject}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.preview}
                      </p>
                    </div>
                  </div>
                </SwipeActions>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
