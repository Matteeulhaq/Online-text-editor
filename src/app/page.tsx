import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { listDocuments } from "@/lib/documents";
import { NewDocumentButton } from "@/components/new-document-button";

export const metadata = { title: "Documents" };

async function DocumentList() {
  const user = await getCurrentUser();
  const documents = await listDocuments(user.id);

  if (documents.length === 0) {
    return (
      <p className="mt-8 rounded-xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
        No documents yet. Create your first one with the button above.
      </p>
    );
  }

  return (
    <ul className="mt-6 divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {documents.map((doc) => (
        <li key={doc.id}>
          <Link
            href={`/documents/${doc.id}`}
            className="flex items-baseline justify-between px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-900"
          >
            <span className="font-medium">{doc.title}</span>
            <span className="text-xs text-zinc-500">
              updated {new Date(doc.updatedAt).toLocaleString()}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function DocumentsPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Your documents. Sharing arrives in a later module.
          </p>
        </div>
        <NewDocumentButton />
      </div>
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400">Loading documents…</p>}>
        <DocumentList />
      </Suspense>
    </div>
  );
}
