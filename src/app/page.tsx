import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { listAccessibleDocuments, type AccessibleDocument } from "@/lib/documents";
import { NewDocumentButton } from "@/components/new-document-button";

export const metadata = { title: "Documents" };

function DocumentRow({ doc }: { doc: AccessibleDocument }) {
  return (
    <li>
      <Link
        href={`/documents/${doc.id}`}
        className="flex items-baseline justify-between px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-900"
      >
        <span className="font-medium">
          {doc.title}
          {doc.accessSource === "shared" && (
            <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-normal text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {doc.myRole}
            </span>
          )}
        </span>
        <span className="text-xs text-zinc-500">
          {doc.accessSource === "shared" && (
            <span className="mr-3">by {doc.ownerName}</span>
          )}
          updated {new Date(doc.updatedAt).toLocaleString()}
        </span>
      </Link>
    </li>
  );
}

function EmptyList({ label }: { label: string }) {
  return (
    <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
      {label}
    </p>
  );
}

async function DocumentSections() {
  const user = await getCurrentUser();
  const { owned, shared } = await listAccessibleDocuments(user.id);

  return (
    <div className="mt-6 flex flex-col gap-8">
      <section>
        <h2 className="text-sm font-semibold text-zinc-500">Owned</h2>
        <div className="mt-2">
          {owned.length === 0 ? (
            <EmptyList label="No documents yet. Create your first one with the button above." />
          ) : (
            <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {owned.map((doc) => (
                <DocumentRow key={doc.id} doc={doc} />
              ))}
            </ul>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-zinc-500">Shared with me</h2>
        <div className="mt-2">
          {shared.length === 0 ? (
            <EmptyList label="Nothing shared with you yet. When another user shares a document, it appears here." />
          ) : (
            <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {shared.map((doc) => (
                <DocumentRow key={doc.id} doc={doc} />
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

export default function DocumentsPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Documents you own and documents shared with you.
          </p>
        </div>
        <NewDocumentButton />
      </div>
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400">Loading documents…</p>}>
        <DocumentSections />
      </Suspense>
    </div>
  );
}
