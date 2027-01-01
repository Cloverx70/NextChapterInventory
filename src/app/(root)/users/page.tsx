"use client";

import { MoreHorizontal, Search, Shield, Users } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useCurrentUser } from "@/hooks/use-auth";
import { useDebounce } from "@/lib/utils";
import { useUpdateUser, useUsers } from "@/hooks/use-users";
import type { AuthUser, UserRole } from "@/types/auth";
import CreateUserDialog from "./_components/CreateUserDialog";

export default function UsersPage() {
  const currentUser = useCurrentUser();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const users = useUsers(debouncedSearch.trim(), 1, 50);

  if (currentUser.data?.role !== "admin") {
    return (
      <section className="p-4 sm:p-5 lg:p-6">
        <Card className="border-border bg-white">
          <CardContent className="flex min-h-72 flex-col items-center justify-center text-center">
            <Shield className="size-8 text-primary" />
            <h1 className="mt-4 text-xl font-semibold">Admin access required</h1>
            <p className="mt-2 text-sm text-secondary-text">Staff management is available to administrators only.</p>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-5 p-4 sm:p-5 lg:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Administration</p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Staff accounts</h1>
          <p className="mt-1 text-sm text-secondary-text">
            Create staff, assign roles and disable access without deleting historical activity.
          </p>
        </div>
        <CreateUserDialog />
      </div>

      <Card className="border-border bg-white shadow-sm">
        <CardHeader className="gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Users className="size-4" />
            </div>
            <div>
              <CardTitle>Users</CardTitle>
              <CardDescription>
                {users.data?.total ?? 0} internal account{(users.data?.total ?? 0) === 1 ? "" : "s"}
              </CardDescription>
            </div>
          </div>

          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary-text" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, username or email…"
              className="w-full pl-9"
            />
          </div>
        </CardHeader>

        <CardContent>
          {users.isPending ? (
            <div className="py-12 text-center text-sm text-secondary-text">Loading staff accounts…</div>
          ) : users.isError ? (
            <div className="py-12 text-center text-sm text-danger">Could not load staff accounts.</div>
          ) : (
            <div className="grid gap-3">
              {users.data?.items.map((user) => (
                <UserCard key={user.id} user={user} currentUserId={currentUser.data.id} />
              ))}
              {users.data?.items.length === 0 && (
                <div className="py-12 text-center">
                  <p className="font-medium">No accounts found</p>
                  <p className="mt-1 text-sm text-secondary-text">Try another search.</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

function UserCard({ user, currentUserId }: { user: AuthUser; currentUserId: string }) {
  const update = useUpdateUser();

  async function patch(payload: { role?: UserRole; isActive?: boolean }) {
    try {
      await update.mutateAsync({ id: user.id, payload });
      toast.success("Account updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update account");
    }
  }

  const initials = `${user.firstname?.[0] ?? ""}${user.lastname?.[0] ?? ""}`.toUpperCase();

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-section-bg p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-white">
          {initials || "NC"}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold text-primary-text">{user.firstname} {user.lastname}</p>
            {user.id === currentUserId && <Badge variant="outline">You</Badge>}
          </div>
          <p className="truncate text-sm text-secondary-text">{user.email} · @{user.username}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge className="border-0 bg-primary/10 text-primary hover:bg-primary/10">{user.role === "admin" ? "Admin" : "Staff"}</Badge>
            <Badge className={user.isActive ? "border-0 bg-success/10 text-success hover:bg-success/10" : "border-0 bg-danger/10 text-danger hover:bg-danger/10"}>
              {user.isActive ? "Active" : "Disabled"}
            </Badge>
          </div>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="self-end sm:self-auto">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {user.role === "staff" ? (
            <DropdownMenuItem onClick={() => patch({ role: "admin" })}>Make admin</DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={() => patch({ role: "staff" })}>Make staff</DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant={user.isActive ? "destructive" : undefined} onClick={() => patch({ isActive: !user.isActive })}>
            {user.isActive ? "Disable account" : "Enable account"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
