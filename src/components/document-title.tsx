"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { renameDocumentAction } from "@/app/actions/documents";

export function DocumentTitle({
  documentId,
  initialTitle,
  canEdit,
}: {
  documentId: string;
  initialTitle: string;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialTitle);
  const [savedTitle, setSavedTitle] = useState(initialTitle);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function save() {
    const next = value.trim();
    if (next === savedTitle || next.length === 0) {
      setValue(savedTitle);
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        const { title } = await renameDocumentAction(documentId, next);
        setSavedTitle(title);
        setValue(title);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not rename document.");
        setValue(savedTitle);
      }
    });
  }

  if (!canEdit) {
    return <h1 className="text-2xl font-semibold tracking-tight">{initialTitle}</h1>;
  }

  return (
    <div className="flex flex-col gap-1">
      <input
        ref={inputRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            inputRef.current?.blur();
          }
        }}
        disabled={isPending}
        aria-label="Document title"
        className="w-full max-w-2xl rounded-md border border-transparent px-2 py-1 text-2xl font-semibold tracking-tight hover:border-zinc-300 focus:border-zinc-400 focus:outline-none disabled:opacity-50 dark:hover:border-zinc-700"
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
