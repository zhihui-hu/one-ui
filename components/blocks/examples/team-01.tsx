"use client";

import * as React from "react";
import { UserPlus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type TeamRole = "owner" | "admin" | "member";

type TeamMember = {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: TeamRole;
};

const INITIAL_TEAM: TeamMember[] = [
  {
    id: "m1",
    name: "Maya Lin",
    email: "maya@oneui.dev",
    initials: "ML",
    role: "owner",
  },
  {
    id: "m2",
    name: "Noah Brooks",
    email: "noah@oneui.dev",
    initials: "NB",
    role: "admin",
  },
  {
    id: "m3",
    name: "Sora Tanaka",
    email: "sora@oneui.dev",
    initials: "ST",
    role: "member",
  },
  {
    id: "m4",
    name: "Liam Chen",
    email: "liam@oneui.dev",
    initials: "LC",
    role: "member",
  },
];

export default function TeamBlock({ isZh = false }: { isZh?: boolean }) {
  const [members, setMembers] = React.useState<TeamMember[]>(INITIAL_TEAM);
  const [inviteEmail, setInviteEmail] = React.useState("");

  const handleInvite = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = inviteEmail.trim();
    if (!trimmed) return;
    const localPart = trimmed.split("@")[0] || "member";
    const displayName = localPart
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(" ");
    const initials = displayName
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    setMembers((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        name: displayName || "New Member",
        email: trimmed,
        initials: initials || "NM",
        role: "member",
      },
    ]);
    setInviteEmail("");
  };

  const toggleRole = (id: string) => {
    setMembers((prev) =>
      prev.map((member) => {
        if (member.id !== id || member.role === "owner") return member;
        return {
          ...member,
          role: member.role === "admin" ? "member" : "admin",
        };
      }),
    );
  };

  const roleLabel = (role: TeamRole) => {
    if (role === "owner") return isZh ? "所有者" : "Owner";
    if (role === "admin") return isZh ? "管理员" : "Admin";
    return isZh ? "成员" : "Member";
  };

  return (
    <div className="mx-auto w-full max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {isZh ? "团队成员与角色" : "Team Members"}
          </CardTitle>
          <CardAction>
            <Badge variant="secondary" className="font-mono text-[11px]">
              {members.length} {isZh ? "位成员" : "members"}
            </Badge>
          </CardAction>
          <CardDescription>
            {isZh
              ? "邀请新成员加入，点击角色标签可切换管理员与普通成员。"
              : "Invite teammates by email or click a role badge to toggle Admin and Member."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <form onSubmit={handleInvite} className="flex items-center gap-2">
            <Input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder={isZh ? "输入邮箱邀请成员..." : "colleague@company.com"}
              required
            />
            <Button type="submit" className="shrink-0">
              <UserPlus className="size-4" />
              {isZh ? "邀请" : "Invite"}
            </Button>
          </form>

          <div className="flex flex-col gap-2">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="text-xs font-semibold">
                      {member.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">
                      {member.name}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {member.email}
                    </div>
                  </div>
                </div>

                {member.role === "owner" ? (
                  <Badge>{roleLabel(member.role)}</Badge>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleRole(member.id)}
                    title={isZh ? "点击切换角色" : "Click to toggle role"}
                    className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Badge
                      variant={member.role === "admin" ? "secondary" : "outline"}
                    >
                      {roleLabel(member.role)}
                    </Badge>
                  </button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
