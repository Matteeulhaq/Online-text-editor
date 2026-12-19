"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { shareDocumentAction, unshareDocumentAction } from "@/app/actions/shares";
import type { ShareRole } from "@/lib/permissions";

export type ShareCandidate = { id: string; name: string; email: string };
export type ShareEntry = { userId: string; name: string; email: string; role: ShareRole };

export function SharePanel({
  documentId,
  shares,
  candidates,
}: {
  documentId: string;
  shares: ShareEntry[];
  candidates: ShareCandidate[];
}) {
  const router = useRouter();
  const [selectedUserId, setSelectedUserId] = useState(candidates[0]?.id ?? "");
  const [role, setRole] = useState<ShareRole>("VIEWER");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<{ error?: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (result.error) setError(result.error);
      else router.refresh();
    });
  }

  return (
    <section className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
      <h2 className="text-sm font-semibold">Share</h2>

      <ul className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800">
        {shares.map((share) => (
          <li key={share.userId} className="flex items-center justify-between py-2 text-sm">
            <span>
              {share.name} <span className="text-zinc-400">({share.email})</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {share.role}
              </span>
              <button
                type="button"
                disabled={isPending}
                onClick={() => run(() => unshareDocumentAction(documentId, share.userId))}
                className="text-xs text-red-600 hover:underline disabled:opacity-50"
              >
                remove
              </button>
            </span>
          </li>
        ))}
        {shares.length === 0 && (
          <li className="py-2 text-sm text-zinc-400">Not shared with anyone yet.</li>
        )}
      </ul>

      {candidates.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <select
            value={selectedUserId}
            onChange={(event) => setSelectedUserId(event.target.value)}
            disabled={isPending}
            aria-label="Choose user to share with"
            className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {candidates.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.name} ({candidate.email})
              </option>
            ))}
          </select>
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as ShareRole)}
            disabled={isPending}
            aria-label="Choose role"
            className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="VIEWER">Viewer</option>
            <option value="EDITOR">Editor</option>
          </select>
          <button
            type="button"
            disabled={isPending || !selectedUserId}
            onClick={() => run(() => shareDocumentAction(documentId, selectedUserId, role))}
            className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900"
          >
            {isPending ? "Working…" : "Share"}
          </button>
        </div>
      ) : (
        <p className="mt-3 border-t border-zinc-100 pt-3 text-xs text-zinc-400 dark:border-zinc-800">
          Everyone available already has access.
        </p>
      )}

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </section>
  );
}
