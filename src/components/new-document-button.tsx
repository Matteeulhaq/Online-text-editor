"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createDocumentAction } from "@/app/actions/documents";
import { MAX_TITLE_LENGTH } from "@/lib/validate";

export function NewDocumentButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleCreate() {
    setError(null);
    startTransition(async () => {
      try {
        const { id } = await createDocumentAction("Untitled document");
        router.push(`/documents/${id}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not create document.");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleCreate}
        disabled={isPending}
        className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {isPending ? "Creating…" : "New document"}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <span className="text-xs text-zinc-400">
        Tip: titles are capped at {MAX_TITLE_LENGTH} characters.
      </span>
    </div>
  );
}
