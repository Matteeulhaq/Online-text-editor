import "server-only";
import { prisma } from "./prisma";
import type { ShareRole } from "./permissions";

const VALID_ROLES: ShareRole[] = ["VIEWER", "EDITOR"];

export type ShareWithUser = {
  userId: string;
  name: string;
  email: string;
  role: ShareRole;
};

export async function listShares(documentId: string): Promise<ShareWithUser[]> {
  const shares = await prisma.documentShare.findMany({
    where: { documentId },
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "asc" },
  });
  return shares.map((s) => ({
    userId: s.userId,
    name: s.user.name,
    email: s.user.email,
    role: s.role as ShareRole,
  }));
}

export class ShareError extends Error {}

export async function shareDocument(
  documentId: string,
  ownerId: string,
  targetUserId: string,
  role: string,
): Promise<void> {
  if (!VALID_ROLES.includes(role as ShareRole)) {
    throw new ShareError("Invalid role.");
  }

  const doc = await prisma.document.findUnique({ where: { id: documentId } });
  if (!doc) throw new ShareError("Document not found.");
  if (doc.ownerId !== ownerId) throw new ShareError("Only the owner can share this document.");
  if (targetUserId === ownerId) throw new ShareError("You already own this document.");

  const target = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!target) throw new ShareError("Unknown user.");

  await prisma.documentShare.upsert({
    where: { documentId_userId: { documentId, userId: targetUserId } },
    update: { role: role as ShareRole },
    create: { documentId, userId: targetUserId, role: role as ShareRole },
  });
}

export async function unshareDocument(
  documentId: string,
  ownerId: string,
  targetUserId: string,
): Promise<void> {
  const doc = await prisma.document.findUnique({ where: { id: documentId } });
  if (!doc) throw new ShareError("Document not found.");
  if (doc.ownerId !== ownerId) throw new ShareError("Only the owner can manage sharing.");

  await prisma.documentShare.deleteMany({
    where: { documentId, userId: targetUserId },
  });
}
