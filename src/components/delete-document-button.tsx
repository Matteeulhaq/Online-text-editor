"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteDocumentAction } from "@/app/actions/documents";

export function DeleteDocumentButton({ documentId }: { documentId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm("Delete this document? This cannot be undone.")) return;
    startTransition(async () => {
      await deleteDocumentAction(documentId);
      router.push("/documents");
    });
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950"
    >
      {isPending ? "Deleting…" : "Delete"}
    </button>
  );
}
