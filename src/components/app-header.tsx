import { Suspense } from "react";
import { getCurrentUser, listUsers } from "@/lib/session";
import { UserSwitcher } from "./user-switcher";

async function HeaderUserArea() {
  const [currentUser, users] = await Promise.all([
    getCurrentUser(),
    listUsers(),
  ]);

  return (
    <UserSwitcher users={users} currentUserId={currentUser.id} />
  );
}

export function AppHeader() {
  return (
    <header className="flex w-full items-center justify-between border-b border-zinc-200 px-6 py-3 dark:border-zinc-800">
      <div className="flex items-center gap-2">
        <span className="text-lg font-semibold tracking-tight">Ajaia Docs</span>
        <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          demo
        </span>
      </div>
      <Suspense fallback={<span className="text-sm text-zinc-400">Loading user…</span>}>
        <HeaderUserArea />
      </Suspense>
    </header>
  );
}
