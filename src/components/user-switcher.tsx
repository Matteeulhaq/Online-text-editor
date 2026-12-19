"use client";

import { useTransition } from "react";
import { switchUser } from "@/app/actions/user";
import type { CurrentUser } from "@/lib/session";

export function UserSwitcher({
  users,
  currentUserId,
}: {
  users: CurrentUser[];
  currentUserId: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-zinc-500">Acting as</span>
      <select
        value={currentUserId}
        disabled={isPending}
        onChange={(event) => {
          const nextId = event.target.value;
          startTransition(async () => {
            await switchUser(nextId);
          });
        }}
        className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm text-zinc-900 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        aria-label="Switch user"
      >
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name} ({user.email})
          </option>
        ))}
      </select>
    </label>
  );
}
