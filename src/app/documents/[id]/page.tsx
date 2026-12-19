import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { getDocumentForUser } from "@/lib/documents";
import { DocumentTitle } from "@/components/document-title";
import { DeleteDocumentButton } from "@/components/delete-document-button";
import { DocumentEditor } from "@/components/document-editor";

export const metadata = { title: "Document" };

async function DocumentView({
  params,
}: {
  params: PageProps<"/documents/[id]">["params"];
}) {
  const { id: documentId } = await params;
  const user = await getCurrentUser();
  const doc = await getDocumentForUser(documentId, user.id);

  if (!doc) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <DocumentTitle
          documentId={doc.id}
          initialTitle={doc.title}
          canEdit={doc.access.canEdit}
        />
        {doc.access.isOwner && <DeleteDocumentButton documentId={doc.id} />}
      </div>
      <p className="text-xs text-zinc-400">
        Created {new Date(doc.createdAt).toLocaleString()} · Updated{" "}
        {new Date(doc.updatedAt).toLocaleString()}
      </p>
      <DocumentEditor
        documentId={doc.id}
        initialContent={
          doc.content && typeof doc.content === "object" && !Array.isArray(doc.content)
            ? (doc.content as Record<string, unknown>)
            : null
        }
        canEdit={doc.access.canEdit}
      />
    </div>
  );
}

export default function DocumentPage({
  params,
}: PageProps<"/documents/[id]">) {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10">
      <Link
        href="/"
        className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        ← All documents
      </Link>
      <div className="mt-4">
        <Suspense fallback={<p className="text-sm text-zinc-400">Loading document…</p>}>
          <DocumentView params={params} />
        </Suspense>
      </div>
    </div>
  );
}
