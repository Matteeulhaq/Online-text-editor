"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import type { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions/placeholder";
import { updateDocumentContentAction } from "@/app/actions/documents";

const AUTOSAVE_DELAY_MS = 1000;

type SaveStatus =
  | { state: "idle" }
  | { state: "dirty" }
  | { state: "saving" }
  | { state: "saved"; at: Date }
  | { state: "error"; message: string };

function ToolbarButton({
  label,
  active = false,
  disabled,
  onClick,
}: {
  label: string;
  active?: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`min-w-8 rounded-md border px-2 py-1 text-sm ${
        active
          ? "border-zinc-400 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
          : "border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
      } disabled:cursor-not-allowed disabled:opacity-40`}
    >
      {label}
    </button>
  );
}

function EditorToolbar({ editor, canEdit }: { editor: Editor | null; canEdit: boolean }) {
  const state = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            underline: editor.isActive("underline"),
            h1: editor.isActive("heading", { level: 1 }),
            h2: editor.isActive("heading", { level: 2 }),
            h3: editor.isActive("heading", { level: 3 }),
            paragraph: editor.isActive("paragraph"),
            bulletList: editor.isActive("bulletList"),
            orderedList: editor.isActive("orderedList"),
            canUndo: editor.can().undo(),
            canRedo: editor.can().redo(),
          }
        : null,
  });

  const disabled = !editor || !canEdit;

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-zinc-200 pb-2 dark:border-zinc-800">
      <ToolbarButton label="B" active={!!state?.bold} disabled={disabled} onClick={() => editor?.chain().focus().toggleBold().run()} />
      <ToolbarButton label="I" active={!!state?.italic} disabled={disabled} onClick={() => editor?.chain().focus().toggleItalic().run()} />
      <ToolbarButton label="U" active={!!state?.underline} disabled={disabled} onClick={() => editor?.chain().focus().toggleUnderline().run()} />
      <span className="mx-1 h-5 w-px bg-zinc-200 dark:bg-zinc-700" />
      <ToolbarButton label="H1" active={!!state?.h1} disabled={disabled} onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()} />
      <ToolbarButton label="H2" active={!!state?.h2} disabled={disabled} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} />
      <ToolbarButton label="H3" active={!!state?.h3} disabled={disabled} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} />
      <ToolbarButton label="¶" active={!!state?.paragraph} disabled={disabled} onClick={() => editor?.chain().focus().setParagraph().run()} />
      <span className="mx-1 h-5 w-px bg-zinc-200 dark:bg-zinc-700" />
      <ToolbarButton label="• List" active={!!state?.bulletList} disabled={disabled} onClick={() => editor?.chain().focus().toggleBulletList().run()} />
      <ToolbarButton label="1. List" active={!!state?.orderedList} disabled={disabled} onClick={() => editor?.chain().focus().toggleOrderedList().run()} />
      <span className="mx-1 h-5 w-px bg-zinc-200 dark:bg-zinc-700" />
      <ToolbarButton label="↩" disabled={disabled || !state?.canUndo} onClick={() => editor?.chain().focus().undo().run()} />
      <ToolbarButton label="↪" disabled={disabled || !state?.canRedo} onClick={() => editor?.chain().focus().redo().run()} />
    </div>
  );
}

function StatusLine({ status }: { status: SaveStatus }) {
  if (status.state === "saving") {
    return <span className="text-xs text-amber-600">Saving…</span>;
  }
  if (status.state === "saved") {
    return (
      <span className="text-xs text-zinc-400">
        Saved {status.at.toLocaleTimeString()}
      </span>
    );
  }
  if (status.state === "error") {
    return <span className="text-xs text-red-600">{status.message}</span>;
  }
  return null;
}

export function DocumentEditor({
  documentId,
  initialContent,
  canEdit,
}: {
  documentId: string;
  initialContent: Record<string, unknown> | null;
  canEdit: boolean;
}) {
  const [status, setStatus] = useState<SaveStatus>({ state: "idle" });
  const pendingContent = useRef<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    editable: canEdit,
    content: initialContent ?? undefined,
    extensions: [
      StarterKit,
      ...(canEdit ? [Placeholder.configure({ placeholder: "Start writing…" })] : []),
    ],
    onUpdate: ({ editor }) => {
      if (!canEdit) return;
      // Stringify before crossing the Server Action boundary: Next 16 dev
      // otherwise serializes parts of the TipTap JSON (heading attrs) as
      // temporary client references, which the server then cannot read
      // ("Cannot access toStringTag on the server"). A string cannot carry
      // that state; the data layer parses and validates it.
      pendingContent.current = JSON.stringify(editor.getJSON());
      setStatus({ state: "dirty" });

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        debounceRef.current = null;
        void saveNow();
      }, AUTOSAVE_DELAY_MS);
    },
  });

  async function saveNow() {
    const content = pendingContent.current;
    if (!content) return;
    pendingContent.current = null;
    setStatus({ state: "saving" });
    try {
      await updateDocumentContentAction(documentId, content);
      setStatus({ state: "saved", at: new Date() });
    } catch (e) {
      setStatus({
        state: "error",
        message: e instanceof Error ? e.message : "Save failed. Changes not saved.",
      });
    }
  }

  // Flush an in-flight debounced save when leaving the page.
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
        const content = pendingContent.current;
        if (content) {
          void updateDocumentContentAction(documentId, content).catch(() => {});
        }
      }
    };
  }, [documentId]);

  return (
    <div className="flex flex-col gap-2">
      <EditorToolbar editor={editor} canEdit={canEdit} />
      <EditorContent
        editor={editor}
        className="document-editor-content min-h-96 rounded-xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950"
      />
      <div className="h-4">
        <StatusLine status={status} />
      </div>
    </div>
  );
}
