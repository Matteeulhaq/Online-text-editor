import "server-only";
import { prisma } from "./prisma";
import { resolveAccess } from "./permissions";
import { partitionAccessible, type AccessibleDocument } from "./partition";
import { validateDocumentTitle } from "./validate";

export type DocumentListItem = {
  id: string;
  title: string;
  updatedAt: Date;
};

export { partitionAccessible, type AccessibleDocument };

export type DocumentDetail = DocumentListItem & {
  ownerId: string;
  ownerName: string;
  content: unknown;
  createdAt: Date;
  access: { isOwner: boolean; canView: boolean; canEdit: boolean };
};

export async function listDocuments(ownerId: string): Promise<DocumentListItem[]> {
  return prisma.document.findMany({
    where: { ownerId },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, updatedAt: true },
  });
}

export async function listAccessibleDocuments(userId: string): Promise<{
  owned: AccessibleDocument[];
  shared: AccessibleDocument[];
}> {
  const rows = await prisma.document.findMany({
    where: {
      OR: [{ ownerId: userId }, { shares: { some: { userId } } }],
    },
    orderBy: { updatedAt: "desc" },
    include: {
      owner: { select: { name: true } },
      shares: { select: { userId: true, role: true } },
    },
  });
  return partitionAccessible(rows, userId);
}

export async function getDocumentForUser(
  documentId: string,
  userId: string,
): Promise<DocumentDetail | null> {
  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    include: {
      owner: { select: { name: true } },
      shares: { select: { userId: true, role: true } },
    },
  });
  if (!doc) return null;

  const access = resolveAccess({
    userId,
    docOwnerId: doc.ownerId,
    shares: doc.shares,
  });
  if (!access.canView) return null;

  return {
    id: doc.id,
    title: doc.title,
    content: doc.content,
    ownerId: doc.ownerId,
    ownerName: doc.owner.name,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    access,
  };
}

export async function createDocument(
  ownerId: string,
  rawTitle: string,
): Promise<{ id: string; title: string }> {
  const title = validateDocumentTitle(rawTitle);
  if (!title.ok) throw new Error(title.error);

  const doc = await prisma.document.create({
    data: { ownerId, title: title.title },
    select: { id: true, title: true },
  });
  return doc;
}

async function requireAccess(
  documentId: string,
  userId: string,
  level: "edit" | "own",
) {
  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    include: { shares: { select: { userId: true, role: true } } },
  });
  if (!doc) throw new Error("Document not found.");

  const access = resolveAccess({
    userId,
    docOwnerId: doc.ownerId,
    shares: doc.shares,
  });
  const allowed = level === "own" ? access.isOwner : access.canEdit;
  if (!allowed) {
    throw new Error(
      level === "own"
        ? "Only the owner can delete this document."
        : "You do not have edit access to this document.",
    );
  }

  return doc;
}

export async function renameDocument(
  documentId: string,
  userId: string,
  rawTitle: string,
): Promise<{ id: string; title: string }> {
  const title = validateDocumentTitle(rawTitle);
  if (!title.ok) throw new Error(title.error);

  await requireAccess(documentId, userId, "edit");

  const doc = await prisma.document.update({
    where: { id: documentId },
    data: { title: title.title },
    select: { id: true, title: true },
  });
  return doc;
}

export async function deleteDocument(documentId: string, userId: string): Promise<void> {
  await requireAccess(documentId, userId, "own");
  await prisma.document.delete({ where: { id: documentId } });
}

// TipTap JSON crosses the action boundary as a string: React's Flight
// serializer in Next 16 dev otherwise encodes parts of it (heading attrs)
// as temporary client references the server cannot read.
export async function updateDocumentContent(
  documentId: string,
  userId: string,
  rawContent: string,
): Promise<void> {
  let content: unknown;
  try {
    content = JSON.parse(rawContent);
  } catch {
    throw new Error("Invalid document content.");
  }

  if (
    typeof content !== "object" ||
    content === null ||
    Array.isArray(content) ||
    (content as { type?: unknown }).type !== "doc"
  ) {
    throw new Error("Invalid document content.");
  }

  await requireAccess(documentId, userId, "edit");
  await prisma.document.update({
    where: { id: documentId },
    data: { content: content as object },
  });
}
